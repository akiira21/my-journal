"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { PageFlip } from "page-flip";
import type { DiaryEntry } from "./diary-page";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "@fontsource/homemade-apple/400.css";
import { playPageTurn, unlockSound } from "./page-sound";
import "./diary.css";

const clamp = gsap.utils.clamp(0, 1);
/** The month headings, plus the first heading after them, which closes the book. */
const headings = () => {
  const markers = Array.from(document.querySelectorAll<HTMLElement>("[data-diary]"));
  const list = markers.map((el) => (el.previousElementSibling ?? el) as HTMLElement);
  let next = markers.at(-1)?.nextElementSibling;
  while (next && next.tagName !== "H2") next = next.nextElementSibling;
  if (next) {
    (next as HTMLElement).style.marginTop = "48vh"; // room to read the last month before the book closes
    list.push(next as HTMLElement);
  }
  return list;
};

// The book moves on when a month heading passes this line (fraction of the screen height).
const LINE = 0.3;

/** -1 is the closed front, 0 the first month, one past the last month the closed back. */
const scrollPosition = () =>
  headings().filter((el) => el.getBoundingClientRect().top < window.innerHeight * LINE).length - 1;

const scrollToMonth = (index: number) => {
  const list = headings();
  const el = list[Math.max(0, Math.min(index, list.length - 1))];
  const at = index < 0 ? LINE + 0.15 : LINE - 0.05;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight * at, behavior: "instant" });
};

export default function Diary() {
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const source = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLElement>(null);

  useEffect(() => {
    const events = ["pointerdown", "pointerup", "touchend", "keydown"];
    events.forEach((name) => window.addEventListener(name, unlockSound, true));
    return () => events.forEach((name) => window.removeEventListener(name, unlockSound, true));
  }, []);

  // Read the months and fit two pages to the screen.
  useEffect(() => {
    let width = 0;
    let height = 0;
    const fit = () => {
      // Phone address bars change the height while scrolling; do not rebuild for that.
      if (window.innerWidth === width && Math.abs(window.innerHeight - height) < 150) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const aspect = width < 640 ? 0.56 : 0.68;
      const w = Math.floor(Math.min((width - 28) / 2, height * 0.43 * aspect, 300));
      setSize({ w, h: Math.round(w / aspect) });
    };
    const frame = requestAnimationFrame(() => {
      setEntries(Array.from(document.querySelectorAll<HTMLElement>("[data-diary]"), (el) => JSON.parse(el.dataset.diary!)));
      fit();
    });
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
    };
  }, []);

  // Build the book, tie page turns to scroll, and keep turning by hand working.
  useEffect(() => {
    const holder = host.current;
    const book = stage.current;
    const wrap = dock.current;
    if (!entries.length || !size.w || !holder || !book || !wrap) return;
    const { w, h } = size;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let cleanup = () => {};

    import("page-flip").then(({ PageFlip }) => {
      if (cancelled || !source.current) return;
      const el = document.createElement("div");
      el.style.width = `${w * 2}px`;
      holder.appendChild(el);
      const flip = new PageFlip(el, {
        width: w,
        height: h,
        size: "fixed",
        showCover: true,
        usePortrait: false,
        useMouseEvents: false, // turning is drawn here, for scroll, mouse and touch alike
        showPageCorners: false,
        maxShadowOpacity: 0.6,
      });
      flip.loadFromHTML(Array.from(source.current.children, (page) => page.cloneNode(true) as HTMLElement));

      const last = entries.length; // position of the closed back cover
      let folding = false;
      let fingerY: number | null = null;
      let drag: { x: number; y: number; from: number; dir: number; p: number } | null = null;
      let busy = false; // a hand-turned page is still landing
      const now = { t: -1 };
      let goal = NaN; // the month scrolling last asked for

      // Closed, only one cover shows, centred. Page stacks move from right to left as you read.
      const pose = () => {
        const open = Math.min(clamp(now.t + 1), clamp(last - now.t));
        book.style.transform = `translateX(${(now.t < last / 2 ? -1 : 1) * (1 - open) * (w / 2)}px)`;
        book.style.setProperty("--open", String(open));
        // While a cover is in the air, the leather stays only under the half that is not moving.
        book.dataset.half = open > 0 && open < 1 ? (now.t < last / 2 ? "right" : "left") : "";
        book.style.setProperty("--read", String(clamp(now.t / last)));
      };

      // Drop a half-turned page without animating (page-flip has no public call for this).
      const settle = () => {
        if (!folding) return;
        folding = false;
        const controller = flip.getFlipController();
        const render = flip.getRender();
        controller.reset();
        render.setFlippingPage(null);
        render.setBottomPage(null);
        render.clearShadow();
        controller.setState("read");
      };

      // Show the book at position now.t, with the top corner held part-way across.
      const draw = () => {
        let base = Math.floor(now.t);
        let p = now.t - base;
        if (p > 0.995) { base += 1; p = 0; }
        if (p < 0.005) p = 0;
        const page = base < 0 ? 0 : 1 + base * 2;
        if (flip.getCurrentPageIndex() !== page || (!p && folding)) {
          settle();
          flip.turnToPage(page);
        }
        if (p) {
          const controller = flip.getFlipController();
          if (!folding) {
            folding = controller.start({ x: w * 2 - 2, y: 2 });
            if (folding) playPageTurn();
          }
          const y = fingerY ?? 2 + Math.sin(Math.PI * p) * h * 0.3;
          controller.fold({ x: w * 2 - 2 - p * (w * 2 - 4), y });
        }
        pose();
      };

      // Lift the corner, sweep it across and let it land, like a hand would.
      const turnTo = (t: number, onComplete?: () => void) => {
        const pages = Math.abs(t - now.t);
        const seconds = Math.min(2.4, Math.max(0.35, Math.min(pages, 1) * 1.3) + Math.max(0, pages - 1) * 0.25);
        gsap.to(now, {
          t,
          duration: reduced ? seconds / 2 : seconds,
          ease: "sine.inOut",
          overwrite: true,
          onUpdate: draw,
          onComplete,
        });
      };

      const follow = () => {
        const isBeforeStart = () => {
          const revealLine = window.innerWidth < 640 ? 1.15 : 0.92;
          return headings()[0].getBoundingClientRect().top > window.innerHeight * revealLine;
        };
        const next = scrollPosition();
        if (drag || busy) return;
        if (next === goal) {
          wrap.classList.toggle("is-away", isBeforeStart() || (next >= last && now.t >= last));
          return;
        }
        wrap.classList.toggle("is-away", isBeforeStart());
        // Only a new month starts a turn, so further scrolling never restarts or stalls it.
        goal = next;
        turnTo(next, () => {
          if (goal === next) wrap.classList.toggle("is-away", isBeforeStart() || next >= last);
        });
      };

      const down = (e: PointerEvent) => {
        if (busy) return;
        gsap.killTweensOf(now);
        goal = NaN;
        const box = holder.getBoundingClientRect();
        const from = Math.round(now.t);
        // Right half turns forward, left half back; a closed cover has only one way to go.
        const dir = from < 0 ? 1 : from >= last ? -1 : e.clientX > box.left + box.width / 2 ? 1 : -1;
        now.t = from;
        draw();
        drag = { x: e.clientX, y: e.clientY, from, dir, p: 0 };
        holder.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!drag) return;
        // Pulling sideways towards the spine or upwards lifts the page.
        const pull = (drag.x - e.clientX) * drag.dir + Math.max(0, drag.y - e.clientY);
        drag.p = clamp(pull / (w * 1.6));
        const top = holder.getBoundingClientRect().top;
        fingerY = Math.max(2, Math.min(h * 0.6, e.clientY - top));
        now.t = drag.from + drag.dir * Math.min(drag.p, 0.99);
        draw();
      };
      const up = (e: PointerEvent) => {
        if (!drag) return;
        const { from, dir, p, x, y } = drag;
        const tap = e.type === "pointerup" && Math.hypot(e.clientX - x, e.clientY - y) < 8;
        const target = tap || p > 0.25 ? from + dir : from;
        drag = null;
        fingerY = null;
        busy = true;
        turnTo(target, () => {
          busy = false;
          if (target !== from) scrollToMonth(target); // bring the article along
        });
      };

      holder.addEventListener("pointerdown", down);
      holder.addEventListener("pointermove", move);
      holder.addEventListener("pointerup", up);
      holder.addEventListener("pointercancel", up);
      window.addEventListener("scroll", follow, { passive: true });

      now.t = goal = scrollPosition();
      draw();
      follow();
      document.body.style.paddingBottom = `${wrap.offsetHeight}px`;

      cleanup = () => {
        gsap.killTweensOf(now);
        holder.removeEventListener("pointerdown", down);
        holder.removeEventListener("pointermove", move);
        holder.removeEventListener("pointerup", up);
        holder.removeEventListener("pointercancel", up);
        window.removeEventListener("scroll", follow);
        document.body.style.paddingBottom = "";
        flip.destroy();
      };
    });

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [entries, size]);

  if (!entries.length) return null;

  /* eslint-disable @next/next/no-img-element */
  const photo = (image: DiaryEntry["images"][number] | undefined) =>
    image && (
      <figure key={image.src}>
        <img
          src={image.src}
          alt={image.caption}
          draggable={false}
          style={image.objectPosition ? { objectPosition: image.objectPosition } : undefined}
        />
        <figcaption>{image.caption}</figcaption>
      </figure>
    );
  const leaf = (key: string, kind: string, children: React.ReactNode) => (
    <div key={key} className="page" data-density={kind.startsWith("cover") ? "hard" : "soft"}>
      <div className={`leaf ${kind}`}>{children}</div>
    </div>
  );

  return (
    <aside ref={dock} aria-label="Photo diary" className="diary-dock is-away">
      {size.w > 0 && (
        <div ref={stage} className="diary-stage" style={{ ["--u" as string]: `${size.w / 100}px`, width: size.w * 2, height: size.h }}>
          <span className="diary-board" />
          <div ref={host} className="diary-book" />
        </div>
      )}

      <div ref={source} hidden>
        {leaf("front", "cover", <><b>2026</b><span>A year of This &amp; That</span><small>scroll, or lift the corner</small></>)}
        {entries.flatMap((e) => [
          leaf(`${e.month}-a`, "paper left", <>
            <span className="diary-tape">{e.month} 2026</span>
            <h3>{e.title}</h3>
            <p>{e.note}</p>
            {photo(e.images[0])}
          </>),
          leaf(`${e.month}-b`, `paper right count-${Math.min(e.images.length, 3)}`, <>
            {e.images.slice(1, 3).map(photo)}
            {e.images.length < 3 && e.say && (
              <span className="page-say" style={e.bubble ? { background: `center / 100% 100% url(${e.bubble})`, boxShadow: "none" } : undefined}>{e.say}</span>
            )}
            {e.art ? <img className="page-sticker" src={e.art} alt="" /> : <span className="page-sticker">{e.emoji}</span>}
          </>),
        ])}
        {leaf("back", "cover back", <span>see you in 2027</span>)}
      </div>
    </aside>
  );
}
