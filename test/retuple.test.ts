import { describe, it, expect } from "vitest";

import { ResultLikeSymbol } from "retuple-symbols";

import { betterthrow, error } from "../src/index.js";

describe("Retuple", () => {
  it("should return ResultLikeErr when calling ResultLikeSymbol on an instance", () => {
    const Test = betterthrow().errors(error("test")).build();
    const instance = new Test.Test({ message: "test" });

    expect(instance[ResultLikeSymbol]()).toStrictEqual({
      ok: false,
      value: instance,
    });
  });
});
