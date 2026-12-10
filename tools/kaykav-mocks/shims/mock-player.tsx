'use client';
// Stand-in for HlsPlayer in the portfolio mock: the same card and stage
// markup (copied from hls-player.tsx) and the REAL ControlBar, driven by a
// simulated clock instead of a Cloudflare Stream manifest.
import { useEffect, useMemo, useRef, useState } from 'react';

import { ControlBar } from '@/components/player/control-bar';
import { editorialTimecode } from '@/components/player/format';
import type { QualityOption } from '@/components/player/quality';
import type { MediaState } from '@/components/player/use-media-state';

const DURATION = 480;
const QUALITIES: QualityOption[] = [
  { index: 3, height: 1080, label: '1080p' },
  { index: 2, height: 720, label: '720p' },
  { index: 1, height: 480, label: '480p' },
  { index: 0, height: 360, label: '360p' },
];

class FakeVideo {
  paused = true;
  private t = 0;
  volume = 1;
  muted = false;
  playbackRate = 1;
  constructor(private notify: () => void) {}
  get currentTime() { return this.t; }
  set currentTime(v: number) { this.t = Math.max(0, Math.min(DURATION, v)); this.notify(); }
  get duration() { return DURATION; }
  async play() { this.paused = false; this.notify(); }
  pause() { this.paused = true; this.notify(); }
  tick(dt: number) { if (!this.paused) { this.t = Math.min(DURATION, this.t + dt * this.playbackRate); if (this.t >= DURATION) this.paused = true; } }
  focus() {}
}

const POINTS = ['No written description of the app', 'No step that checks the work', 'No real data until launch day'];

function draw(c: HTMLCanvasElement, t: number) {
  const x = c.getContext('2d'); if (!x) return;
  const W = c.width, H = c.height, u = W / 100;
  const font = (w: number, s: number) => `${w} ${s * u}px delight, "Helvetica Neue", Arial, sans-serif`;
  if (t < 7) {
    x.fillStyle = '#295898'; x.fillRect(0, 0, W, H);
    const k = Math.min(1, t / 1.2), e = 1 - Math.pow(1 - k, 3);
    x.globalAlpha = e;
    x.fillStyle = '#fdc97a'; x.font = font(700, 1.6); x.fillText('MODULE 3  ·  ARCHITECTURE BEFORE CODE', 8 * u, 16 * u + (1 - e) * 2 * u);
    x.fillStyle = '#ffffff'; x.font = font(600, 6.4);
    x.fillText('Why most AI', 8 * u, 25 * u + (1 - e) * 3 * u);
    x.fillText('built apps fail', 8 * u, 32.5 * u + (1 - e) * 3 * u);
    x.fillStyle = '#fdc97a'; x.fillRect(8 * u, 36 * u, 14 * u * e, 0.5 * u);
    x.globalAlpha = 1;
    x.fillStyle = '#c3d4ea'; x.font = font(400, 1.5); x.fillText('Built, Not Prompted  ·  KayKav Academy', 8 * u, 50 * u);
  } else {
    x.fillStyle = '#14212f'; x.fillRect(0, 0, W, H);
    x.fillStyle = '#c3d4ea'; x.font = font(700, 1.5); x.fillText('WHERE THEY BREAK', 8 * u, 10 * u);
    POINTS.forEach((p, i) => {
      const k = Math.max(0, Math.min(1, (t - 7.5 - i * 4) / 0.8)); if (!k) return;
      const y = (19 + i * 9) * u;
      x.globalAlpha = k;
      x.fillStyle = '#fdc97a'; x.font = font(600, 3.4); x.fillText('0' + (i + 1), 8 * u, y);
      x.fillStyle = '#ffffff'; x.font = font(500, 3.4); x.fillText(p, 15 * u, y);
      x.globalAlpha = 1;
    });
  }
}

export function HlsPlayer({ resumeAt = 0 }: { src: string; lessonId: string; resumeAt?: number; presentation?: 'card' | 'plain' }) {
  const [, force] = useState(0);
  const video = useMemo(() => new FakeVideo(() => force((n) => n + 1)), []);
  const videoRef = useRef<any>(video);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [staged, setStaged] = useState(false);
  const [level, setLevel] = useState(-1);
  const [awake, setAwake] = useState(true);
  const sleepT = useRef<number>(0);
  const wake = () => { setAwake(true); clearTimeout(sleepT.current); sleepT.current = window.setTimeout(() => setAwake(false), 2600); };

  useEffect(() => {
    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const was = video.currentTime; video.tick(dt);
      if (canvas.current) draw(canvas.current, video.currentTime);
      if (video.currentTime !== was) force((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [video]);

  const media: MediaState = {
    playing: !video.paused, buffering: false, currentTime: video.currentTime, duration: DURATION,
    buffered: [{ start: 0, end: Math.min(DURATION, video.currentTime + 45) }] as any,
    volume: video.volume, muted: video.muted, rate: video.playbackRate,
  };
  const openStage = () => { setStaged(true); void video.play(); wake(); };
  const closeStage = () => { video.pause(); setStaged(false); };

  const player = (
    <div
      data-testid="lesson-player"
      className={`surface-video bg-ink w-full overflow-hidden outline-none ${staged ? 'fixed inset-0 z-[100] flex items-center bg-black' : 'absolute inset-0 rounded-md'}`}
      onPointerMove={staged ? wake : undefined}
    >
      <canvas ref={canvas} width={1280} height={720} className={staged ? 'h-auto max-h-full w-full' : 'h-full w-full'}
        aria-label="Lesson video" onClick={staged ? () => (video.paused ? video.play() : video.pause()) : undefined} />
      {!staged ? (
        <button type="button" data-testid="player-card" onClick={openStage} aria-label="Play lesson video"
          className="group absolute inset-0 z-10 flex cursor-pointer items-center justify-center bg-gradient-to-t from-black/75 via-black/10 to-black/25">
          <span className="bg-action flex size-16 items-center justify-center rounded-sm shadow-[0_8px_24px_rgb(0_0_0/0.35)] transition-[background-color,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:bg-white motion-reduce:transition-none">
            <span className="border-l-action-ink ml-1 h-0 w-0 border-y-[11px] border-l-[17px] border-y-transparent" />
          </span>
          <span className="absolute bottom-3.5 left-4 text-[15px] font-bold text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.5)]">
            Watch lesson<span className="font-medium tabular-nums text-white/80"> · {editorialTimecode(DURATION)}</span>
          </span>
          {resumeAt > 0 || video.currentTime > 0 ? (
            <span className="bg-action text-action-ink absolute right-4 bottom-3 rounded-sm px-2.5 py-1 text-[12px] font-semibold tabular-nums">
              Resume at {editorialTimecode(video.currentTime || resumeAt)}
            </span>
          ) : null}
        </button>
      ) : null}
      {staged ? (
        <button type="button" data-testid="player-close" onClick={closeStage}
          className="bg-action text-action-ink absolute top-4 right-4 z-20 cursor-pointer rounded-sm px-3.5 py-2 text-[13px] font-semibold tracking-[0.18em] uppercase transition-[background-color,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-white active:scale-[0.97] motion-reduce:transition-none md:top-6 md:right-7">
          Close
        </button>
      ) : null}
      {staged ? (
        <ControlBar
          videoRef={videoRef}
          media={media}
          qualities={QUALITIES}
          selectedLevel={level}
          autoHeight={720}
          onSelectQuality={setLevel}
          fullscreen={{ isFullscreen: false, supported: false, toggle: () => {} }}
          visible={awake || video.paused}
          keepReachable
          onMenuOpenChange={(open) => { if (open) { setAwake(true); clearTimeout(sleepT.current); } else wake(); }}
          onFocusChange={(f) => { if (f) wake(); }}
          onInteract={wake}
        />
      ) : null}
    </div>
  );
  return <div className="relative aspect-video w-full">{player}</div>;
}
