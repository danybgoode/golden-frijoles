// chrome.mjs — a local Chrome or Chromium, used when it is there (artifacts-in-the-kit D6).
//
// The kit has zero dependencies, so there is no Playwright to drive. `artifact publish` looks for a browser the
// maker already has and runs it headless twice: once to measure the page at phone width (a 375 px iframe in a probe
// page, read back through --dump-dom; the method proven on the hub on 2026-12-07) and once to take a thumbnail.
// No browser is a warning, never a failure. The runner is injected so tests never spawn one.
//
// Zero deps.

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAC_BUNDLES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary',
];
const PATH_NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'];

/** Pure (given `exists`) — the first browser found, or null. */
export function findChrome({ env = process.env, exists = existsSync, platform = process.platform } = {}) {
  if (env.CHROME_PATH) return exists(env.CHROME_PATH) ? env.CHROME_PATH : null;
  if (platform === 'darwin') {
    for (const p of MAC_BUNDLES) if (exists(p)) return p;
  }
  for (const dir of String(env.PATH ?? '')
    .split(delimiter)
    .filter(Boolean)) {
    for (const name of PATH_NAMES) {
      const p = join(dir, name);
      if (exists(p)) return p;
    }
  }
  return null;
}

/** The default runner: spawn the browser headless, 60 s at most. Returns { status, stdout, stderr }. */
export function runBrowser(bin, args) {
  const r = spawnSync(
    bin,
    ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', ...args],
    {
      encoding: 'utf8',
      timeout: 60_000,
      maxBuffer: 64 * 1024 * 1024,
    }
  );
  return {
    status: r.status ?? 1,
    stdout: r.stdout ?? '',
    stderr: r.stderr ?? (r.error ? String(r.error) : ''),
  };
}

/** Pure — the probe page: loads `fileUrl` in a 375 px iframe and writes the measurement into its <title>. */
export function probePage(fileUrl) {
  return `<!doctype html><meta charset="utf-8"><body style="margin:0">
<iframe id="f" src="${fileUrl}" style="width:375px;height:2400px;border:0"></iframe>
<script>
f.onload = () => {
  try {
    const d = f.contentDocument.documentElement;
    document.title = 'GFW=' + d.scrollWidth + ' GFC=' + d.clientWidth;
  } catch (e) { document.title = 'GFERR=' + e.message; }
};
</script></body>`;
}

/** Pure — read the probe's verdict out of the dumped DOM. */
export function parseProbe(dom) {
  const m = /GFW=(\d+) GFC=(\d+)/.exec(dom);
  if (m) {
    const width = Number(m[1]);
    const client = Number(m[2]);
    return { ok: true, width, client, overflow: Math.max(0, width - client) };
  }
  const e = /GFERR=([^<]*)/.exec(dom);
  return { ok: false, error: e ? e[1] : 'the probe did not report (the page may not have loaded)' };
}

/** Measure `file` at phone width. Returns parseProbe's shape. */
export function measureOverflow(bin, file, { run = runBrowser } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'gf-probe-'));
  try {
    const probe = join(dir, 'probe.html');
    writeFileSync(probe, probePage(pathToFileURL(resolve(file)).href));
    const r = run(bin, [
      '--allow-file-access-from-files',
      '--disable-web-security',
      `--user-data-dir=${join(dir, 'profile')}`,
      '--virtual-time-budget=5000',
      '--dump-dom',
      pathToFileURL(probe).href,
    ]);
    return r.status === 0
      ? parseProbe(r.stdout)
      : { ok: false, error: (r.stderr || 'the browser exited non-zero').slice(0, 200) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/** A 480 px-wide thumbnail of `file` at `out` (PNG). Returns { ok, error? }. */
export function screenshot(bin, file, out, { run = runBrowser } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'gf-shot-'));
  try {
    const r = run(bin, [
      `--user-data-dir=${join(dir, 'profile')}`,
      '--window-size=960,720',
      '--force-device-scale-factor=0.5', // Chrome clamps below 0.5 → 480×360
      '--virtual-time-budget=5000',
      `--screenshot=${resolve(out)}`,
      pathToFileURL(resolve(file)).href,
    ]);
    return r.status === 0 && existsSync(out)
      ? { ok: true }
      : { ok: false, error: (r.stderr || 'no screenshot written').slice(0, 200) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
