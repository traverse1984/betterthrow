import { vi, describe, it, expect } from "vitest";

import {
  dataReservedWordRecord,
  expectDataDoesNotHaveReservedProperties,
} from "./util.js";

import { betterthrow, group, error } from "../src/index.js";

describe("data", () => {
  describe("Class Data", () => {
    it("invokes the data function", () => {
      const fnData = vi.fn(() => ({}));
      const Test = betterthrow().data(fnData).errors(error("test")).build();

      new Test.Test({ message: "_" });

      expect(fnData).toHaveBeenCalledExactlyOnceWith();
    });

    it("should add static data to groups and errors", () => {
      const Test = betterthrow()
        .data({ data: "test" })
        .errors(error("test"), group("group").errors(error("test")))
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("test");
      expect(new Test.GroupTest().data).toBe("test");
    });

    it("should omit reserved properties from static data", () => {
      const Test = betterthrow()
        .data(dataReservedWordRecord)
        .errors(error("test"))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });

    it("should add dynamic data to groups and errors", () => {
      const Test = betterthrow()
        .data(() => ({ data: "test" }))
        .errors(error("test"), group("group").errors(error("test")))
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("test");
      expect(new Test.GroupTest().data).toBe("test");
    });

    it("should omit reserved properties from dynamic data", () => {
      const Test = betterthrow()
        .data(dataReservedWordRecord)
        .errors(error("test"))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });
  });

  describe("Group Data", () => {
    it("should invoke the data function", () => {
      const fnData = vi.fn(() => ({}));
      const Test = betterthrow()
        .errors(group().data(fnData).errors(error("test")))
        .messages("_")
        .build();

      new Test.Test();

      expect(fnData).toHaveBeenCalledExactlyOnceWith();
    });

    it("should should add static group data to groups and errors within the group", () => {
      const Test = betterthrow()
        .errors(
          group("group")
            .data({ data: "test" })
            .errors(error("test"), group("subgroup").errors(error("test"))),
          error("outer_error_test"),
          group("outer_group").errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.GroupTest().data).toBe("test");
      expect(new Test.GroupSubgroupTest().data).toBe("test");
      expect(new Test.OuterErrorTest()).not.toHaveProperty("data");
      expect(new Test.OuterGroupTest()).not.toHaveProperty("data");
    });

    it("should omit reserved properties from static data", () => {
      const Test = betterthrow()
        .errors(group().data(dataReservedWordRecord).errors(error("test")))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });

    it("should should add dynamic group data to groups and errors within the group", () => {
      const Test = betterthrow()
        .errors(
          group("group")
            .data(() => ({ data: "test" }))
            .errors(error("test"), group("subgroup").errors(error("test"))),
          error("outer_error_test"),
          group("outer_group").errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.GroupTest().data).toBe("test");
      expect(new Test.GroupSubgroupTest().data).toBe("test");
      expect(new Test.OuterErrorTest()).not.toHaveProperty("data");
      expect(new Test.OuterGroupTest()).not.toHaveProperty("data");
    });

    it("should omit reserved properties from dynamic data", () => {
      const Test = betterthrow()
        .errors(group().data(dataReservedWordRecord).errors(error("test")))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });

    it("should extend static class data", () => {
      const Test = betterthrow()
        .data({ class: "test" })
        .errors(
          group().data({ group: "group" }).errors(error("test")),
          group("dynamic")
            .data(() => ({ group: "group_dynamic" }))
            .errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.Test().class).toBe("test");
      expect(new Test.Test().group).toBe("group");
      expect(new Test.DynamicTest().class).toBe("test");
      expect(new Test.DynamicTest().group).toBe("group_dynamic");
    });

    it("should extend dynamic class data", () => {
      const Test = betterthrow()
        .data(() => ({ class: "test" }))
        .errors(
          group().data({ group: "group" }).errors(error("test")),
          group("dynamic")
            .data(() => ({ group: "group_dynamic" }))
            .errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.Test().class).toBe("test");
      expect(new Test.Test().group).toBe("group");
      expect(new Test.DynamicTest().class).toBe("test");
      expect(new Test.DynamicTest().group).toBe("group_dynamic");
    });

    it("should overwrite static class data properties with the same name", () => {
      const Test = betterthrow()
        .data({ data: "test" })
        .errors(
          group().data({ data: "group" }).errors(error("test")),
          group("dynamic")
            .data(() => ({ data: "group_dynamic" }))
            .errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("group");
      expect(new Test.DynamicTest().data).toBe("group_dynamic");
    });

    it("should overwrite dynamic class data properties with the same name", () => {
      const Test = betterthrow()
        .data(() => ({ data: "test" }))
        .errors(
          group().data({ data: "group" }).errors(error("test")),
          group("dynamic")
            .data(() => ({ data: "group_dynamic" }))
            .errors(error("test")),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("group");
      expect(new Test.DynamicTest().data).toBe("group_dynamic");
    });

    it("should extend static parent group data", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data({ data: "test" })
            .errors(
              group("static").data({ group: "static" }).errors(error("test")),
              group("dynamic")
                .data(() => ({ group: "dynamic" }))
                .errors(error("test")),
            ),
        )
        .messages("_")
        .build();

      expect(new Test.StaticTest().data).toBe("test");
      expect(new Test.StaticTest().group).toBe("static");
      expect(new Test.DynamicTest().data).toBe("test");
      expect(new Test.DynamicTest().group).toBe("dynamic");
    });

    it("should extend dynamic parent group data", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data(() => ({ data: "test" }))
            .errors(
              group("static").data({ group: "static" }).errors(error("test")),
              group("dynamic")
                .data(() => ({ group: "dynamic" }))
                .errors(error("test")),
            ),
        )
        .messages("_")
        .build();

      expect(new Test.StaticTest().data).toBe("test");
      expect(new Test.StaticTest().group).toBe("static");
      expect(new Test.DynamicTest().data).toBe("test");
      expect(new Test.DynamicTest().group).toBe("dynamic");
    });

    it("should overwrite static parent group data properties with the same name", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data({ group: "group" })
            .errors(
              group("static").data({ group: "static" }).errors(error("test")),
              group("dynamic")
                .data(() => ({ group: "dynamic" }))
                .errors(error("test")),
            ),
        )
        .messages("_")
        .build();

      expect(new Test.StaticTest().group).toBe("static");
      expect(new Test.DynamicTest().group).toBe("dynamic");
    });

    it("should overwrite dynamic parent group data properties with the same name", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data(() => ({ group: "group" }))
            .errors(
              group("static").data({ group: "static" }).errors(error("test")),
              group("dynamic")
                .data(() => ({ group: "dynamic" }))
                .errors(error("test")),
            ),
        )
        .messages("_")
        .build();

      expect(new Test.StaticTest().group).toBe("static");
      expect(new Test.DynamicTest().group).toBe("dynamic");
    });
  });

  describe("Error Data", () => {
    it("should invoke the data function", () => {
      const fnData = vi.fn(() => ({}));
      const Test = betterthrow()
        .errors(error("test").data(fnData))
        .messages("_")
        .build();

      new Test.Test();

      expect(fnData).toHaveBeenCalledExactlyOnceWith();
    });

    it("should should add static error data to the error", () => {
      const Test = betterthrow()
        .errors(
          error("test").data({ data: "test" }),
          group("group").errors(error("test").data({ data: "group_test" })),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("test");
      expect(new Test.GroupTest().data).toBe("group_test");
    });

    it("should omit reserved properties from static data", () => {
      const Test = betterthrow()
        .errors(error("test").data(dataReservedWordRecord))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });

    it("should should add dynamic error data to the error", () => {
      const Test = betterthrow()
        .errors(
          error("test").data(() => ({ data: "test" })),
          group("group").errors(
            error("test").data(() => ({ data: "group_test" })),
          ),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("test");
      expect(new Test.GroupTest().data).toBe("group_test");
    });

    it("should omit reserved properties from dynamic data", () => {
      const Test = betterthrow()
        .errors(error("test").data(() => dataReservedWordRecord))
        .messages("_")
        .build();

      expectDataDoesNotHaveReservedProperties(new Test.Test());
    });

    it("should extend static class data", () => {
      const Test = betterthrow()
        .data({ class: "test" })
        .errors(
          error("test").data({ error: "error" }),
          group("dynamic").errors(
            error("test").data(() => ({ error: "error_dynamic" })),
          ),
        )
        .messages("_")
        .build();

      expect(new Test.Test().class).toBe("test");
      expect(new Test.Test().error).toBe("error");
      expect(new Test.DynamicTest().class).toBe("test");
      expect(new Test.DynamicTest().error).toBe("error_dynamic");
    });

    it("should extend dynamic class data", () => {
      const Test = betterthrow()
        .data(() => ({ class: "test" }))
        .errors(
          error("test").data({ error: "error" }),
          group("dynamic").errors(
            error("test").data(() => ({ error: "error_dynamic" })),
          ),
        )
        .messages("_")
        .build();

      expect(new Test.Test().class).toBe("test");
      expect(new Test.Test().error).toBe("error");
      expect(new Test.DynamicTest().class).toBe("test");
      expect(new Test.DynamicTest().error).toBe("error_dynamic");
    });

    it("should overwrite static class data properties with the same name", () => {
      const Test = betterthrow()
        .data({ data: "test" })
        .errors(
          error("test").data({ data: "error" }),
          group("dynamic").errors(
            error("test").data(() => ({ data: "error_dynamic" })),
          ),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("error");
      expect(new Test.DynamicTest().data).toBe("error_dynamic");
    });

    it("should overwrite dynamic class data properties with the same name", () => {
      const Test = betterthrow()
        .data(() => ({ data: "test" }))
        .errors(
          error("test").data({ data: "error" }),
          group("dynamic").errors(
            error("test").data(() => ({ data: "error_dynamic" })),
          ),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("error");
      expect(new Test.DynamicTest().data).toBe("error_dynamic");
    });

    it("should extend static group data", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data({ group: "test" })
            .errors(error("test").data({ error: "error" })),
          group("dynamic")
            .data({ group: "test" })
            .errors(error("test").data(() => ({ error: "error_dynamic" }))),
        )
        .messages("_")
        .build();

      expect(new Test.Test().group).toBe("test");
      expect(new Test.Test().error).toBe("error");
      expect(new Test.DynamicTest().group).toBe("test");
      expect(new Test.DynamicTest().error).toBe("error_dynamic");
    });

    it("should extend dynamic group data", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data(() => ({ group: "test" }))
            .errors(error("test").data({ error: "error" })),
          group("dynamic")
            .data(() => ({ group: "test" }))
            .errors(error("test").data(() => ({ error: "error_dynamic" }))),
        )
        .messages("_")
        .build();

      expect(new Test.Test().group).toBe("test");
      expect(new Test.Test().error).toBe("error");
      expect(new Test.DynamicTest().group).toBe("test");
      expect(new Test.DynamicTest().error).toBe("error_dynamic");
    });

    it("should overwrite static group  data properties with the same name", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data({ data: "test" })
            .errors(error("test").data({ data: "error" })),
          group("dynamic")
            .data({ data: "test" })
            .errors(error("test").data(() => ({ data: "error_dynamic" }))),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("error");
      expect(new Test.DynamicTest().data).toBe("error_dynamic");
    });

    it("should overwrite dynamic group data properties with the same name", () => {
      const Test = betterthrow()
        .errors(
          group()
            .data(() => ({ data: "test" }))
            .errors(error("test").data({ data: "error" })),
          group("dynamic")
            .data(() => ({ data: "test" }))
            .errors(error("test").data(() => ({ data: "error_dynamic" }))),
        )
        .messages("_")
        .build();

      expect(new Test.Test().data).toBe("error");
      expect(new Test.DynamicTest().data).toBe("error_dynamic");
    });
  });

  describe("Nested Data Priority", () => {
    it("should extend data in nested structures", () => {
      const Test = betterthrow()
        .data({
          key1: "class",
          key2: "class",
          key3: "class",
          key4: "class",
          key5: "class",
        })
        .errors(
          group("group")
            .data({
              key2: "group",
              key3: "group",
              key4: "group",
              key5: "group",
            })
            .errors(
              group("subgroup")
                .data({
                  key3: "subgroup",
                  key4: "subgroup",
                  key5: "subgroup",
                })
                .errors(
                  group("deep")
                    .data({ key4: "deep", key5: "deep" })
                    .errors(error("test").data({ key5: "error" })),
                ),
            ),
        )
        .messages("_")
        .build();

      expect(new Test.GroupSubgroupDeepTest().key1).toBe("class");
      expect(new Test.GroupSubgroupDeepTest().key2).toBe("group");
      expect(new Test.GroupSubgroupDeepTest().key3).toBe("subgroup");
      expect(new Test.GroupSubgroupDeepTest().key4).toBe("deep");
      expect(new Test.GroupSubgroupDeepTest().key5).toBe("error");
    });
  });
});
