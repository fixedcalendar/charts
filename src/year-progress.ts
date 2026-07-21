import { en, formatIFC, getIFCDayOfYear, isLeapYear } from "@fixedcalendar/core";
import { svgEnd, svgStart, text } from "./svg.ts";
import { resolveTheme } from "./theme.ts";
import type { IFCDate } from "@fixedcalendar/core";
import type { YearProgressOptions } from "./types.ts";

export function renderIFCYearProgressSVG(
  date: IFCDate,
  options: YearProgressOptions = {},
): string {
  const size = options.size ?? options.width ?? 420;
  const stroke = options.strokeWidth ?? size * 0.055;
  if (stroke <= 0 || stroke >= size / 2) throw new RangeError("Invalid progress stroke width");
  const locale = options.locale ?? en;
  const theme = resolveTheme(options.theme);
  const total = isLeapYear(date.year) ? 366 : 365;
  const ordinal = getIFCDayOfYear(date);
  const progress = ordinal / total;
  const radius = (size - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const center = size / 2;
  const percent = Math.round(progress * 1000) / 10;
  let svg = svgStart(
    size,
    size,
    options,
    theme,
    `IFC year progress ${date.year}`,
    `${percent}% of ${date.year} completed on ${formatIFC(date, { style: "long", locale })}.`,
  );
  svg += `<circle cx="${center}" cy="${center}" r="${radius}" fill="${theme.surface}" stroke="${theme.line}" stroke-width="${stroke}"/>`;
  svg += `<circle cx="${center}" cy="${center}" r="${radius}" fill="none" stroke="${theme.accent}" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference * (1 - progress)}" transform="rotate(-90 ${center} ${center})" data-progress="${progress}"/>`;
  svg += text(center, center - size * 0.015, `${percent}%`, `text-anchor="middle" font-size="${size * 0.14}" font-weight="800" fill="${theme.text}"`);
  svg += text(center, center + size * 0.09, options.label ?? formatIFC(date, { style: "long", locale }), `text-anchor="middle" font-size="${size * 0.033}" fill="${theme.muted}"`);
  return svg + svgEnd;
}
