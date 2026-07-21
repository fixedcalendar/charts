import { en, formatIFC, getIFCYear } from "@fixedcalendar/core";
import { escapeXML, svgEnd, svgStart, text } from "./svg.ts";
import { resolveTheme } from "./theme.ts";
import type { YearCalendarOptions } from "./types.ts";

export function renderIFCYearCalendarSVG(
  year: number,
  options: YearCalendarOptions = {},
): string {
  const width = options.width ?? 1200;
  const height = Math.round(width * 0.73);
  const locale = options.locale ?? en;
  const theme = resolveTheme(options.theme);
  const calendar = getIFCYear(year, locale);
  const margin = width * 0.04;
  const header = height * 0.105;
  const gap = width * 0.012;
  const columns = 4;
  const cardWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  const cardHeight = (height - header - margin - gap * 3) / 4;
  const highlights = new Set((options.highlightedDates ?? []).map((date) => formatIFC(date)));
  let svg = svgStart(
    width,
    height,
    options,
    theme,
    `International Fixed Calendar ${year}`,
    `Thirteen months of twenty-eight days for ${year}, including intercalary days.`,
  );
  svg += text(margin, margin * 0.9, year, `font-size="${width * 0.033}" font-weight="750" fill="${theme.text}"`);
  svg += text(width - margin, margin * 0.82, calendar.leap ? "LEAP YEAR" : "COMMON YEAR", `text-anchor="end" font-size="${width * 0.011}" letter-spacing="2" fill="${theme.muted}"`);
  for (const month of calendar.months) {
    const index = month.month - 1;
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = margin + column * (cardWidth + gap);
    const y = header + row * (cardHeight + gap);
    svg += `<g data-ifc-month="${month.month}"><rect x="${x}" y="${y}" width="${cardWidth}" height="${cardHeight}" rx="${width * 0.009}" fill="${month.month === 7 ? theme.accent : theme.surface}" stroke="${theme.line}"/>`;
    svg += text(x + cardWidth * 0.06, y + cardHeight * 0.18, month.name, `font-size="${width * 0.014}" font-weight="700" fill="${theme.text}"`);
    const cellWidth = cardWidth * 0.125;
    const cellHeight = cardHeight * 0.145;
    const gridX = x + cardWidth * 0.06;
    const gridY = y + cardHeight * 0.28;
    locale.weekdaysShort.forEach((weekday, weekdayIndex) => {
      svg += text(gridX + weekdayIndex * cellWidth + cellWidth / 2, gridY, weekday, `text-anchor="middle" font-size="${width * 0.0075}" fill="${theme.muted}"`);
    });
    for (const day of month.days) {
      const dayIndex = day.day! - 1;
      const dayX = gridX + (dayIndex % 7) * cellWidth;
      const dayY = gridY + cellHeight * (Math.floor(dayIndex / 7) + 1);
      const highlighted = highlights.has(formatIFC(day));
      if (highlighted) {
        svg += `<circle cx="${dayX + cellWidth / 2}" cy="${dayY - width * 0.003}" r="${width * 0.009}" fill="${theme.heatHigh}"/>`;
      }
      svg += text(dayX + cellWidth / 2, dayY, day.day, `text-anchor="middle" font-size="${width * 0.0085}" fill="${highlighted ? theme.surface : theme.text}"`);
    }
    svg += "</g>";
  }
  const intercalaryX = margin + cardWidth + gap;
  const intercalaryY = header + 3 * (cardHeight + gap);
  svg += `<g data-ifc-intercalary="true"><rect x="${intercalaryX}" y="${intercalaryY}" width="${cardWidth}" height="${cardHeight}" rx="${width * 0.009}" fill="${theme.surface}" stroke="${theme.line}" stroke-dasharray="5 5"/>`;
  svg += text(intercalaryX + cardWidth * 0.06, intercalaryY + cardHeight * 0.22, locale.specialDays.outsideWeek, `font-size="${width * 0.012}" font-weight="700" fill="${theme.text}"`);
  calendar.intercalaryDays.forEach((day, index) => {
    const label = day.special === "leap-day" ? locale.specialDays.leapDay.long : locale.specialDays.yearDay.long;
    svg += text(intercalaryX + cardWidth * 0.06, intercalaryY + cardHeight * (0.48 + index * 0.22), label, `font-size="${width * 0.01}" fill="${theme.muted}" data-special="${escapeXML(day.special)}"`);
  });
  svg += "</g>";
  return svg + svgEnd;
}
