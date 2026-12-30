import { useEffect, useRef, useState, type ReactNode, type Ref, type RefObject } from "react";
import { MotionConfig, animate, useInView, useMotionValue, useMotionValueEvent, useReducedMotion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// The app's entrance curve (PortfolioHero's EASE), shared by every product-window motion.
export const EASE = [0.16, 1, 0.3, 1] as const;

/** How the app marks a Preview feature. Shown wherever the sales register says "Pilot only". */
export const Pilot = ({ className }: { className?: string }) => (
  <Badge variant="muted" className={className}>
    Pilot
  </Badge>
);

/** The end of every scripted run: hand the visitor to a demo instead of a dead-end reset.
 *  `pending` is the version shown while the run waits at its approval gate. */
export const RunItCta = ({ pending, className }: { pending?: boolean; className?: string }) => (
  <p className={cn("text-xs text-muted-foreground", className)}>
    {pending ? "Your call. Approve it here, or" : "That's the run."}{" "}
    <a href="/#demo" className="font-medium text-primary underline-offset-4 hover:underline">
      {pending ? "run it on your account" : "Run it on your account"} → Book a demo
    </a>
  </p>
);

/** App-styled window that frames each product demo. Tool register: no world styling inside.
 *  `badge` sits after the path (e.g. <Pilot />); `actions` sit at the right of the title bar (tabs). */
export function ProductWindow({
  path,
  badge,
  actions,
  playback,
  children,
  className,
  ref,
}: {
  path: string[];
  badge?: ReactNode;
  actions?: ReactNode;
  playback: ReactNode;
  children: ReactNode;
  className?: string;
  ref?: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      className={cn(
        "app-theme overflow-hidden rounded-xl border border-border shadow-[0_12px_40px_-12px_oklch(30%_0.05_260/0.18)]",
        className,
      )}
    >
      <div className="flex h-10 items-center gap-3 border-b border-border bg-card px-4 text-xs">
        <div className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
          {path.map((part, i) => (
            <span key={part} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <span aria-hidden="true">/</span>}
              <span className={cn("truncate", i === path.length - 1 && "font-medium text-foreground")}>
                {part}
              </span>
            </span>
          ))}
          {badge}
        </div>
        {actions && <div className="ml-auto flex shrink-0 items-center">{actions}</div>}
      </div>
      {playback}
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </div>
  );
}

type AutoplayControls = {
  active: boolean;
  playing: boolean;
  reduced: boolean;
  replay: () => void;
  skip: () => void;
};

/** Compact controls for the illustrative run; the product window remains usable without autoplay. */
export function DemoPlayback({ playing, replay, skip }: AutoplayControls) {
  return (
    <div data-playback className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/30 px-3 text-xs text-muted-foreground" role="group" aria-label="Demo playback">
      <span className="mr-auto">Sample · Aurel Audio</span>
      <button type="button" onClick={replay} className="min-h-10 px-2 font-medium text-foreground hover:underline">
        <span className="motion-reduce:hidden">Replay</span>
        <span className="hidden motion-reduce:inline">Reset</span>
      </button>
      <button type="button" onClick={skip} className="min-h-10 px-2 font-medium text-foreground hover:underline">
        {playing ? "Skip" : "Show result"}
      </button>
    </div>
  );
}

/** Streams `text` in like a model reply; instant under reduced motion. Screen readers get the full text once. */
export function Typed({ text, onDone, paused = false }: { text: string; onDone?: () => void; paused?: boolean }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (paused) return;
    if (reduce || n >= text.length) {
      onDone?.();
      return;
    }
    const t = setTimeout(() => setN((v) => Math.min(text.length, v + 3)), 16);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, paused, reduce, text.length]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{reduce ? text : text.slice(0, n)}</span>
      {n < text.length && (
        // The streaming caret, like a Jaina reply mid-stream.
        <span aria-hidden="true" className="ml-px inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-primary/70" />
      )}
    </>
  );
}

/**
 * A number that moves to its new value instead of jumping (0.9 s, like the app's PortfolioHero
 * CountUp). With `from`, it counts up from that value once `play` turns true. Instant under
 * reduced motion.
 */
export function Tween({
  value,
  format,
  from,
  play = true,
}: {
  value: number;
  format: (n: number) => string;
  from?: number;
  play?: boolean;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const [shown, setShown] = useState(value);
  useMotionValueEvent(mv, "change", setShown);
  useEffect(() => {
    if (reduce || !play) {
      mv.jump(value);
      setShown(value);
      return;
    }
    if (from !== undefined) mv.jump(from);
    const controls = animate(mv, value, { duration: 0.9, ease: EASE });
    return () => controls.stop();
    // `from` only seeds the first count-up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, play, reduce, mv]);
  return <>{format(shown)}</>;
}

type AutoplayScript = (alive: () => boolean, signal: AbortSignal) => Promise<void>;

// Only the first visit starts a run. Each new run owns its timers and stops at the review step.
export function useAutoplay(
  ref: RefObject<HTMLElement | null>,
  script: AutoplayScript,
  reset: () => void,
  settle: () => void,
): AutoplayControls {
  const reduced = !!useReducedMotion();
  const inView = useInView(ref);
  const [hidden, setHidden] = useState(false);
  const [playing, setPlaying] = useState(false);
  const active = inView && !hidden;
  const started = useRef(false);
  const controller = useRef<AbortController | null>(null);

  function cancel() {
    controller.current?.abort();
    controller.current = null;
    setPlaying(false);
  }

  function skip() {
    started.current = true;
    cancel();
    settle();
  }

  function replay() {
    started.current = true;
    cancel();
    reset();
    if (reduced || document.hidden) return;
    const run = new AbortController();
    controller.current = run;
    setPlaying(true);
    void script(() => !run.signal.aborted, run.signal).finally(() => {
      if (controller.current === run) cancel();
    });
  }

  const handlers = useRef({ replay, skip });
  handlers.current = { replay, skip };
  useEffect(() => {
    const el = ref.current!;
    function take(event: Event) {
      if ((event.target as Element).closest("[data-playback]")) return;
      started.current = true;
      if (controller.current) handlers.current.skip();
    }
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    el.addEventListener("pointerdown", take);
    el.addEventListener("keydown", take);
    return () => {
      document.removeEventListener("visibilitychange", update);
      el.removeEventListener("pointerdown", take);
      el.removeEventListener("keydown", take);
      controller.current?.abort();
      controller.current = null;
    };
  }, [ref]);

  useEffect(() => {
    if ((reduced || !active) && controller.current) handlers.current.skip();
    if (!started.current && active) {
      if (reduced) handlers.current.skip();
      else handlers.current.replay();
    }
  }, [active, reduced]);

  return { active, playing, reduced, replay, skip };
}

export const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<boolean>((resolve) => {
    if (signal?.aborted) return resolve(false);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (completed: boolean) => {
      if (timer) clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      resolve(completed);
    };
    const abort = () => finish(false);
    signal?.addEventListener("abort", abort, { once: true });
    timer = setTimeout(() => finish(true), ms);
  });

// ── Creative: one post, rendered at any network's native shape ──────────────
// Read-only. Type is sized in cqmin, so it fits portrait and landscape frames alike.
export type Format = "1:1" | "4:5" | "9:16" | "1.91:1";
export type Photo = { key?: string; src: string; alt: string; label?: string };
export type Pos = { x: number; y: number };
export const RATIO: Record<Format, number> = { "1:1": 1, "4:5": 4 / 5, "9:16": 9 / 16, "1.91:1": 1.91 };

export function Creative({
  photo,
  headline,
  brand,
  format,
  pos,
  className,
}: {
  photo: Photo;
  headline: string;
  brand: string;
  format: Format;
  pos: Pos;
  className?: string;
}) {
  return (
    <div
      className={cn("relative overflow-hidden bg-muted [container-type:size]", className)}
      style={{ aspectRatio: RATIO[format] }}
    >
      <img
        src={photo.src}
        alt={photo.alt}
        width={640}
        height={640}
        draggable={false}
        loading="lazy"
        className="absolute inset-0 size-full select-none object-cover"
      />
      <p
        style={{ left: `${pos.x}%`, top: `${pos.y}%`, background: brand }}
        className="absolute max-w-[78%] rounded-[0.6cqmin] px-[3cqmin] py-[2cqmin] text-[7.5cqmin] font-semibold leading-[1.05] text-white"
      >
        {headline}
      </p>
    </div>
  );
}
