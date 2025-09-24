import { describe, it, expect } from "vitest";

import {
  instanceReservedWordRecord,
  filterReservedWordRecord,
  expectInstanceDoesNotHaveReservedProperties,
} from "./util.js";

import { betterthrow, group, error } from "../src/index.js";

describe("context", () => {
  it("should include the context", () => {
    const Test = betterthrow()
      .context<{ test: string }>()
      .errors(error("test"))
      .messages("_")
      .build();

    expect(new Test.Test({ test: "test" }).test).toBe("test");
  });

  it("should omit reserved word properties from context", () => {
    const Test = betterthrow()
      .context<typeof instanceReservedWordRecord>()
      .errors(error("test"))
      .messages("_")
      .build();

    expectInstanceDoesNotHaveReservedProperties(
      new Test.Test(instanceReservedWordRecord),
    );
  });

  it("should include additional properties that have not been defined when no filter is set", () => {
    const Test = betterthrow()
      .context<{ test: string }>()
      .errors(error("test"))
      .messages("_")
      .build();

    expect(
      (new Test.Test({ test: "test", additional: "additional" } as any) as any)
        .additional,
    ).toBe("additional");
  });

  it("should include only specified properties when a filter is set", () => {
    const Test = betterthrow()
      .context<{ test: string }>()
      .errors(error("test"))
      .filter({ test: true })
      .build();

    expect(
      new Test.Test({
        message: "_",
        test: "test",
        additional: "additional",
      } as any),
    ).not.toHaveProperty("additional");
  });

  it("should omit reserved word properties even when the filter defines them", () => {
    const Test = betterthrow()
      .context<typeof filterReservedWordRecord>()
      .errors(error("test"))
      .messages("_")
      .filter(filterReservedWordRecord)
      .build();

    expectInstanceDoesNotHaveReservedProperties(
      new Test.Test(instanceReservedWordRecord as any),
    );
  });

  it("should overwrite static data properties with the same name", () => {
    const Test = betterthrow()
      .context<{ class: string; group: string; error: string }>()
      .data({ class: "class" })
      .errors(
        group()
          .data({ group: "group" })
          .errors(error("test").data({ error: "error" })),
      )
      .messages("_")
      .build();

    const instance = new Test.Test({
      class: "context",
      group: "context",
      error: "context",
    });

    expect(instance.class).toBe("context");
    expect(instance.group).toBe("context");
    expect(instance.error).toBe("context");
  });

  it("should not overwrite static data properties with the same name, when the context value is undefined", () => {
    const Test = betterthrow()
      .context<{ class: string; group: string; error: string }>()
      .data({ class: "class" })
      .errors(
        group()
          .data({ group: "group" })
          .errors(error("test").data({ error: "error" })),
      )
      .messages("_")
      .build();

    const instance = new Test.Test({
      class: undefined,
      group: undefined,
      error: undefined,
    } as any);

    expect(instance.class).toBe("class");
    expect(instance.group).toBe("group");
    expect(instance.error).toBe("error");
  });

  it("should overwrite dynamic data properties with the same name", () => {
    const Test = betterthrow()
      .context<{ class: string; group: string; error: string }>()
      .data(() => ({ class: "class" }))
      .errors(
        group()
          .data(() => ({ group: "group" }))
          .errors(error("test").data(() => ({ error: "error" }))),
      )
      .messages("_")
      .build();

    const instance = new Test.Test({
      class: "context",
      group: "context",
      error: "context",
    });

    expect(instance.class).toBe("context");
    expect(instance.group).toBe("context");
    expect(instance.error).toBe("context");
  });

  it("should not overwrite dynamic data properties with the same name, when the context value is undefined", () => {
    const Test = betterthrow()
      .context<{ class: string; group: string; error: string }>()
      .data(() => ({ class: "class" }))
      .errors(
        group()
          .data(() => ({ group: "group" }))
          .errors(error("test").data(() => ({ error: "error" }))),
      )
      .messages("_")
      .build();

    const instance = new Test.Test({
      class: undefined,
      group: undefined,
      error: undefined,
    } as any);

    expect(instance.class).toBe("class");
    expect(instance.group).toBe("group");
    expect(instance.error).toBe("error");
  });
});
