import { instantiateKizu } from './kizu-wasm-host.js';

const decoder = new TextDecoder();
const MAX_OUTPUT_BYTES = 262144;

self.addEventListener('message', async (event) => {
  const msg = event.data;
  if (!msg || !msg.wasmBytes) {
    return;
  }
  const stdoutChunks = [];
  const stderrChunks = [];
  let totalBytes = 0;
  let truncated = false;
  try {
    const t0 = performance.now();
    const program = await instantiateKizu(msg.wasmBytes, {
      write(stream, bytes) {
        if (totalBytes + bytes.byteLength > MAX_OUTPUT_BYTES) {
          truncated = true;
          return false;
        }
        totalBytes += bytes.byteLength;
        if (stream === 1) {
          stdoutChunks.push(decoder.decode(bytes, { stream: true }));
        } else {
          stderrChunks.push(decoder.decode(bytes, { stream: true }));
        }
        return true;
      },
    });
    program.start();
    const elapsedMs = performance.now() - t0;
    stdoutChunks.push(decoder.decode());
    stderrChunks.push(decoder.decode());
    self.postMessage({
      ok: true,
      stdout: stdoutChunks.join(''),
      stderr: stderrChunks.join(''),
      truncated,
      elapsedMs,
    });
  } catch (err) {
    self.postMessage({
      ok: false,
      stdout: stdoutChunks.join(''),
      stderr: stderrChunks.join(''),
      error: String(err),
    });
  }
});
