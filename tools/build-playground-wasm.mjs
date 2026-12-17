import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const PINNED_KIZU_REPO = 'https://github.com/kizu-lang/kizu.git';
const PINNED_KIZU_SHA = '2ec33427e0f906b8cf27133043541c90e3aed050';

function collectFiles(dir) {
  const entries = readdirSync(dir).sort();
  const out = [];
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      out.push(...collectFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function runChecked(cmd, args, opts = {}) {
  const res = spawnSync(cmd, args, { encoding: 'utf8', stdio: 'pipe', ...opts });
  if (res.status !== 0) {
    const details = [res.stdout, res.stderr].filter(Boolean).join('\n').trim();
    throw new Error(`command failed (${res.status}): ${cmd} ${args.join(' ')}\n${details}`);
  }
  return res.stdout.trim();
}

function ensureKizuSource() {
  const envDir = process.env.KIZU_SRC_DIR;
  if (envDir) {
    const candidate = resolve(envDir);
    const hasPlayground = existsSync(join(candidate, 'compiler', 'src', 'playground.kizu'));
    const hasVersion = existsSync(join(candidate, 'compiler', 'src', 'version_gen.kizu'));
    const hasStd = existsSync(join(candidate, 'lib', 'kizu', 'std', 'kizu.toml'));
    if (hasPlayground && hasVersion && hasStd) {
      return candidate;
    }
  }

  const srcDir = resolve('.cache', 'kizu-src');
  let needsFetch = true;
  if (existsSync(join(srcDir, '.git'))) {
    try {
      const head = execFileSync('git', ['-C', srcDir, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
      if (head === PINNED_KIZU_SHA) {
        needsFetch = false;
      }
    } catch {
      needsFetch = true;
    }
  }

  if (needsFetch) {
    mkdirSync(srcDir, { recursive: true });
    if (!existsSync(join(srcDir, '.git'))) {
      runChecked('git', ['-C', srcDir, 'init', '-q']);
    }
    runChecked('git', ['-C', srcDir, 'fetch', '--depth', '1', PINNED_KIZU_REPO, PINNED_KIZU_SHA]);
    runChecked('git', ['-C', srcDir, 'checkout', '-q', 'FETCH_HEAD']);
  }

  if (!existsSync(join(srcDir, 'compiler', 'src', 'version_gen.kizu'))) {
    runChecked('sh', ['scripts/gen-selfhost-version.sh'], { cwd: srcDir });
  }
  return srcDir;
}

function packStdJson(kizuSrcDir, dstPath) {
  const stdRoot = join(kizuSrcDir, 'lib', 'kizu', 'std');
  const stdSrc = join(stdRoot, 'src');
  const paths = [
    join(stdRoot, 'kizu.toml'),
    ...collectFiles(stdSrc).filter((p) => p.endsWith('.kizu') && !p.endsWith('_test.kizu')),
  ];
  const files = paths.map((p) => {
    const rel = relative(stdRoot, p).replace(/\\/g, '/');
    return [`std/${rel}`, readFileSync(p, 'utf8')];
  });
  const payload = JSON.stringify({ sha: PINNED_KIZU_SHA, files });
  writeFileSync(dstPath, payload, 'utf8');
}

function formatSizes(label, bytes, detailed) {
  if (!detailed) {
    return `${label}: raw=${bytes.length}B`;
  }
  const gz = gzipSync(bytes, { level: 9 }).length;
  const br = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
  return `${label}: raw=${bytes.length}B gzip=${gz}B brotli=${br}B`;
}

const args = process.argv.slice(2);
const detailed = args.includes('--measure');
const positional = args.filter((a) => !a.startsWith('--'));
const outDir = resolve(positional[0] || join('dist', 'assets', 'wasm'));
const cacheDir = resolve('.cache', 'kizu-compiler', PINNED_KIZU_SHA);
const stage1Path = join(cacheDir, process.platform === 'win32' ? 'stage1.exe' : 'stage1');
const cachedWasm = join(cacheDir, 'kizu-playground.wasm');
const cachedStd = join(cacheDir, 'kizu-std.json');
const forceRebuild = process.env.KIZU_PLAYGROUND_REBUILD === '1';

mkdirSync(cacheDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

if (forceRebuild || !existsSync(cachedWasm) || !existsSync(cachedStd)) {
  const kizuSrcDir = ensureKizuSource();

  if (forceRebuild || !existsSync(stage1Path)) {
    runChecked('kizu', ['build', '--target', 'native', '--opt', '-o', stage1Path, join(kizuSrcDir, 'compiler')]);
  }

  if (forceRebuild || !existsSync(cachedWasm)) {
    runChecked(
      stage1Path,
      ['build', '--target', 'wasm32-browser', '--emit', 'wasm', '-o', cachedWasm, join(kizuSrcDir, 'compiler')],
      { env: { ...process.env, KIZU_LIB_DIR: join(kizuSrcDir, 'lib', 'kizu') } }
    );
  }

  if (forceRebuild || !existsSync(cachedStd)) {
    packStdJson(kizuSrcDir, cachedStd);
  }
}

const outWasm = join(outDir, 'kizu-playground.wasm');
const outStd = join(outDir, 'kizu-std.json');
copyFileSync(cachedWasm, outWasm);
copyFileSync(cachedStd, outStd);

console.log(formatSizes('kizu-playground.wasm', readFileSync(outWasm), detailed));
console.log(formatSizes('kizu-std.json', readFileSync(outStd), detailed));
