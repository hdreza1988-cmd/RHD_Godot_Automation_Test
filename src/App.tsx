import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DRAW_CONSTANTS,
  MARKER,
  PROJECT_CONFIG,
  drawMainScene,
  formatTimestamp,
  type OutputEntry,
} from './godotScene';

export function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const runCounterRef = useRef(0);
  const entryIdRef = useRef(0);

  const [entries, setEntries] = useState<OutputEntry[]>([]);
  const [showOverlay, setShowOverlay] = useState(false);
  const [showInspector, setShowInspector] = useState(false);

  const queueRedraw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = PROJECT_CONFIG.viewportWidth;
    const height = PROJECT_CONFIG.viewportHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawMainScene(ctx, width, height, showOverlay);
  }, [showOverlay]);

  const runReady = useCallback(() => {
    runCounterRef.current += 1;
    entryIdRef.current += 1;
    const run = runCounterRef.current;
    const id = entryIdRef.current;

    // Exact equivalent of print(MARKER) in scripts/main.gd _ready()
    console.log(MARKER);

    setEntries((prev) => [
      ...prev.slice(-19),
      {
        id,
        run,
        timestamp: formatTimestamp(new Date()),
        text: MARKER,
      },
    ]);
    queueRedraw();
  }, [queueRedraw]);

  const clearOutput = useCallback(() => {
    setEntries([]);
  }, []);

  // Run _ready() once on initial mount (guarded against React StrictMode double-invoke)
  const initializedRef = useRef(false);
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    runReady();
  }, [runReady]);

  // Redraw when overlay toggle changes
  useEffect(() => {
    queueRedraw();
  }, [queueRedraw]);

  return (
    <div className="flex min-h-screen flex-col bg-[#1b1e23] text-[#e6edf3]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#2e3440] bg-[#21252b] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-sm font-semibold tracking-tight text-[#e6edf3]">
            {PROJECT_CONFIG.name}
          </h1>
          <span className="hidden rounded bg-[#2c313c] px-2 py-0.5 font-mono text-xs text-[#9da5b4] sm:inline">
            {PROJECT_CONFIG.mainScene}
          </span>
          <span className="hidden font-mono text-xs text-[#7f8794] md:inline">
            {PROJECT_CONFIG.viewportWidth}×{PROJECT_CONFIG.viewportHeight} ·{' '}
            {PROJECT_CONFIG.stretchMode}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={runReady}
            className="cursor-pointer rounded border border-[#33b87a]/50 bg-[#33b87a]/15 px-3 py-1 text-xs font-medium text-[#7ee3b3] transition hover:bg-[#33b87a]/25"
          >
            Re-run _ready()
          </button>
          <button
            type="button"
            onClick={queueRedraw}
            className="cursor-pointer rounded border border-[#3a414e] bg-[#282c34] px-2.5 py-1 text-xs text-[#cdd5e0] transition hover:bg-[#323842]"
          >
            queue_redraw()
          </button>
          <button
            type="button"
            onClick={() => setShowOverlay((v) => !v)}
            className={`cursor-pointer rounded border px-2.5 py-1 text-xs transition ${
              showOverlay
                ? 'border-[#5c9ce6]/60 bg-[#5c9ce6]/20 text-[#9dc4f5]'
                : 'border-[#3a414e] bg-[#282c34] text-[#cdd5e0] hover:bg-[#323842]'
            }`}
          >
            Coords
          </button>
          <button
            type="button"
            onClick={() => setShowInspector((v) => !v)}
            className={`cursor-pointer rounded border px-2.5 py-1 text-xs transition ${
              showInspector
                ? 'border-[#5c9ce6]/60 bg-[#5c9ce6]/20 text-[#9dc4f5]'
                : 'border-[#3a414e] bg-[#282c34] text-[#cdd5e0] hover:bg-[#323842]'
            }`}
          >
            Project Info
          </button>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-4 p-4 sm:p-6">
        <div className="flex w-full max-w-[1280px] flex-col gap-4 lg:flex-row lg:items-start">
          <div className="flex-1 overflow-hidden rounded border border-[#2e3440] bg-[#4d4d4d] shadow-lg">
            <canvas
              ref={canvasRef}
              className="block aspect-video w-full"
              aria-label="RHD Godot Automation Test main scene canvas"
            />
          </div>

          {showInspector && (
            <aside className="w-full shrink-0 rounded border border-[#2e3440] bg-[#21252b] p-4 text-xs lg:w-72">
              <h2 className="mb-2 font-semibold text-[#e6edf3]">
                Project Configuration
              </h2>
              <dl className="space-y-1.5 font-mono text-[#9da5b4]">
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">engine</dt>
                  <dd>Godot {PROJECT_CONFIG.godotVersion}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">config_version</dt>
                  <dd>{PROJECT_CONFIG.configVersion}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">root_node</dt>
                  <dd>
                    {PROJECT_CONFIG.rootNodeName} ({PROJECT_CONFIG.rootNodeType})
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">script</dt>
                  <dd className="truncate">{PROJECT_CONFIG.mainScript}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">renderer</dt>
                  <dd>{PROJECT_CONFIG.renderingMethod}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[#7f8794]">stretch_mode</dt>
                  <dd>{PROJECT_CONFIG.stretchMode}</dd>
                </div>
              </dl>

              <h3 className="mt-4 mb-2 font-semibold text-[#e6edf3]">
                _draw() Primitives
              </h3>
              <ul className="space-y-1 font-mono text-[11px] text-[#9da5b4]">
                <li>
                  circle r={DRAW_CONSTANTS.circleRadius} ·{' '}
                  <span className="text-[#33b87a]">Color(0.20, 0.72, 0.48)</span>
                </li>
                <li>
                  arc r={DRAW_CONSTANTS.arcRadius} · {DRAW_CONSTANTS.arcPointCount} seg · w=
                  {DRAW_CONSTANTS.arcLineWidth}
                </li>
                <li>
                  line H/V ±{DRAW_CONSTANTS.crosshairHalfLength} · w=
                  {DRAW_CONSTANTS.crosshairLineWidth}
                </li>
              </ul>

              <p className="mt-4 text-[11px] leading-relaxed text-[#7f8794]">
                Web preview replaces the native Godot runtime. Android/iOS
                exports and headless CI runs remain in the original project
                files.
              </p>
            </aside>
          )}
        </div>
      </main>

      <footer className="border-t border-[#2e3440] bg-[#181a1f] px-4 py-2.5">
        <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#7f8794]">
              Output ({entries.length})
            </span>
            <button
              type="button"
              onClick={clearOutput}
              className="cursor-pointer font-mono text-[11px] text-[#7f8794] transition hover:text-[#cdd5e0]"
            >
              Clear
            </button>
          </div>
          <div className="max-h-24 overflow-y-auto rounded bg-[#111317] px-3 py-2 font-mono text-xs text-[#c9d1d9]">
            {entries.length === 0 ? (
              <div className="text-[#5c6370]">No output. Click Re-run _ready().</div>
            ) : (
              entries.map((entry) => (
                <div key={entry.id} className="flex gap-3">
                  <span className="shrink-0 text-[#5c6370]">
                    [{entry.timestamp}] #{entry.run}
                  </span>
                  <span className="text-[#7ee3b3]">{entry.text}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
