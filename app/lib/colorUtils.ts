import type { CurbyPulseData } from "./curby";

export interface CurbyHexPalette {
  grayscale: string;
  colors: string[];
  pulseCid: string | null;
}

function bytesToHexString(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

export function randomnessToHexPalette(
  source: CurbyPulseData | Uint8Array,
): CurbyHexPalette {
  const bytes =
    source instanceof Uint8Array ? source : new Uint8Array(source.bytes);
  const pulseCid = source instanceof Uint8Array ? null : source.pulseCid;

  if (bytes.length < 4) {
    throw new Error(
      "At least 4 random bytes are required (1 grayscale + 3 RGB).",
    );
  }

  const grayHex = bytesToHexString(bytes.slice(0, 1));
  const grayscale = `#${grayHex}${grayHex}${grayHex}`;

  const remainingBytes = bytes.slice(1);
  const colorCount = Math.floor(remainingBytes.length / 3);

  const colors: string[] = [];
  for (let i = 0; i < colorCount; i++) {
    const start = i * 3;
    colors.push(`#${bytesToHexString(remainingBytes.slice(start, start + 3))}`);
  }

  return { grayscale, colors, pulseCid };
}

export function getPaletteSignature(palette: CurbyHexPalette): string {
  return `${palette.grayscale}|${palette.colors.join(",")}`;
}

function getRelativeLuminance(hexColor: string): number {
  const clean = hexColor.replace(/^#/, "");
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastTextColor(
  backgroundHex: string,
): "#111111" | "#F5F5F5" {
  return getRelativeLuminance(backgroundHex) > 0.179 ? "#111111" : "#F5F5F5";
}
