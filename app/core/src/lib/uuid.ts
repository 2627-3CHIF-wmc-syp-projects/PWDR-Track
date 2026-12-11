import { uuid } from 'expo';

/**
 * Returns a UUID version 7 (RFC 9562): 48 bits of Unix milliseconds followed by 74 random bits.
 *
 * The random bits come from the native UUID v4 generator, which uses the platform's secure
 * random source, so no extra native module is needed. A v4 UUID has 122 random bits; its fixed
 * version nibble (hex position 12) is skipped and its variant nibble (position 16) already has
 * the `10xx` layout that v7 requires.
 */
export function uuidv7(timestampMs: number = Date.now()): string {
  const random = uuid.v4().replace(/-/g, '');
  const hex =
    Math.floor(timestampMs).toString(16).padStart(12, '0').slice(-12) +
    '7' +
    random.slice(13, 16) +
    random.slice(16, 32);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
