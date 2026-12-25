"use client";

import { useEffect, useRef } from "react";
import { FluidSim } from "./fluidSim";
import "./FluidText.css";

const ACTIVE_MS = 2200; // keep simulating after the last pointer move so the flow settles
const MAX_DPR = 1.5;
/** Resolve a CSS variable to 0..1 rgb via the canvas colour parser. */
function cssColor(ctx, name) {
  ctx.fillStyle = "#ffffff";
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#ffffff";
  const hex = ctx.fillStyle;
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

/**
 * Full-width text revealed by a pointer-driven fluid colour field.
 * The sim only runs while the element is on screen and the pointer has recently moved.
 */
export default function FluidText({ text, className = "" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const mask = document.createElement("canvas");
    const ctx = mask.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let sim = null;
    try {
      sim = new FluidSim(canvas);
    } catch {
      sim = null; // fallback: plain DOM label stays visible
    }

    let lastWidth = 0;
    let disposed = false;
    const layout = () => {
      // `fonts.ready` can resolve after cleanup, when the sim's textures are already deleted.
      if (disposed) return;
      const width = wrap.clientWidth;
      if (!width || width === lastWidth) return;
      lastWidth = width;

      // Fit the text to the container width using its tight glyph bounds.
      const style = getComputedStyle(wrap);
      const font = (size) => `${style.fontWeight} ${size}px ${style.fontFamily}`;
      ctx.font = font(100);
      const m = ctx.measureText(text);
      const k = width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const height = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) * k;
      wrap.style.height = `${height}px`;
      wrap.style.setProperty("--ft-size", `${100 * k}px`);
      if (!sim) return;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      mask.width = Math.max(1, Math.round(width * dpr));
      mask.height = Math.max(1, Math.round(height * dpr));
      ctx.font = font(100 * k * dpr);
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#fff";
      ctx.fillText(text, m.actualBoundingBoxLeft * k * dpr, m.actualBoundingBoxAscent * k * dpr);

      sim.resize(mask.width, mask.height);
      sim.setMask(mask);
      sim.setColors({
        a: cssColor(ctx, "--primary"),
        b: cssColor(ctx, "--bg-elevated"),
        base: [0.36, 0.35, 0.34],
        baseTop: [0.11, 0.11, 0.115],
      });
      sim.render();
      wrap.classList.add("ready");
    };

    layout();
    const resizeObserver = new ResizeObserver(layout);
    resizeObserver.observe(wrap);
    document.fonts?.ready.then(() => {
      lastWidth = 0;
      layout();
    });

    if (!sim || reduceMotion) {
      return () => {
        disposed = true;
        resizeObserver.disconnect();
        sim?.dispose();
      };
    }

    let raf = 0;
    let last = 0;
    let activeUntil = 0;
    let visible = false;

    const tick = (t) => {
      raf = 0;
      if (!visible) return;
      const dt = Math.min((t - last) / 16.667, 3);
      last = t;
      sim.step(dt);
      sim.render();
      if (t < activeUntil) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      activeUntil = performance.now() + ACTIVE_MS;
      if (raf || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      const r = wrap.getBoundingClientRect();
      sim.pointer((e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height);
      wake();
    };
    const onLeave = () => sim.release();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        sim.render(); // the drawing buffer can be dropped while the page is hidden
        if (performance.now() < activeUntil) wake();
      } else if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    });
    io.observe(wrap);

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerleave", onLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      resizeObserver.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      sim.dispose();
    };
  }, [text]);

  return (
    <div ref={wrapRef} className={`fluid-text ${className}`.trim()}>
      <span className="label">{text}</span>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
