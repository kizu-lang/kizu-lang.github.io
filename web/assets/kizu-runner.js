const decoder = new TextDecoder();
const moduleCache = new Map();

const KIZU_KEYWORDS = new Set([
  'fn', 'import', 'pub', 'let', 'var', 'const', 'return', 'defer', 'errdefer',
  'if', 'else', 'while', 'for', 'break', 'continue', 'match', 'struct', 'enum',
  'union', 'error', 'type', 'where', 'region', 'resource', 'test', 'true',
  'false', 'null', 'and', 'or', 'unsafe', 'extern', 'export', 'comptime',
  'try', 'move', 'orelse', 'catch', 'with', 'in',
]);

const KIZU_TYPES = new Set([
  'i8', 'i16', 'i32', 'i64', 'u8', 'u16', 'u32', 'u64', 'isize', 'usize',
  'f32', 'f64', 'bool', 'void', 'ptr', 'Io', 'Allocator', 'Region',
  'BoundedRegion', 'String', 'Array', 'Map',
]);

const KIZU_BUILTINS = new Set(['print', 'cast', 'panic', 'assert']);

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isIdentStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_';
}

function isIdentPart(ch) {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

function isDigit(ch) {
  return ch >= '0' && ch <= '9';
}

function isHexDigit(ch) {
  return isDigit(ch) || (ch >= 'a' && ch <= 'f') || (ch >= 'A' && ch <= 'F') || ch === '_';
}

function isOpChar(ch) {
  return '=+-*/%!?&|^~<>'.includes(ch);
}

function highlightKizuHtml(source) {
  let out = '';
  const n = source.length;
  let i = 0;

  while (i < n) {
    const ch = source[i];

    if (ch === '/' && i + 1 < n && source[i + 1] === '/') {
      const nl = source.indexOf('\n', i);
      const end = nl < 0 ? n : nl;
      out += `<span class="tok-cm">${escapeHtml(source.slice(i, end))}</span>`;
      i = end;
      continue;
    }

    if (ch === '\\' && i + 1 < n && source[i + 1] === '\\') {
      const nl = source.indexOf('\n', i);
      const end = nl < 0 ? n : nl;
      out += `<span class="tok-str">${escapeHtml(source.slice(i, end))}</span>`;
      i = end;
      continue;
    }

    if (ch === 'c' && i + 1 < n && source[i + 1] === '"') {
      let j = i + 2;
      while (j < n && source[j] !== '"') {
        j += source[j] === '\\' && j + 1 < n ? 2 : 1;
      }
      if (j < n) j += 1;
      out += `<span class="tok-str">${escapeHtml(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (ch === '"') {
      let j = i + 1;
      while (j < n && source[j] !== '"') {
        j += source[j] === '\\' && j + 1 < n ? 2 : 1;
      }
      if (j < n) j += 1;
      out += `<span class="tok-str">${escapeHtml(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (ch === "'") {
      let j = i + 1;
      while (j < n && source[j] !== "'" && source[j] !== '\n') {
        j += source[j] === '\\' && j + 1 < n ? 2 : 1;
      }
      if (j < n && source[j] === "'") j += 1;
      out += `<span class="tok-str">${escapeHtml(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (ch === '@' && i + 1 < n && isIdentStart(source[i + 1])) {
      let j = i + 2;
      while (j < n && isIdentPart(source[j])) j += 1;
      out += `<span class="tok-attr">${escapeHtml(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (isDigit(ch)) {
      let j = i + 1;
      if (ch === '0' && j < n && 'xXbBoO'.includes(source[j])) {
        j += 1;
        while (j < n && isHexDigit(source[j])) j += 1;
      } else {
        while (j < n && (isDigit(source[j]) || source[j] === '_')) j += 1;
        if (j + 1 < n && source[j] === '.' && isDigit(source[j + 1])) {
          j += 1;
          while (j < n && (isDigit(source[j]) || source[j] === '_')) j += 1;
        }
        if (j < n && (source[j] === 'e' || source[j] === 'E')) {
          j += 1;
          if (j < n && (source[j] === '+' || source[j] === '-')) j += 1;
          while (j < n && isDigit(source[j])) j += 1;
        }
      }
      out += `<span class="tok-num">${escapeHtml(source.slice(i, j))}</span>`;
      i = j;
      continue;
    }

    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < n && isIdentPart(source[j])) j += 1;
      const word = source.slice(i, j);
      if (KIZU_KEYWORDS.has(word)) {
        out += `<span class="tok-kw">${escapeHtml(word)}</span>`;
      } else if (KIZU_TYPES.has(word) || (word[0] >= 'A' && word[0] <= 'Z')) {
        out += `<span class="tok-ty">${escapeHtml(word)}</span>`;
      } else if (KIZU_BUILTINS.has(word)) {
        out += `<span class="tok-bi">${escapeHtml(word)}</span>`;
      } else {
        out += escapeHtml(word);
      }
      i = j;
      continue;
    }

    if (ch === ':' && i + 1 < n && source[i + 1] === ':') {
      out += '<span class="tok-op">::</span>';
      i += 2;
      continue;
    }

    if (ch === '.' && i + 1 < n && source[i + 1] === '.') {
      if (i + 2 < n && (source[i + 2] === '=' || source[i + 2] === '.')) {
        out += `<span class="tok-op">${escapeHtml(source.slice(i, i + 3))}</span>`;
        i += 3;
      } else {
        out += '<span class="tok-op">..</span>';
        i += 2;
      }
      continue;
    }

    if (isOpChar(ch)) {
      if (i + 1 < n) {
        const next = source[i + 1];
        const two =
          (ch === '-' && next === '>') ||
          (ch === '=' && (next === '=' || next === '>')) ||
          (ch === '!' && next === '=') ||
          (ch === '<' && (next === '=' || next === '<')) ||
          (ch === '>' && (next === '=' || next === '>'));
        if (two) {
          out += `<span class="tok-op">${escapeHtml(source.slice(i, i + 2))}</span>`;
          i += 2;
          continue;
        }
      }
      out += `<span class="tok-op">${escapeHtml(ch)}</span>`;
      i += 1;
      continue;
    }

    out += escapeHtml(ch);
    i += 1;
  }

  if (source.endsWith('\n')) {
    out += '\n';
  }
  return out;
}

function buildLineNumbers(source) {
  let count = 1;
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === '\n') count += 1;
  }
  const lines = new Array(count);
  for (let i = 0; i < count; i += 1) {
    lines[i] = String(i + 1);
  }
  return lines.join('\n');
}

function formatByteSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KiB`;
}

export async function runKizuModule(moduleUrl) {
  let mod = moduleCache.get(moduleUrl);
  if (!mod) {
    mod = await import(moduleUrl);
    moduleCache.set(moduleUrl, mod);
  }
  const stdoutChunks = [];
  const stderrChunks = [];
  const t0 = performance.now();
  const kizu = await mod.instantiate({
    write(stream, bytes) {
      if (stream === 1) {
        stdoutChunks.push(decoder.decode(bytes, { stream: true }));
      } else {
        stderrChunks.push(decoder.decode(bytes, { stream: true }));
      }
      return true;
    },
  });
  kizu.start();
  const elapsedMs = performance.now() - t0;
  stdoutChunks.push(decoder.decode());
  stderrChunks.push(decoder.decode());
  return {
    stdout: stdoutChunks.join(''),
    stderr: stderrChunks.join(''),
    elapsedMs,
  };
}

let compilerWorker = null;
let compilerReqSeq = 0;
const compilerPending = new Map();

function getCompilerWorker() {
  if (!compilerWorker) {
    compilerWorker = new Worker('/assets/kizu-compiler-worker.js', { type: 'module' });
    compilerWorker.addEventListener('message', (event) => {
      const msg = event.data;
      if (!msg || typeof msg.id !== 'number') return;
      const entry = compilerPending.get(msg.id);
      if (!entry) return;
      if (msg.type === 'status') {
        if (entry.onStatus) entry.onStatus(msg.phase);
        return;
      }
      if (msg.type === 'result') {
        compilerPending.delete(msg.id);
        entry.resolve(msg);
      }
    });
    compilerWorker.addEventListener('error', (event) => {
      const errMsg = event.message || 'compiler worker error';
      for (const [, entry] of compilerPending) {
        entry.reject(new Error(errMsg));
      }
      compilerPending.clear();
      compilerWorker.terminate();
      compilerWorker = null;
    });
  }
  return compilerWorker;
}

function invokeCompiler(mode, filename, source, onStatus) {
  const worker = getCompilerWorker();
  const id = ++compilerReqSeq;
  return new Promise((resolve, reject) => {
    compilerPending.set(id, { resolve, reject, onStatus });
    worker.postMessage({ id, mode, filename, source });
  });
}

export function compileSource(filename, source, onStatus) {
  return invokeCompiler('compile', filename, source, onStatus);
}

export function checkSource(filename, source, onStatus) {
  return invokeCompiler('check', filename, source, onStatus);
}

export function runCompiledWasm(wasmBuffer, timeoutMs = 5000) {
  const isJa = document.documentElement.lang === 'ja';
  return new Promise((resolve) => {
    const worker = new Worker('/assets/kizu-exec-worker.js', { type: 'module' });
    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      worker.terminate();
      resolve({
        ok: false,
        timedOut: true,
        stdout: '',
        stderr: '',
        error: isJa
          ? `実行が ${(timeoutMs / 1000).toFixed(0)} 秒を超えたため停止しました`
          : `Execution timed out after ${(timeoutMs / 1000).toFixed(0)}s`,
      });
    }, timeoutMs);

    worker.addEventListener('message', (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      resolve(event.data);
    });

    worker.addEventListener('error', (event) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      worker.terminate();
      resolve({
        ok: false,
        timedOut: false,
        stdout: '',
        stderr: '',
        error: event.message || 'WebAssembly runtime error',
      });
    });

    worker.postMessage({ wasmBytes: wasmBuffer }, [wasmBuffer]);
  });
}

globalThis.KizuRunner = Object.freeze({
  runKizuModule,
  compileSource,
  checkSource,
  runCompiledWasm,
});

function createEditorController(wrapEl, options = {}) {
  const gutterEl = wrapEl.querySelector('[data-editor-gutter]');
  const preEl = wrapEl.querySelector('[data-editor-highlight]');
  const codeEl = preEl ? preEl.querySelector('code') : null;
  const inputEl = wrapEl.querySelector('[data-editor-input]');
  if (!preEl || !codeEl || !inputEl) return null;

  let originalValue = (codeEl.textContent || '').replace(/\r\n/g, '\n');
  let lastLineCount = -1;

  const syncScroll = () => {
    preEl.scrollTop = inputEl.scrollTop;
    preEl.scrollLeft = inputEl.scrollLeft;
    if (gutterEl) gutterEl.scrollTop = inputEl.scrollTop;
  };

  const renderCode = (text) => {
    codeEl.innerHTML = highlightKizuHtml(text);
    let count = 1;
    for (let i = 0; i < text.length; i += 1) {
      if (text[i] === '\n') count += 1;
    }
    if (gutterEl && count !== lastLineCount) {
      gutterEl.textContent = buildLineNumbers(text);
      lastLineCount = count;
    }
    syncScroll();
  };

  inputEl.value = originalValue;
  renderCode(originalValue);

  const notifyChange = () => {
    const val = inputEl.value.replace(/\r\n/g, '\n');
    renderCode(val);
    if (options.onChange) {
      options.onChange(val !== originalValue, val);
    }
  };

  inputEl.addEventListener('input', notifyChange);
  inputEl.addEventListener('scroll', syncScroll);

  inputEl.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      if (options.onRunShortcut) options.onRunShortcut();
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const start = inputEl.selectionStart;
      const end = inputEl.selectionEnd;
      inputEl.setRangeText('    ', start, end, 'end');
      notifyChange();
      return;
    }
    if (event.key === 'Escape') {
      inputEl.blur();
    }
  });

  return {
    getValue() {
      return inputEl.value.replace(/\r\n/g, '\n');
    },
    isDirty() {
      return inputEl.value.replace(/\r\n/g, '\n') !== originalValue;
    },
    setValue(text, asOriginal = false) {
      const normalized = (text || '').replace(/\r\n/g, '\n');
      if (asOriginal) {
        originalValue = normalized;
      }
      inputEl.value = normalized;
      inputEl.scrollTop = 0;
      inputEl.scrollLeft = 0;
      renderCode(normalized);
      if (options.onChange) {
        options.onChange(normalized !== originalValue, normalized);
      }
    },
    reset() {
      this.setValue(originalValue, false);
    },
    focus() {
      inputEl.focus();
    },
  };
}

function formatDiagnostic(diag) {
  if (!diag) return 'error: compilation failed';
  const text = (diag.text || '').trim();
  if (text) return text;
  if (diag.line > 0) return `line ${diag.line}:${diag.column}: compilation failed`;
  return 'error: compilation failed';
}

function statusTextForPhase(phase, isJa) {
  if (phase === 'loading') {
    return isJa ? 'コンパイラ読込中...' : 'Loading compiler...';
  }
  return isJa ? 'コンパイル中...' : 'Compiling...';
}

function setupWidgets() {
  const isJa = document.documentElement.lang === 'ja';

  for (const widget of document.querySelectorAll('[data-kizu-widget]')) {
    const runBtn = widget.querySelector('[data-run-wasm]');
    const checkBtn = widget.querySelector('[data-check-wasm]');
    const resetBtn = widget.querySelector('[data-reset-code]');
    const pgBtn = widget.querySelector('[data-open-playground]');
    const wasmPill = widget.querySelector('[data-wasm-pill]');
    const tabBtns = widget.querySelectorAll('[data-tab-target]');
    const panes = widget.querySelectorAll('[data-tab-pane]');
    const wasmUrl = widget.getAttribute('data-wasm-url');
    const widgetMode = widget.getAttribute('data-widget-mode') || 'wasm';
    const chapterSlug = widget.getAttribute('data-chapter-slug') || '';
    const lessonTitle = widget.getAttribute('data-lesson-title') || '';

    let activeTab = 'main';
    const paneStates = new Map();

    const updateToolbar = () => {
      const state = paneStates.get(activeTab);
      if (resetBtn) {
        resetBtn.hidden = !(state && state.editor && state.editor.isDirty());
      }
      if (wasmPill) {
        wasmPill.hidden = activeTab === 'fail' || (state && state.editor && state.editor.isDirty());
      }
    };

    const executePane = async (paneName, forceCheckOnly) => {
      const state = paneStates.get(paneName);
      if (!state || !state.editor) return;

      const actionBtn = forceCheckOnly ? (checkBtn || runBtn) : (runBtn || checkBtn);
      if (actionBtn) actionBtn.disabled = true;

      const outBox = state.outBox;
      const outEl = state.outEl;
      const statusEl = state.statusEl;
      const headLabel = state.headLabel;

      const setPanelState = (kind, statusText, bodyText, labelText) => {
        if (outBox) {
          outBox.classList.toggle('is-diag', kind === 'err');
          outBox.classList.toggle('is-ok', kind === 'ok');
        }
        if (statusEl) {
          statusEl.classList.remove('is-ok', 'is-err');
          if (kind === 'ok') statusEl.classList.add('is-ok');
          if (kind === 'err') statusEl.classList.add('is-err');
          statusEl.textContent = statusText;
        }
        if (headLabel && labelText) {
          headLabel.textContent = labelText;
        }
        if (outEl && bodyText !== undefined) {
          outEl.textContent = bodyText;
        }
      };

      try {
        const usePrecompiled = !forceCheckOnly && paneName === 'main' && !state.editor.isDirty() && wasmUrl && widgetMode === 'wasm';
        if (usePrecompiled) {
          setPanelState('busy', isJa ? '実行中...' : 'Running...', undefined, isJa ? '出力' : 'Output');
          const result = await runKizuModule(wasmUrl);
          setPanelState(
            'ok',
            isJa ? `実行完了 · ${result.elapsedMs.toFixed(1)} ms` : `Ran in ${result.elapsedMs.toFixed(1)} ms`,
            result.stdout || result.stderr || (isJa ? '(出力なし)' : '(no output)'),
            isJa ? '出力' : 'Output'
          );
          return;
        }

        const source = state.editor.getValue();
        const filename = state.filename || (paneName === 'fail' ? 'fail.kizu' : 'main.kizu');

        if (forceCheckOnly) {
          const res = await checkSource(filename, source, (phase) => {
            setPanelState('busy', statusTextForPhase(phase, isJa), undefined);
          });
          if (res.ok) {
            setPanelState(
              'ok',
              isJa ? `検査通過 · ${res.compileMs.toFixed(0)} ms` : `Check passed · ${res.compileMs.toFixed(0)} ms`,
              isJa ? 'wasm32-browser ターゲットで型検査・所有権検査を通過しました' : 'Type and ownership checks passed for wasm32-browser',
              isJa ? '検査結果' : 'Check result'
            );
          } else {
            setPanelState(
              'err',
              res.diagnostic && res.diagnostic.line > 0
                ? `${filename}:${res.diagnostic.line}:${res.diagnostic.column}`
                : (isJa ? 'コンパイルエラー' : 'Compile error'),
              formatDiagnostic(res.diagnostic),
              isJa ? 'コンパイラ診断 (kizu check)' : 'Compiler diagnostic (kizu check)'
            );
          }
          return;
        }

        const compiled = await compileSource(filename, source, (phase) => {
          setPanelState('busy', statusTextForPhase(phase, isJa), undefined);
        });

        if (!compiled.ok) {
          setPanelState(
            'err',
            compiled.diagnostic && compiled.diagnostic.line > 0
              ? `${filename}:${compiled.diagnostic.line}:${compiled.diagnostic.column}`
              : (isJa ? 'コンパイルエラー' : 'Compile error'),
            formatDiagnostic(compiled.diagnostic),
            isJa ? 'コンパイラ診断 (kizu check)' : 'Compiler diagnostic (kizu check)'
          );
          return;
        }

        setPanelState('busy', isJa ? '実行中...' : 'Running...', undefined, isJa ? '出力' : 'Output');
        const execRes = await runCompiledWasm(compiled.wasmBytes, 5000);
        if (!execRes.ok) {
          setPanelState(
            'err',
            execRes.timedOut ? (isJa ? 'タイムアウト' : 'Timed out') : (isJa ? '実行エラー' : 'Runtime error'),
            [execRes.stdout, execRes.stderr, execRes.error].filter(Boolean).join('\n'),
            isJa ? '実行エラー' : 'Runtime error'
          );
          return;
        }

        let body = execRes.stdout || execRes.stderr || (isJa ? '(出力なし)' : '(no output)');
        if (execRes.truncated) {
          body += isJa ? '\n... (出力が上限に達しました)' : '\n... (output truncated)';
        }
        const metaText = isJa
          ? `コンパイル成功・実行完了 · ${compiled.compileMs.toFixed(0)} ms · ${formatByteSize(compiled.wasmLength)}`
          : `Compiled & ran · ${compiled.compileMs.toFixed(0)} ms · ${formatByteSize(compiled.wasmLength)}`;
        setPanelState('ok', metaText, body, isJa ? '出力' : 'Output');
      } catch (err) {
        setPanelState('err', isJa ? 'エラー' : 'Error', String(err), isJa ? 'エラー' : 'Error');
      } finally {
        if (actionBtn) actionBtn.disabled = false;
      }
    };

    for (const pane of panes) {
      const name = pane.getAttribute('data-tab-pane') || 'main';
      const wrapEl = pane.querySelector('[data-editor-wrap]');
      const outBox = pane.querySelector('[data-output-box]');
      const outEl = pane.querySelector('[data-wasm-output]');
      const statusEl = pane.querySelector('[data-wasm-status]');
      const headLabel = pane.querySelector('[data-output-label]');
      const filename = pane.getAttribute('data-filename') || (name === 'fail' ? 'fail.kizu' : 'main.kizu');

      const initialOutput = outEl ? outEl.textContent : '';
      const initialStatus = statusEl ? statusEl.textContent : '';
      const initialLabel = headLabel ? headLabel.textContent : '';
      const initialIsDiag = outBox ? outBox.classList.contains('is-diag') : false;

      const editor = wrapEl
        ? createEditorController(wrapEl, {
            onChange: () => updateToolbar(),
            onRunShortcut: () => executePane(activeTab, widgetMode !== 'wasm'),
          })
        : null;

      paneStates.set(name, {
        pane,
        editor,
        outBox,
        outEl,
        statusEl,
        headLabel,
        filename,
        initialOutput,
        initialStatus,
        initialLabel,
        initialIsDiag,
      });
    }

    const selectTab = (target) => {
      activeTab = target;
      for (const b of tabBtns) {
        const active = b.getAttribute('data-tab-target') === target;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      }
      for (const p of panes) {
        p.hidden = p.getAttribute('data-tab-pane') !== target;
      }
      updateToolbar();
    };

    for (const btn of tabBtns) {
      btn.addEventListener('click', () => {
        selectTab(btn.getAttribute('data-tab-target'));
      });
    }

    if (runBtn) {
      runBtn.addEventListener('click', () => executePane(activeTab, false));
    }

    if (checkBtn) {
      checkBtn.addEventListener('click', () => executePane(activeTab, true));
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const state = paneStates.get(activeTab);
        if (!state || !state.editor) return;
        state.editor.reset();
        if (state.outEl) state.outEl.textContent = state.initialOutput;
        if (state.statusEl) {
          state.statusEl.textContent = state.initialStatus;
          state.statusEl.classList.remove('is-ok', 'is-err');
        }
        if (state.headLabel) state.headLabel.textContent = state.initialLabel;
        if (state.outBox) {
          state.outBox.classList.toggle('is-diag', state.initialIsDiag);
          state.outBox.classList.remove('is-ok');
        }
        updateToolbar();
      });
    }

    if (pgBtn) {
      pgBtn.addEventListener('click', () => {
        const state = paneStates.get(activeTab);
        if (!state || !state.editor) return;
        try {
          sessionStorage.setItem(
            'kizu-playground-draft',
            JSON.stringify({
              filename: state.filename,
              source: state.editor.getValue(),
              chapterSlug,
              title: lessonTitle,
            })
          );
        } catch {
          void 0;
        }
        window.location.href = isJa ? '/ja/playground/?draft=1' : '/playground/?draft=1';
      });
    }

    updateToolbar();
  }
}

function setupPlayground() {
  const root = document.querySelector('[data-kizu-playground]');
  if (!root) return;

  const isJa = document.documentElement.lang === 'ja';
  const selectEl = root.querySelector('[data-pg-preset]');
  const hintEl = root.querySelector('[data-pg-hint]');
  const chapterLink = root.querySelector('[data-pg-chapter]');
  const fileLabel = root.querySelector('[data-pg-file]');
  const runBtn = root.querySelector('[data-pg-run]');
  const checkBtn = root.querySelector('[data-pg-check]');
  const resetBtn = root.querySelector('[data-pg-reset]');
  const copyBtn = root.querySelector('[data-pg-copy]');
  const wrapEl = root.querySelector('[data-editor-wrap]');
  const outBox = root.querySelector('[data-output-box]');
  const outEl = root.querySelector('[data-wasm-output]');
  const statusEl = root.querySelector('[data-wasm-status]');
  const headLabel = root.querySelector('[data-output-label]');

  let currentPreset = null;
  let currentFilename = 'main.kizu';
  let presets = [];

  const updateResetBtn = () => {
    if (resetBtn && editor) {
      resetBtn.disabled = !editor.isDirty();
    }
  };

  const setOutput = (kind, statusText, bodyText, labelText) => {
    if (outBox) {
      outBox.classList.toggle('is-diag', kind === 'err');
      outBox.classList.toggle('is-ok', kind === 'ok');
    }
    if (statusEl) {
      statusEl.classList.remove('is-ok', 'is-err');
      if (kind === 'ok') statusEl.classList.add('is-ok');
      if (kind === 'err') statusEl.classList.add('is-err');
      statusEl.textContent = statusText;
    }
    if (headLabel && labelText) {
      headLabel.textContent = labelText;
    }
    if (outEl && bodyText !== undefined) {
      outEl.textContent = bodyText;
    }
  };

  const runAction = async (checkOnly) => {
    if (!editor) return;
    if (runBtn) runBtn.disabled = true;
    if (checkBtn) checkBtn.disabled = true;
    const source = editor.getValue();
    try {
      if (checkOnly) {
        const res = await checkSource(currentFilename, source, (phase) => {
          setOutput('busy', statusTextForPhase(phase, isJa), undefined);
        });
        if (res.ok) {
          setOutput(
            'ok',
            isJa ? `検査通過 · ${res.compileMs.toFixed(0)} ms` : `Check passed · ${res.compileMs.toFixed(0)} ms`,
            isJa ? '型検査・所有権検査を通過しました' : 'Type and ownership checks passed',
            isJa ? '検査結果' : 'Check result'
          );
        } else {
          setOutput(
            'err',
            res.diagnostic && res.diagnostic.line > 0
              ? `${currentFilename}:${res.diagnostic.line}:${res.diagnostic.column}`
              : (isJa ? 'コンパイルエラー' : 'Compile error'),
            formatDiagnostic(res.diagnostic),
            isJa ? 'コンパイラ診断 (kizu check)' : 'Compiler diagnostic (kizu check)'
          );
        }
        return;
      }

      const compiled = await compileSource(currentFilename, source, (phase) => {
        setOutput('busy', statusTextForPhase(phase, isJa), undefined);
      });
      if (!compiled.ok) {
        setOutput(
          'err',
          compiled.diagnostic && compiled.diagnostic.line > 0
            ? `${currentFilename}:${compiled.diagnostic.line}:${compiled.diagnostic.column}`
            : (isJa ? 'コンパイルエラー' : 'Compile error'),
          formatDiagnostic(compiled.diagnostic),
          isJa ? 'コンパイラ診断 (kizu check)' : 'Compiler diagnostic (kizu check)'
        );
        return;
      }
      setOutput('busy', isJa ? '実行中...' : 'Running...', undefined, isJa ? '出力' : 'Output');
      const execRes = await runCompiledWasm(compiled.wasmBytes, 5000);
      if (!execRes.ok) {
        setOutput(
          'err',
          execRes.timedOut ? (isJa ? 'タイムアウト' : 'Timed out') : (isJa ? '実行エラー' : 'Runtime error'),
          [execRes.stdout, execRes.stderr, execRes.error].filter(Boolean).join('\n'),
          isJa ? '実行エラー' : 'Runtime error'
        );
        return;
      }
      let body = execRes.stdout || execRes.stderr || (isJa ? '(出力なし)' : '(no output)');
      if (execRes.truncated) {
        body += isJa ? '\n... (出力が上限に達しました)' : '\n... (output truncated)';
      }
      setOutput(
        'ok',
        isJa
          ? `コンパイル成功 · ${compiled.compileMs.toFixed(0)} ms · ${formatByteSize(compiled.wasmLength)}`
          : `Compiled in ${compiled.compileMs.toFixed(0)} ms · ${formatByteSize(compiled.wasmLength)}`,
        body,
        isJa ? '出力' : 'Output'
      );
    } catch (err) {
      setOutput('err', isJa ? 'エラー' : 'Error', String(err), isJa ? 'エラー' : 'Error');
    } finally {
      if (runBtn) runBtn.disabled = false;
      if (checkBtn) checkBtn.disabled = false;
    }
  };

  const editor = wrapEl
    ? createEditorController(wrapEl, {
        onChange: () => updateResetBtn(),
        onRunShortcut: () => runAction(false),
      })
    : null;

  const applyPreset = (preset) => {
    currentPreset = preset;
    currentFilename = preset.filename || 'main.kizu';
    if (fileLabel) fileLabel.textContent = currentFilename;
    if (hintEl) hintEl.textContent = isJa ? preset.hint_ja : preset.hint_en;
    if (chapterLink) {
      if (preset.chapter_slug) {
        chapterLink.href = (isJa ? '/ja/guide/' : '/guide/') + preset.chapter_slug + '/';
        chapterLink.hidden = false;
      } else {
        chapterLink.hidden = true;
      }
    }
    if (editor) editor.setValue(preset.source, true);
    if (preset.group === 'fix') {
      setOutput(
        'err',
        isJa ? '修正して実行してください' : 'Fix the error and click Run',
        preset.initial_diagnostic || '',
        isJa ? 'コンパイラ診断 (kizu check)' : 'Compiler diagnostic (kizu check)'
      );
    } else {
      setOutput(
        'idle',
        isJa ? '編集して実行可能' : 'Editable · Click Run',
        preset.sample_output || '',
        isJa ? '出力' : 'Output'
      );
    }
    updateResetBtn();
  };

  if (runBtn) runBtn.addEventListener('click', () => runAction(false));
  if (checkBtn) checkBtn.addEventListener('click', () => runAction(true));
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (currentPreset) {
        applyPreset(currentPreset);
      } else if (editor) {
        editor.reset();
        updateResetBtn();
      }
    });
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!editor) return;
      const orig = copyBtn.textContent;
      try {
        await navigator.clipboard.writeText(editor.getValue());
        copyBtn.textContent = isJa ? 'コピー済み' : 'Copied';
        window.setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1200);
      } catch {
        copyBtn.textContent = orig;
      }
    });
  }

  fetch('/assets/wasm/playground-presets.json')
    .then((res) => {
      if (!res.ok) throw new Error(`failed to load presets (${res.status})`);
      return res.json();
    })
    .then((data) => {
      presets = Array.isArray(data.presets) ? data.presets : [];
      if (selectEl && presets.length > 0) {
        selectEl.innerHTML = '';
        const learnGroup = document.createElement('optgroup');
        learnGroup.label = isJa ? '基本から応用まで' : 'Guided Lessons';
        const fixGroup = document.createElement('optgroup');
        fixGroup.label = isJa ? 'エラー修正課題' : 'Fix the Error Exercises';
        for (const p of presets) {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = isJa ? p.title_ja : p.title_en;
          if (p.group === 'fix') {
            fixGroup.appendChild(opt);
          } else {
            learnGroup.appendChild(opt);
          }
        }
        selectEl.appendChild(learnGroup);
        if (fixGroup.children.length > 0) {
          selectEl.appendChild(fixGroup);
        }
        selectEl.addEventListener('change', () => {
          const found = presets.find((p) => p.id === selectEl.value);
          if (found) applyPreset(found);
        });
      }

      const params = new URLSearchParams(window.location.search);
      const hashPreset = window.location.hash.startsWith('#preset=')
        ? window.location.hash.slice('#preset='.length)
        : '';

      if (params.get('draft') === '1') {
        try {
          const rawDraft = sessionStorage.getItem('kizu-playground-draft');
          if (rawDraft) {
            const draft = JSON.parse(rawDraft);
            currentPreset = {
              id: 'draft',
              group: 'learn',
              filename: draft.filename || 'main.kizu',
              chapter_slug: draft.chapterSlug || '',
              hint_en: draft.title ? `Opened from ${draft.title}` : 'Opened from guide snippet',
              hint_ja: draft.title ? `ガイド「${draft.title}」から読み込み` : 'ガイドから読み込み',
              source: draft.source || '',
              sample_output: '',
            };
            applyPreset(currentPreset);
            return;
          }
        } catch {
          void 0;
        }
      }

      const requestedId = params.get('preset') || hashPreset;
      const initial = presets.find((p) => p.id === requestedId) || presets[0];
      if (initial) {
        if (selectEl) selectEl.value = initial.id;
        applyPreset(initial);
      }
    })
    .catch((err) => {
      setOutput('err', isJa ? '読込エラー' : 'Load error', String(err), isJa ? 'エラー' : 'Error');
    });
}

function setupHeroTabs() {
  for (const group of document.querySelectorAll('[data-hero-tabs]')) {
    const tabs = group.querySelectorAll('[data-hero-target]');
    const panes = group.querySelectorAll('[data-hero-pane]');
    for (const tab of tabs) {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-hero-target');
        for (const t of tabs) {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        }
        for (const p of panes) {
          p.hidden = p.getAttribute('data-hero-pane') !== target;
        }
      });
    }
  }
}

function setupCopyButtons() {
  for (const btn of document.querySelectorAll('[data-copy-code]')) {
    btn.addEventListener('click', async () => {
      const container = btn.closest('.kizu-widget, .code-panel');
      if (!container) return;
      const visiblePane = container.querySelector('.widget-pane:not([hidden])');
      const scope = visiblePane || container;
      const textarea = scope.querySelector('[data-editor-input]');
      const codeEl = scope.querySelector('pre.code-pre code');
      const text = textarea ? textarea.value : (codeEl ? codeEl.textContent || '' : '');
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = document.documentElement.lang === 'ja' ? 'コピー済み' : 'Copied';
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 1200);
      } catch {
        btn.textContent = orig;
      }
    });
  }
}

function setupDrawer() {
  const drawer = document.getElementById('guide-drawer');
  const openBtn = document.querySelector('[data-toc-open]');
  const closeBtn = document.querySelector('[data-toc-close]');
  const backdrop = document.querySelector('[data-toc-backdrop]');
  if (!drawer || !openBtn || !backdrop) return;

  let guardUntil = 0;
  let pointerStartedOnBackdrop = false;

  const setOpen = (open) => {
    drawer.classList.toggle('is-open', open);
    backdrop.hidden = !open;
    openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      guardUntil = performance.now() + 260;
    }
  };

  document.addEventListener('click', (event) => {
    if (performance.now() < guardUntil && event.target === backdrop) {
      event.stopPropagation();
      event.preventDefault();
    }
  }, true);

  openBtn.addEventListener('click', () => setOpen(true));
  if (closeBtn) closeBtn.addEventListener('click', () => setOpen(false));

  backdrop.addEventListener('pointerdown', (event) => {
    pointerStartedOnBackdrop = event.target === backdrop;
  });

  backdrop.addEventListener('click', (event) => {
    if (pointerStartedOnBackdrop && event.target === backdrop && performance.now() >= guardUntil) {
      setOpen(false);
    }
    pointerStartedOnBackdrop = false;
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && drawer.classList.contains('is-open')) {
      setOpen(false);
    }
  });
}

setupWidgets();
setupPlayground();
setupHeroTabs();
setupCopyButtons();
setupDrawer();
