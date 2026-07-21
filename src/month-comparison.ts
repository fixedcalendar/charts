import { en } from "@fixedcalendar/core";
import { escapeXML, svgEnd, svgStart, text } from "./svg.ts";
import { resolveTheme } from "./theme.ts";
import type { MonthComparisonOptions, MonthValue } from "./types.ts";

export function renderIFCMonthComparisonSVG(
  data: readonly MonthValue[],
  options: MonthComparisonOptions = {},
): string {
  const width = options.width ?? 1200;
  const height = Math.round(width * 0.5);
  const locale = options.locale ?? en;
  const theme = resolveTheme(options.theme);
  const formatter = options.valueFormatter ?? ((value: number) => String(value));
  const values = new Map<number, MonthValue>();
  for (const datum of data) {
    if (!Number.isInteger(datum.month) || datum.month < 1 || datum.month > 13) throw new RangeError("Month must be between 1 and 13");
    if (!Number.isFinite(datum.value) || datum.value < 0) throw new RangeError("Month values must be finite non-negative numbers");
    if (values.has(datum.month)) throw new RangeError(`Duplicate month ${datum.month}`);
    values.set(datum.month, datum);
  }
  const max = Math.max(0, ...data.map((datum) => datum.value));
  const margin = width * 0.065;
  const header = height * 0.18;
  const chartHeight = height - header - margin * 1.35;
  const gap = width * 0.009;
  const barWidth = (width - margin * 2 - gap * 12) / 13;
  let svg = svgStart(
    width,
    height,
    options,
    theme,
    options.year ? `IFC month comparison ${options.year}` : "IFC month comparison",
    "Thirteen equal-width bars compare values across International Fixed Calendar months.",
  );
  svg += text(margin, margin * 0.8, options.title ?? "Equal months. Fair comparison.", `font-size="${width * 0.025}" font-weight="750" fill="${theme.text}"`);
  locale.months.forEach((month, index) => {
    const datum = values.get(index + 1);
    const value = datum?.value ?? 0;
    const ratio = max === 0 ? 0 : Math.max(0, value) / max;
    const barHeight = ratio * chartHeight;
    const x = margin + index * (barWidth + gap);
    const y = header + chartHeight - barHeight;
    const fill = index === 6 ? theme.accent : theme.heatHigh;
    svg += `<g data-ifc-month="${index + 1}"><rect x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="${barWidth * 0.16}" fill="${fill}"><title>${escapeXML(datum?.label ?? `${month}: ${formatter(value)}`)}</title></rect>`;
    svg += text(x + barWidth / 2, header + chartHeight + width * 0.022, locale.monthsShort[index], `text-anchor="middle" font-size="${width * 0.008}" fill="${theme.muted}"`);
    svg += text(x + barWidth / 2, Math.max(y - width * 0.008, header * 0.9), formatter(value), `text-anchor="middle" font-size="${width * 0.0075}" fill="${theme.text}"`);
    svg += "</g>";
  });
  return svg + svgEnd;
}
