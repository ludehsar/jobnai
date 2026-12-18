"use client";

import { useEffect, useRef } from "react";
import { logo, mascot, type Mood } from "@/lib/mascot";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fills its parent. Its eyes follow the cursor and the field in use, and it hops when `hops` changes. */
export function Mascot({ mood, hops = 0 }: { mood: Mood; hops?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const look = (x: number, y: number) => {
      const mascot = ref.current;
      if (!mascot || calm()) return;
      const box = mascot.getBoundingClientRect();
      const aim = (value: number, max: number) => Math.max(-max, Math.min(max, value));
      const right = aim((x - box.left - box.width / 2) / 45, 10);
      const down = aim((y - box.top - box.height * 0.4) / 32, 9);
      for (const pupils of mascot.querySelectorAll<SVGElement>(".m-pupils"))
        pupils.style.transform = `translate(${right}px, ${down}px)`;
    };
    const atCursor = (event: MouseEvent) => look(event.clientX, event.clientY);
    const atField = ({ target }: FocusEvent) => {
      if (!(target instanceof HTMLInputElement)) return;
      const box = target.getBoundingClientRect();
      look(box.left + box.width / 4, box.top + box.height / 2);
    };
    addEventListener("mousemove", atCursor);
    addEventListener("focusin", atField);
    return () => {
      removeEventListener("mousemove", atCursor);
      removeEventListener("focusin", atField);
    };
  }, []);

  useEffect(() => {
    if (!hops || calm()) return;
    ref.current?.querySelector(".m-body")?.animate(
      [
        { transform: "none" },
        { transform: "translateY(-22px) scaleY(1.04)", offset: 0.3 },
        { transform: "scaleY(.94)", offset: 0.62 },
        { transform: "none" },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }, [hops]);

  return (
    <div ref={ref} className="size-full" dangerouslySetInnerHTML={{ __html: mascot(mood) }} />
  );
}

export function Logo() {
  return (
    <div className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
      <span dangerouslySetInnerHTML={{ __html: logo }} />
      jobnai
    </div>
  );
}
