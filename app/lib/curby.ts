import { Client } from "@buff-beacon-project/curby-client";

export type CurbyRandomness = Awaited<ReturnType<Client["randomness"]>>;

/**
 * Creates a configured CURBy-RNG client instance.
 */
export function createCurbyClient(): Client {
  return Client.create();
}

/**
 * Converts a Uint8Array slice into an uppercase hexadecimal string (no prefix).
 */
export function bytesToHexString(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}
