import { instantiateKizu } from './kizu-wasm-host.js';

const encoder = new TextEncoder();
const decoder = new TextDecoder();

let inputs = [];
let emitted = null;
let diagnostic = null;
let hosted = null;
let stdHandle = 0;
let initPromise = null;

async function ensureReady(reqId) {
  if (hosted && stdHandle !== 0) {
    return 0;
  }
  if (!initPromise) {
    initPromise = (async () => {
      self.postMessage({ type: 'status', id: reqId, phase: 'loading' });
      const t0 = performance.now();
      const [wasmRes, stdRes] = await Promise.all([
        fetch('/assets/wasm/kizu-playground.wasm'),
        fetch('/assets/wasm/kizu-std.json'),
      ]);
      if (!wasmRes.ok) {
        throw new Error(`failed to load compiler wasm (${wasmRes.status})`);
      }
      if (!stdRes.ok) {
        throw new Error(`failed to load standard library (${stdRes.status})`);
      }
      const [wasmBuf, stdJson] = await Promise.all([wasmRes.arrayBuffer(), stdRes.json()]);
      const host = {
        input_length: (_context, slot) => (inputs[slot] ? inputs[slot].length : 0),
        read_input: (context, slot, pointer, length) =>
          context.writeBytes(pointer, inputs[slot].subarray(0, length)),
        emit_wasm: (context, pointer, length) => {
          emitted = context.readBytes(pointer, length).slice();
        },
        emit_diagnostic: (context, line, column, pointer, length) => {
          diagnostic = {
            line,
            column,
            text: decoder.decode(context.readBytes(pointer, length)),
          };
        },
      };
      hosted = await instantiateKizu(wasmBuf, { write: () => true, host });
      const files = stdJson.files;
      inputs = [];
      for (const pair of files) {
        inputs.push(encoder.encode(pair[0]));
        inputs.push(encoder.encode(pair[1]));
      }
      diagnostic = null;
      stdHandle = hosted.exports.load_std(files.length);
      inputs = [];
      if (stdHandle === 0) {
        throw new Error(diagnostic ? diagnostic.text : 'failed to load kizu standard library');
      }
      return performance.now() - t0;
    })().catch((err) => {
      initPromise = null;
      hosted = null;
      stdHandle = 0;
      throw err;
    });
  }
  return initPromise;
}

self.addEventListener('message', async (event) => {
  const msg = event.data;
  if (!msg || typeof msg.id !== 'number') {
    return;
  }
  try {
    const loadMs = await ensureReady(msg.id);
    self.postMessage({ type: 'status', id: msg.id, phase: 'compiling' });
    inputs = [encoder.encode(msg.filename || 'main.kizu'), encoder.encode(msg.source || '')];
    emitted = null;
    diagnostic = null;
    const t0 = performance.now();
    const status = msg.mode === 'check'
      ? hosted.exports.check_input(stdHandle)
      : hosted.exports.compile_input(stdHandle);
    const compileMs = performance.now() - t0;
    inputs = [];

    if (status === 0) {
      if (msg.mode === 'check') {
        self.postMessage({ type: 'result', id: msg.id, ok: true, compileMs, loadMs });
      } else {
        const bytes = emitted ? emitted : new Uint8Array(0);
        self.postMessage(
          { type: 'result', id: msg.id, ok: true, wasmBytes: bytes.buffer, wasmLength: bytes.byteLength, compileMs, loadMs },
          [bytes.buffer]
        );
      }
    } else {
      self.postMessage({
        type: 'result',
        id: msg.id,
        ok: false,
        diagnostic: diagnostic || { line: 0, column: 0, text: 'compilation failed' },
        compileMs,
        loadMs,
      });
    }
  } catch (err) {
    self.postMessage({
      type: 'result',
      id: msg.id,
      ok: false,
      diagnostic: { line: 0, column: 0, text: String(err) },
      compileMs: 0,
      loadMs: 0,
    });
  }
});
