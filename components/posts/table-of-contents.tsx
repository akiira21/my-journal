"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUp, ChevronDown, X } from "lucide-react";
import type { Section } from "@/lib/posts";
import { cn } from "@/lib/utils";
import { useActiveSection } from "./use-active-section";
import { useClickSound } from "./use-click-sound";

const KEY_STYLE = "rounded border border-white/20 bg-white/10 px-1.5 py-0.5 text-xs text-white/60";

export default function TableOfContents({ sections }: { sections: Section[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [selected, setSelected] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeId = useActiveSection(sections);
  const playSound = useClickSound();

  const activeIndex = sections.findIndex((section) => section.id === activeId);
  const current = sections[activeIndex];

  useEffect(() => {
    if (activeIndex >= 0) setSelected(activeIndex);
  }, [activeIndex]);

  const toggle = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      playSound(open ? 600 : 400);
    },
    [playSound]
  );

  const goTo = useCallback(
    (id: string) => {
      const element = document.getElementById(id);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
      playSound(900, 100);
      setTimeout(() => setIsOpen(false), 200);
    },
    [playSound]
  );

  const goToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setIsOpen(false);
  }, []);

  // Keyboard: T toggles; arrows, Enter, Space and Escape work while open.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement;
      if (target.matches("input, textarea, [contenteditable='true']")) return;

      const move = (step: number) => {
        setSelected((index) => (index + step + sections.length) % sections.length);
        playSound(700, 60);
      };
      const actions: Record<string, () => void> = { KeyT: () => toggle(!isOpen) };
      if (isOpen) {
        Object.assign(actions, {
          Escape: () => toggle(false),
          ArrowUp: () => move(-1),
          ArrowDown: () => move(1),
          Enter: () => goTo(sections[selected].id),
          Space: () => goTo(sections[selected].id),
        });
      }

      const action = actions[event.code];
      if (!action) return;
      event.preventDefault();
      action();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, selected, sections, toggle, goTo, playSound]);

  // Close when clicking outside the panel.
  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) toggle(false);
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [isOpen, toggle]);

  const collapsedWidth = current ? Math.min(320, Math.max(240, current.title.length * 7 + 192)) : 240;
  const openHeight = Math.max(320, 200 + Math.min(sections.length, 6) * 48);

  return (
    <nav aria-label="Table of contents" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <AnimatePresence>
        {current && (
          <motion.div
            ref={panelRef}
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
          >
            <motion.div
              animate={{
                width: isOpen ? 380 : collapsedWidth,
                height: isOpen ? openHeight : 44,
                borderRadius: isOpen ? 16 : 20,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 35 }}
              className="relative max-w-[92vw] overflow-hidden border border-white/10 bg-black/80 shadow-2xl backdrop-blur-xl dark:bg-white/10"
            >
              {isOpen ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className="flex h-full flex-col p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Table of Contents</h3>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={goToTop}
                        className="flex items-center gap-1 rounded-full px-2 py-1 text-xs text-white/60 hover:bg-white/10 hover:text-white"
                        aria-label="Scroll to top"
                      >
                        <ArrowUp size={14} />
                        Top
                      </button>
                      <button
                        onClick={() => toggle(false)}
                        className="rounded-full p-1 text-white/60 hover:bg-white/10"
                        aria-label="Close table of contents"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  <p className="mb-3 text-xs leading-relaxed text-white/40">
                    Use ↑↓ arrows to navigate • Enter to select • Press{" "}
                    <kbd className={KEY_STYLE}>T</kbd> to toggle • Esc to close
                  </p>

                  <ul className="min-h-0 flex-1 space-y-1 overflow-y-auto">
                    {sections.map((section, index) => (
                      <li key={section.id}>
                        <button
                          onClick={() => goTo(section.id)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-white/80 hover:bg-white/10",
                            index === selected && "bg-white/10 text-white",
                            section.id === activeId && "bg-blue-500/20 text-blue-400"
                          )}
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                          <span className="min-w-0 flex-1 break-words leading-tight">{section.title}</span>
                          <ArrowRight size={12} className="shrink-0 opacity-60" />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 border-t border-white/10 pt-3 text-center text-xs text-white/50">
                    {sections.length} sections • Click or use keyboard to navigate
                  </p>
                </motion.div>
              ) : (
                <div className="flex h-full w-full items-center gap-2 px-2">
                  <button onClick={() => toggle(true)} className="flex min-w-0 flex-1 items-center gap-3">
                    <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-blue-500" />
                    <span className="min-w-0 flex-1 truncate text-left text-sm font-medium text-white">
                      {current.title}
                    </span>
                    <span className="shrink-0 text-xs text-white/40">Press</span>
                    <kbd className={KEY_STYLE}>T</kbd>
                    <ChevronDown size={16} className="shrink-0 text-white/60" />
                  </button>
                  <button
                    onClick={goToTop}
                    className="shrink-0 rounded-full p-2 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                    aria-label="Scroll to top"
                    title="Scroll to top"
                  >
                    <ArrowUp size={16} />
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
