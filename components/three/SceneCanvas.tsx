"use client";

import { Canvas, useThree, type CanvasProps } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";

/** One paint when the loop resumes after being paused. */
function ResumeRender({ visible }: { visible: boolean }) {
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    if (visible) invalidate();
  }, [visible, invalidate]);

  return null;
}

/**
 * Canvas wrapper that pauses the render loop while its section is off-screen.
 *
 * The canvas stays mounted (so scrolling back is instant), but `frameloop`
 * flips to "never" when the section leaves the viewport — so only the active
 * section burns GPU. Starts paused until IntersectionObserver confirms
 * visibility (avoids every scene rendering on first paint).
 */
export default function SceneCanvas({ children, ...props }: CanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const target = el.closest("section") ?? el;

    // Eager check — covers above-the-fold hero without waiting a frame.
    const rect = target.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.top < vh * 1.15 && rect.bottom > -vh * 0.15) {
      setVisible(true);
    }

    const io = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? false),
      // Tight margin: only the nearby section keeps rendering.
      { rootMargin: "8% 0px 8% 0px", threshold: 0 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, []);

  const isMobile =
    typeof window !== "undefined" && window.innerWidth < 768;
  const cappedDpr: [number, number] = isMobile ? [1, 1.25] : [1, 1.5];

  return (
    <div ref={wrapRef} style={{ width: "100%", height: "100%" }}>
      <Canvas
        {...props}
        dpr={cappedDpr}
        frameloop={visible ? "always" : "never"}
      >
        <ResumeRender visible={visible} />
        {children}
      </Canvas>
    </div>
  );
}
