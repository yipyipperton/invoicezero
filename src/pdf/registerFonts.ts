import { Font } from "@react-pdf/renderer";

let registered = false;

function fontSrc(file: string): string {
  const isNode = typeof process !== "undefined" && Boolean(process.versions?.node);
  if (isNode) {
    return `${process.cwd()}/public/fonts/${file}`;
  }
  return `/fonts/${file}`;
}

export function registerPdfFonts(): void {
  if (registered) {
    return;
  }
  Font.register({
    family: "Inter",
    fonts: [
      { src: fontSrc("Inter-Regular.ttf"), fontWeight: 400 },
      { src: fontSrc("Inter-Italic.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: fontSrc("Inter-Medium.ttf"), fontWeight: 500 },
      { src: fontSrc("Inter-SemiBold.ttf"), fontWeight: 600 },
      { src: fontSrc("Inter-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Source Serif 4",
    fonts: [
      { src: fontSrc("SourceSerif4-Regular.ttf"), fontWeight: 400 },
      { src: fontSrc("SourceSerif4-Italic.ttf"), fontWeight: 400, fontStyle: "italic" },
      { src: fontSrc("SourceSerif4-Semibold.ttf"), fontWeight: 600 },
      { src: fontSrc("SourceSerif4-Bold.ttf"), fontWeight: 700 },
    ],
  });
  Font.register({
    family: "IBM Plex Mono",
    fonts: [
      { src: fontSrc("IBMPlexMono-Regular.ttf"), fontWeight: 400 },
      { src: fontSrc("IBMPlexMono-Medium.ttf"), fontWeight: 500 },
      { src: fontSrc("IBMPlexMono-SemiBold.ttf"), fontWeight: 600 },
    ],
  });
  Font.registerHyphenationCallback((word) => [word]);
  registered = true;
}
