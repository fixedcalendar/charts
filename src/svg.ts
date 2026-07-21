import type { BaseChartOptions, ChartTheme } from "./types.ts";

export const escapeXML = (value: unknown): string =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

export function svgStart(
  width: number,
  height: number,
  options: BaseChartOptions,
  theme: ChartTheme,
  fallbackTitle: string,
  fallbackDescription: string,
): string {
  const title = options.title ?? fallbackTitle;
  const description = options.description ?? fallbackDescription;
  const className = options.className ? ` class="${escapeXML(options.className)}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="chart-title chart-description"${className} style="font-family:${escapeXML(theme.fontFamily)}"><title id="chart-title">${escapeXML(title)}</title><desc id="chart-description">${escapeXML(description)}</desc><rect width="${width}" height="${height}" fill="${escapeXML(theme.background)}"/>`;
}

export const svgEnd = "</svg>";

export const text = (
  x: number,
  y: number,
  value: unknown,
  attributes = "",
): string => `<text x="${x}" y="${y}" ${attributes}>${escapeXML(value)}</text>`;

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

export function mixColor(from: string, to: string, amount: number): string {
  const start = parseHex(from);
  const end = parseHex(to);
  const ratio = clamp(amount, 0, 1);
  return `#${[0, 1, 2]
    .map((index) => Math.round(start[index] + (end[index] - start[index]) * ratio).toString(16).padStart(2, "0"))
    .join("")}`;
}

function parseHex(value: string): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(value);
  if (!match) throw new RangeError(`Expected a six-digit hex color, received ${value}`);
  return [0, 2, 4].map((offset) => Number.parseInt(match[1].slice(offset, offset + 2), 16)) as [number, number, number];
}
