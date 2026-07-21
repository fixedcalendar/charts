import { en, formatIFC, getIFCYear } from "@fixedcalendar/core";
import { clamp, escapeXML, mixColor, svgEnd, svgStart, text } from "./svg.ts";
import { resolveTheme } from "./theme.ts";
import type { HeatmapDatum, HeatmapOptions } from "./types.ts";

export function renderIFCHeatmapSVG(
  data: readonly HeatmapDatum[],
  options: HeatmapOptions,
): string {
  const width = options.width ?? 1200;
  const height = Math.round(width * 0.34);
  const locale = options.locale ?? en;
  const theme = resolveTheme(options.theme);
  const year = getIFCYear(options.year, locale);
  const values = data.filter((datum) => datum.date.year === options.year && datum.date.special === null);
  values.forEach((datum) => {
    if (!Number.isFinite(datum.value)) throw new RangeError("Heatmap values must be finite numbers");
  });
  const map = new Map(values.map((datum) => [formatIFC(datum.date), datum]));
  const observed = values.map((datum) => datum.value);
  const min = options.min ?? (observed.length ? Math.min(...observed) : 0);
  const max = options.max ?? (observed.length ? Math.max(...observed) : 1);
  if (!Number.isFinite(min) || !Number.isFinite(max) || max < min) throw new RangeError("Invalid heatmap range");
  const margin = width * 0.04;
  const header = height * 0.25;
  const gap = width * 0.009;
  const monthWidth = (width - margin * 2 - gap * 12) / 13;
  const cell = Math.min(monthWidth / 7, (height - header - margin) / 4);
  let svg = svgStart(
    width,
    height,
    options,
    theme,
    `IFC heatmap ${options.year}`,
    `Activity heatmap across thirteen equal months in ${options.year}.`,
  );
  svg += text(margin, margin * 0.85, options.title ?? `IFC heatmap · ${options.year}`, `font-size="${width * 0.024}" font-weight="750" fill="${theme.text}"`);
  year.months.forEach((month, monthIndex) => {
    const x = margin + monthIndex * (monthWidth + gap);
    const y = header;
    svg += `<g data-ifc-month="${month.month}">`;
    svg += text(x, y - cell * 0.45, locale.monthsShort[monthIndex], `font-size="${width * 0.008}" fill="${theme.muted}"`);
    month.days.forEach((date) => {
      const index = date.day! - 1;
      const datum = map.get(formatIFC(date));
      const ratio = datum ? (max === min ? 1 : clamp((datum.value - min) / (max - min), 0, 1)) : 0;
      const fill = datum ? mixColor(theme.heatLow, theme.heatHigh, ratio) : (options.emptyColor ?? theme.surface);
      const cellX = x + (index % 7) * cell;
      const cellY = y + Math.floor(index / 7) * cell;
      const label = datum?.label ?? `${month.name} ${date.day}: ${datum?.value ?? "no data"}`;
      svg += `<rect x="${cellX}" y="${cellY}" width="${cell * 0.82}" height="${cell * 0.82}" rx="${cell * 0.16}" fill="${fill}" stroke="${theme.line}" data-date="${formatIFC(date)}" data-value="${datum?.value ?? ""}"><title>${escapeXML(label)}</title></rect>`;
    });
    svg += "</g>";
  });
  svg += text(width - margin, height - margin * 0.35, `${min} — ${max}`, `text-anchor="end" font-size="${width * 0.008}" fill="${theme.muted}"`);
  return svg + svgEnd;
}
