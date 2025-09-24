import { expect } from "vitest";
import { RESERVED_WORDS } from "../src/index";

const INSTANCE_ALLOWED_WORDS = ["message", "cause", "code"];
const INSTANCE_RESERVED_WORDS = RESERVED_WORDS.filter(
  (word) => !INSTANCE_ALLOWED_WORDS.includes(word),
);
const RESERVED_WORD_RECORD_VALUE = "test_reserved_word";

export const dataReservedWordRecord: Record<string, string> =
  Object.fromEntries(
    RESERVED_WORDS.map((word) => [word, RESERVED_WORD_RECORD_VALUE]),
  );

export const instanceReservedWordRecord: Record<string, string> =
  Object.fromEntries(
    INSTANCE_RESERVED_WORDS.map((word) => [word, RESERVED_WORD_RECORD_VALUE]),
  );

export const filterReservedWordRecord = Object.fromEntries(
  RESERVED_WORDS.map((word) => [word, true as const]),
);

export function expectDataDoesNotHaveReservedProperties(obj: object): void {
  for (const word of RESERVED_WORDS) {
    expect(obj[word]).not.toBe(RESERVED_WORD_RECORD_VALUE);
  }
}

export function expectInstanceDoesNotHaveReservedProperties(obj: object): void {
  for (const word of INSTANCE_RESERVED_WORDS) {
    expect(obj[word]).not.toBe(RESERVED_WORD_RECORD_VALUE);
  }
}
