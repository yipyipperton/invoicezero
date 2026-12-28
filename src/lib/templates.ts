import type { FontId, TemplateId } from "../types/models";

export const TEMPLATE_META: Record<
  TemplateId,
  { name: string; summary: string }
> = {
  minimal: {
    name: "Minimal",
    summary: "Black-and-white Swiss layout with quiet rules.",
  },
  executive: {
    name: "Executive",
    summary: "Corporate header and a structured summary block.",
  },
  modern: {
    name: "Modern",
    summary: "Accent bar, contemporary type, two-column metadata.",
  },
  studio: {
    name: "Studio",
    summary: "Asymmetrical editorial header for creative work.",
  },
  classic: {
    name: "Classic",
    summary: "Traditional ruled invoice with formal proportions.",
  },
  bold: {
    name: "Bold",
    summary: "Oversized title and high-contrast typography.",
  },
};

export function previewFontFamily(fontId: FontId): string {
  if (fontId === "serif") {
    return '"Source Serif 4", ui-serif, Georgia, serif';
  }
  if (fontId === "mono") {
    return '"IBM Plex Mono", ui-monospace, monospace';
  }
  return '"Inter", ui-sans-serif, system-ui, sans-serif';
}

export function pdfFontFamily(fontId: FontId): string {
  if (fontId === "serif") {
    return "Source Serif 4";
  }
  if (fontId === "mono") {
    return "IBM Plex Mono";
  }
  return "Inter";
}
