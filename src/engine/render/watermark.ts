/**
 * The "shotcandy.app" mark: a small frosted pill in the bottom-right corner of
 * the canvas, outside nothing in particular, so it reads on any background and
 * never covers the card's own corner on a normal layout. On by default in the
 * app, one click off in the Export panel.
 */
import type { Ctx2D } from "./env";
import type { Size } from "../math/geometry";
import { UI_FONT_ID, fontStack } from "./fonts";
import { measureText } from "./measure";

export const WATERMARK_TEXT = "shotcandy.app";

/** Type size in canvas px (scale 1): ~2.4% of the short side, kept readable and modest. */
export function watermarkFontSize(canvas: Size): number {
  return Math.min(40, Math.max(12, Math.min(canvas.width, canvas.height) * 0.024));
}

/** Draw the mark on a canvas of W x H device px rendered at `scale` from `canvas` (cpx). */
export function drawWatermark(ctx: Ctx2D, canvas: Size, W: number, H: number, scale: number): void {
  const px = watermarkFontSize(canvas) * scale;
  const font = `600 ${px}px ${fontStack(UI_FONT_ID)}`;
  const textW = measureText(font, WATERMARK_TEXT);
  const dot = px * 0.62;
  const gap = px * 0.42;
  const padX = px * 0.72;
  const h = px * 1.9;
  const w = padX + dot + gap + textW + padX;
  const margin = px * 1.05;
  const x = W - margin - w;
  const y = H - margin - h;
  if (x < 0 || y < 0) return;
  const r = h / 2;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (3 * Math.PI) / 2);
  ctx.closePath();
  ctx.shadowColor = "rgba(40, 12, 24, 0.16)";
  ctx.shadowBlur = px * 0.6;
  ctx.shadowOffsetY = px * 0.12;
  ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.lineWidth = Math.max(1, px * 0.05);
  ctx.strokeStyle = "rgba(40, 12, 24, 0.08)";
  ctx.stroke();

  // Candy dot, then the address.
  const cx = x + padX + dot / 2;
  const cy = y + h / 2;
  ctx.beginPath();
  ctx.arc(cx, cy, dot / 2, 0, Math.PI * 2);
  ctx.fillStyle = "#ff4f7b";
  ctx.fill();
  ctx.font = font;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#3a1d2b";
  ctx.fillText(WATERMARK_TEXT, x + padX + dot + gap, cy + px * 0.04);
  ctx.restore();
}
