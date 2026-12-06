import { Client } from "@buff-beacon-project/curby-client";

export type CurbyRandomness = Awaited<ReturnType<Client["randomness"]>>;

export interface CurbyHexPalette {
  grayscale: string;
  colors: string[];
}

function bytesToHex(rgbBytes: Uint8Array): string {
  const hex = Array.from(rgbBytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return `#${hex.toUpperCase()}`;
}

export function randomnessToHexPalette(
  randomness: NonNullable<CurbyRandomness>,
  colorCount = 6,
): CurbyHexPalette {
  const bytes = randomness.bytes();

  if (bytes.length < 4) {
    throw new Error(
      "At least 4 random bytes are required (1 grayscale + 3 RGB).",
    );
  }

  const grayHex = bytes[0].toString(16).padStart(2, "0").toUpperCase();
  const grayscale = `#${grayHex}${grayHex}${grayHex}`;

  const remainingBytes = bytes.slice(1);
  const maxColors = Math.floor(remainingBytes.length / 3);

  if (colorCount < 1 || colorCount > maxColors) {
    throw new Error(
      `colorCount must be between 1 and ${maxColors} for this pulse.`,
    );
  }

  const colors: string[] = [];
  for (let i = 0; i < colorCount; i++) {
    const start = i * 3;
    colors.push(bytesToHex(remainingBytes.slice(start, start + 3)));
  }

  return { grayscale, colors };
}

/**
 * Generates a deterministic string signature from a palette to detect duplicate pulses.
 */
export function getPaletteSignature(palette: CurbyHexPalette): string {
  return `${palette.grayscale}|${palette.colors.join(",")}`;
}
