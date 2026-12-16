const decoder = new TextDecoder();
const moduleCache = new Map();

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

globalThis.KizuRunner = Object.freeze({ runKizuModule });

function setupWidgets() {
  for (const widget of document.querySelectorAll('[data-kizu-widget]')) {
    const runBtn = widget.querySelector('[data-run-wasm]');
    const outEl = widget.querySelector('[data-wasm-output]');
    const statusEl = widget.querySelector('[data-wasm-status]');
    const wasmUrl = widget.getAttribute('data-wasm-url');

    if (runBtn && outEl && statusEl && wasmUrl) {
      runBtn.addEventListener('click', async () => {
        runBtn.disabled = true;
        statusEl.classList.remove('is-ok', 'is-err');
        statusEl.textContent = 'running...';
        try {
          const result = await runKizuModule(wasmUrl);
          outEl.textContent = result.stdout || result.stderr || '(no output)';
          statusEl.textContent = `ok · ${result.elapsedMs.toFixed(2)} ms · live Wasm`;
          statusEl.classList.add('is-ok');
        } catch (err) {
          outEl.textContent = String(err);
          statusEl.textContent = 'error';
          statusEl.classList.add('is-err');
        } finally {
          runBtn.disabled = false;
        }
      });
    }

    const tabBtns = widget.querySelectorAll('[data-tab-target]');
    const panes = widget.querySelectorAll('[data-tab-pane]');
    for (const btn of tabBtns) {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab-target');
        for (const b of tabBtns) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        }
        for (const p of panes) {
          p.hidden = p.getAttribute('data-tab-pane') !== target;
        }
      });
    }
  }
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
      const codeEl = (visiblePane || container).querySelector('pre.code-pre code');
      if (!codeEl) return;
      const orig = btn.textContent;
      try {
        await navigator.clipboard.writeText(codeEl.textContent || '');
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
setupHeroTabs();
setupCopyButtons();
setupDrawer();
