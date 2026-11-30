"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/cn";
import type { TextStyle } from "@/lib/text-style";

/** Texto real de React: conserva signos, saltos de línea y mayúsculas sin insertar HTML. */
export function CustomHeadline({
  text,
  style,
  preview = false,
  replay = 0,
}: {
  text: string;
  style: TextStyle;
  preview?: boolean;
  replay?: number;
}) {
  const element = useRef<HTMLHeadingElement & HTMLParagraphElement>(null);
  const Tag = preview ? "p" : "h1";

  useEffect(() => {
    const target = element.current;
    if (!target) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let animation: Animation | undefined;
    const play = () => {
      animation?.cancel();
      if (reduced.matches || style.motion === "quieto") return;
      const start =
        style.motion === "revelado"
          ? { opacity: 0, transform: "translateY(var(--shift))" }
          : { opacity: 0, transform: "translateY(0)" };
      const css = getComputedStyle(target);
      animation = target.animate([start, { opacity: 1, transform: "translateY(0)" }], {
        duration: parseFloat(css.getPropertyValue("--dur-signature")),
        easing: css.getPropertyValue("--ease").trim(),
      });
    };
    play();
    reduced.addEventListener("change", play);
    return () => {
      animation?.cancel();
      reduced.removeEventListener("change", play);
    };
  }, [text, style.motion, replay]);

  return (
    <Tag
      ref={element}
      className={cn(
        "kp-custom-headline min-w-0 [overflow-wrap:anywhere] whitespace-pre-wrap",
        text.length > 120 ? "text-28 md:text-40" : "text-40 md:text-64",
      )}
      style={{ color: style.color, textAlign: style.alignment }}
      data-texto-propio
    >
      {text}
    </Tag>
  );
}
