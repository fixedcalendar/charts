import type { IFCDate, IFCLocale } from "@fixedcalendar/core";

export type ChartTheme = {
  background: string;
  surface: string;
  text: string;
  muted: string;
  line: string;
  accent: string;
  accentText: string;
  heatLow: string;
  heatHigh: string;
  fontFamily: string;
};

export type BaseChartOptions = {
  width?: number;
  title?: string;
  description?: string;
  locale?: IFCLocale;
  theme?: Partial<ChartTheme>;
  className?: string;
};

export type YearCalendarOptions = BaseChartOptions & {
  highlightedDates?: readonly IFCDate[];
};

export type HeatmapDatum = {
  date: IFCDate;
  value: number;
  label?: string;
};

export type HeatmapOptions = BaseChartOptions & {
  year: number;
  min?: number;
  max?: number;
  emptyColor?: string;
};

export type MonthValue = {
  month: number;
  value: number;
  label?: string;
};

export type MonthComparisonOptions = BaseChartOptions & {
  year?: number;
  valueFormatter?: (value: number) => string;
};

export type YearProgressOptions = BaseChartOptions & {
  size?: number;
  strokeWidth?: number;
  label?: string;
};
