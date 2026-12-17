"use client";

import { useEffect, useRef } from "react";
import { logo, mascot, type Mood } from "@/lib/mascot";

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fills its parent. Its eyes follow the cursor, and it hops when `hops` changes. */
export function Mascot({ mood, hops = 0 }: { mood: Mood; hops?: number }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const follow = (event: MouseEvent) => {
      const pupils = ref.current?.querySelector<SVGElement>(".m-pupils");
      if (!pupils || calm()) return;
      const aim = (value: number, max: number) => Math.max(-max, Math.min(max, value));
      const x = aim((event.clientX / innerWidth - 0.28) * 26, 10);
      const y = aim((event.clientY / innerHeight - 0.4) * 26, 9);
      pupils.style.transform = `translate(${x}px, ${y}px)`;
    };
    addEventListener("mousemove", follow);
    return () => removeEventListener("mousemove", follow);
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
