"use client";
import { useEffect, useState } from "react";
/** Platform helpers for keycaps and shortcuts. */
export function isApple(): boolean {
  if (typeof navigator === "undefined") return true;
  const p =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    "";
  return /mac|iphone|ipad|ipod/i.test(p) || /Mac OS X/.test(navigator.userAgent);
}

/** True on a Mac, not an iPhone or iPad. The inline head script sets data-mac. */
export function isMacDesktop(): boolean {
  return typeof document !== "undefined" && document.documentElement.hasAttribute("data-mac");
}

/** "⌘" on Apple platforms, "Ctrl" elsewhere. */
export function modLabel(): string {
  return isApple() ? "⌘" : "Ctrl";
}

export function isTypingTarget(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  if (t.isContentEditable) return true;
  const tag = t.tagName;
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag === "INPUT") {
    const type = (t as HTMLInputElement).type;
    return !["checkbox", "radio", "button", "range", "submit", "file", "color"].includes(type);
  }
  return false;
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true
  );
}

/** "⌘" on Apple platforms, "Ctrl" elsewhere, resolved after mount (SSR renders ⌘). */
export function useModKey(): string {
  const [mod, setMod] = useState("⌘");
  useEffect(() => setMod(modLabel()), []);
  return mod;
}
