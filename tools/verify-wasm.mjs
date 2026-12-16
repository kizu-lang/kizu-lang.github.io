import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const distDir = resolve(process.argv[2] || 'dist');
const manifestPath = join(distDir, 'wasm', 'manifest.json');
const entries = JSON.parse(readFileSync(manifestPath, 'utf8'));

if (!Array.isArray(entries) || entries.length === 0) {
  console.error('No wasm entries in manifest:', manifestPath);
  process.exit(1);
}

const decoder = new TextDecoder();
let failed = 0;

for (const item of entries) {
  const mjsPath = join(distDir, item.mjs);
  const wasmPath = join(distDir, item.wasm);
  const wasmBytes = readFileSync(wasmPath);
  const mod = await import(pathToFileURL(mjsPath).href);
  const stdoutChunks = [];
  const stderrChunks = [];
  const t0 = performance.now();
  const instance = await mod.instantiateKizu(wasmBytes, {
    write(stream, bytes) {
      if (stream === 1) {
        stdoutChunks.push(decoder.decode(bytes, { stream: true }));
      } else {
        stderrChunks.push(decoder.decode(bytes, { stream: true }));
      }
      return true;
    },
  });
  instance.start();
  const elapsedMs = performance.now() - t0;
  stdoutChunks.push(decoder.decode());
  stderrChunks.push(decoder.decode());
  const actual = stdoutChunks.join('').replace(/\r\n/g, '\n');

  let ok = true;
  if (item.exact) {
    ok = actual === item.expected_stdout;
  } else if (item.contains) {
    ok = actual.includes(item.contains);
  }
  if (!ok) {
    console.error(`WASM parity mismatch for ${item.slug}`);
    console.error('expected:', JSON.stringify(item.exact ? item.expected_stdout : item.contains));
    console.error('actual:  ', JSON.stringify(actual));
    failed += 1;
  } else {
    console.log(
      `wasm-parity ok: ${item.slug} raw=${item.raw_bytes}B gzip=${item.gzip_bytes}B time=${elapsedMs.toFixed(2)}ms`
    );
  }
}

if (failed > 0) {
  process.exit(1);
}
