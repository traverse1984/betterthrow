import { describe, it, expect } from "vitest";

import { betterthrow, group, error } from "../src/index.js";

describe("prefix", () => {
  describe("Class", () => {
    const Test = betterthrow()
      .prefix("pre")
      .errors(
        error("test"),
        group("group").errors(
          error("test"),
          group("subgroup").errors(error("test")),
        ),
      )
      .messages("_")
      .build();

    it("should apply the prefix to all error codes", () => {
      expect(Test.codes).toStrictEqual(
        expect.objectContaining([
          "pre_test",
          "pre_group_test",
          "pre_group_subgroup_test",
        ]),
      );
    });

    it("should not apply the prefix to static subclass properties", () => {
      expect(Test.Test).toBeTypeOf("function");
      expect(Test.GroupTest).toBeTypeOf("function");
      expect(Test.GroupSubgroupTest).toBeTypeOf("function");
    });

    it("should require the full code for construction", () => {
      expect(() => new Test({ code: "pre_test" })).not.toThrow();
      expect(() => new Test({ code: "pre_group_test" })).not.toThrow();
      expect(() => new Test({ code: "pre_group_subgroup_test" })).not.toThrow();
    });

    it("should include the full code when constructing from a subclass", () => {
      expect(new Test.Test().code).toBe("pre_test");
      expect(new Test.GroupTest().code).toBe("pre_group_test");
      expect(new Test.GroupSubgroupTest().code).toBe("pre_group_subgroup_test");
    });
  });

  describe("Group", () => {
    const Test = betterthrow()
      .errors(
        group("group").errors(
          error("test"),
          group("subgroup").errors(
            error("test"),
            group("subgroup_two").errors(error("test")),
          ),
        ),
      )
      .messages("_")
      .build();

    it("should apply the prefix to all sub errors and sub groups", () => {
      expect(Test.codes).toStrictEqual(
        expect.objectContaining([
          "group_test",
          "group_subgroup_test",
          "group_subgroup_subgroup_two_test",
        ]),
      );
    });

    it("should apply the prefix to static subclass properties", () => {
      expect(Test.GroupTest).toBeTypeOf("function");
      expect(Test.GroupSubgroupTest).toBeTypeOf("function");
      expect(Test.GroupSubgroupSubgroupTwoTest).toBeTypeOf("function");
    });

    it("should require the full code for construction", () => {
      expect(() => new Test({ code: "group_test" })).not.toThrow();
      expect(() => new Test({ code: "group_subgroup_test" })).not.toThrow();
      expect(
        () => new Test({ code: "group_subgroup_subgroup_two_test" }),
      ).not.toThrow();
    });

    it("should include the full code when constructing from a subclass", () => {
      expect(new Test.GroupTest().code).toBe("group_test");
      expect(new Test.GroupSubgroupTest().code).toBe("group_subgroup_test");
      expect(new Test.GroupSubgroupSubgroupTwoTest().code).toBe(
        "group_subgroup_subgroup_two_test",
      );
    });
  });
});
