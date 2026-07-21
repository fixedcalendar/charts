import type { ChartTheme } from "./types.ts";

export const defaultTheme: ChartTheme = {
  background: "#f5f1e8",
  surface: "#fffdf7",
  text: "#143f32",
  muted: "#718078",
  line: "#d7d5cc",
  accent: "#f4a83a",
  accentText: "#102f26",
  heatLow: "#dce9e1",
  heatHigh: "#1f684f",
  fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

export function resolveTheme(theme: Partial<ChartTheme> = {}): ChartTheme {
  return { ...defaultTheme, ...theme };
}
