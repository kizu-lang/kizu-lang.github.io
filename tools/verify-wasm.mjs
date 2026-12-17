import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { instantiateKizu } from '../web/assets/kizu-wasm-host.js';

const distDir = resolve(process.argv[2] || 'dist');
const manifestPath = join(distDir, 'wasm', 'manifest.json');
const entries = JSON.parse(readFileSync(manifestPath, 'utf8'));

if (!Array.isArray(entries) || entries.length === 0) {
  console.error('No wasm entries in manifest:', manifestPath);
  process.exit(1);
}

const encoder = new TextEncoder();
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

const compilerWasmPath = join(distDir, 'assets', 'wasm', 'kizu-playground.wasm');
const stdJsonPath = join(distDir, 'assets', 'wasm', 'kizu-std.json');
const presetsJsonPath = join(distDir, 'assets', 'wasm', 'playground-presets.json');

if (!existsSync(compilerWasmPath) || !existsSync(stdJsonPath) || !existsSync(presetsJsonPath)) {
  console.error('Missing playground compiler artifacts under dist/assets/wasm/');
  process.exit(1);
}

let inputs = [];
let emitted = null;
let diagnostic = null;
const host = {
  input_length: (_context, slot) => (inputs[slot] ? inputs[slot].length : 0),
  read_input: (context, slot, pointer, length) =>
    context.writeBytes(pointer, inputs[slot].subarray(0, length)),
  emit_wasm: (context, pointer, length) => {
    emitted = context.readBytes(pointer, length).slice();
  },
  emit_diagnostic: (context, line, column, pointer, length) => {
    diagnostic = { line, column, text: decoder.decode(context.readBytes(pointer, length)) };
  },
};

const compilerBytes = readFileSync(compilerWasmPath);
const stdJson = JSON.parse(readFileSync(stdJsonPath, 'utf8'));
const hosted = await instantiateKizu(compilerBytes, { write: () => true, host });
inputs = stdJson.files.flatMap((pair) => [encoder.encode(pair[0]), encoder.encode(pair[1])]);
const loadStart = performance.now();
const stdHandle = hosted.exports.load_std(stdJson.files.length);
const loadMs = performance.now() - loadStart;
inputs = [];
if (stdHandle === 0) {
  console.error('load_std failed:', diagnostic?.text);
  process.exit(1);
}
console.log(`playground-compiler std ok: ${stdJson.files.length} files in ${loadMs.toFixed(1)}ms`);

function compileInCompiler(filename, source) {
  inputs = [encoder.encode(filename), encoder.encode(source)];
  emitted = null;
  diagnostic = null;
  const t0 = performance.now();
  const status = hosted.exports.compile_input(stdHandle);
  const ms = performance.now() - t0;
  inputs = [];
  return { status, ms, emitted, diagnostic };
}

async function runBytes(wasmBytes) {
  const chunks = [];
  const inst = await instantiateKizu(wasmBytes, {
    write(stream, bytes) {
      if (stream === 1) chunks.push(decoder.decode(bytes, { stream: true }));
      return true;
    },
  });
  inst.start();
  chunks.push(decoder.decode());
  return chunks.join('').replace(/\r\n/g, '\n');
}

const liveEdit = compileInCompiler('live.kizu', 'fn main() {\n    print("edited-live-ok");\n}\n');
if (liveEdit.status !== 0 || !liveEdit.emitted) {
  console.error('live edit compile failed:', liveEdit.diagnostic?.text);
  failed += 1;
} else {
  const liveOut = await runBytes(liveEdit.emitted);
  if (liveOut !== 'edited-live-ok\n') {
    console.error('live edit stdout mismatch:', JSON.stringify(liveOut));
    failed += 1;
  } else {
    console.log(`playground-compiler live-edit ok: ${liveEdit.ms.toFixed(1)}ms (${liveEdit.emitted.length}B)`);
  }
}

const presetsData = JSON.parse(readFileSync(presetsJsonPath, 'utf8'));
if (!Array.isArray(presetsData.presets) || presetsData.presets.length < 12) {
  console.error('Expected at least 12 playground presets');
  failed += 1;
} else {
  for (const preset of presetsData.presets) {
    const res = compileInCompiler(preset.filename, preset.source);
    if (preset.group === 'fix') {
      if (res.status !== 1 || !res.diagnostic || !res.diagnostic.text) {
        console.error(`Expected fix preset ${preset.id} to fail compilation with diagnostic`);
        failed += 1;
      } else {
        console.log(`playground-preset fix ok: ${preset.id} (${res.ms.toFixed(1)}ms, line ${res.diagnostic.line})`);
      }
    } else {
      if (res.status !== 0 || !res.emitted) {
        console.error(`Learn preset ${preset.id} failed to compile:`, res.diagnostic?.text);
        failed += 1;
      } else {
        const out = await runBytes(res.emitted);
        if (preset.id !== 'pqc-x25519-mlkem768' && preset.sample_output && out !== preset.sample_output) {
          console.error(`Learn preset ${preset.id} stdout mismatch`);
          failed += 1;
        } else {
          console.log(`playground-preset learn ok: ${preset.id} (${res.ms.toFixed(1)}ms, ${res.emitted.length}B)`);
        }
      }
    }
  }
}

if (failed > 0) {
  process.exit(1);
}
