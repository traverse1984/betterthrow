import { describe, it, expect } from "vitest";

import { betterthrow, group, error } from "../src/index.js";

describe("build", () => {
  it("should throw when two error codes are the same", () => {
    expect(() =>
      betterthrow().errors(error("test"), error("test")).build(),
    ).toThrow(/duplicate/i);
  });

  it("should throw when two error codes compute to be the same", () => {
    expect(() =>
      betterthrow()
        .errors(
          error("my_test_error"),
          group("my").errors(group("test").errors(error("error"))),
        )
        .build(),
    ).toThrow(/duplicate error/i);
  });

  it("should throw when two class names compute to be the same", () => {
    expect(() =>
      betterthrow().errors(error("MyTestError"), error("Mytesterror")).build(),
    ).toThrow(/duplicate class/i);

    expect(() =>
      betterthrow()
        .errors(
          error("my_test_error"),
          group("my").errors(
            // Underscore removed when converted to PascalCase
            group("test_").errors(error("error")),
          ),
        )
        .build(),
    ).toThrow(/duplicate class/i);
  });
});
