import { describe, it, expect } from "vitest";

import { betterthrow, group, error } from "../src/index.js";

describe("Betterthrow", () => {
  describe("Built Class", () => {
    const Base = betterthrow("kind").errors(
      error("test"),
      group("group").errors(
        error("test"),
        group("subgroup").errors(error("test")),
      ),
    );

    const Test = Base.messages("_").build();

    describe("Static", () => {
      it("should include the kind as a static class property", () => {
        expect(Test.kind).toBe("kind");
      });

      it("should include an array of codes as a static class property", () => {
        expect(Test.codes).toStrictEqual(
          expect.arrayContaining(["test", "group_test", "group_subgroup_test"]),
        );
      });

      it("should include a static class property for each error subclass", () => {
        expect(Test.Test).toBeTypeOf("function");
        expect(Test.GroupTest).toBeTypeOf("function");
        expect(Test.GroupSubgroupTest).toBeTypeOf("function");
      });
    });

    describe("Instance", () => {
      it("should throw when no code property is present", () => {
        expect(() => new Test({} as any)).toThrow(/invalid/i);
      });

      it("should throw when the code property is not one of the defined codes", () => {
        expect(() => new Test({ code: "invalid" as any })).toThrow(/invalid/i);
      });

      it("should ignore the provided code when constructing a specific subclass", () => {
        expect(
          () => new Test.Test({ code: "invalid" } as any).code,
        ).not.toThrow();
        expect(
          () => new Test.GroupTest({ code: "invalid" } as any).code,
        ).not.toThrow();
      });

      it("should construct an instance of Error", () => {
        expect(new Test({ code: "test" })).toBeInstanceOf(Error);
        expect(new Test.GroupTest()).toBeInstanceOf(Error);
      });

      it("should construct an instance of the base class", () => {
        expect(new Test({ code: "test" })).toBeInstanceOf(Test);
        expect(new Test.GroupTest()).toBeInstanceOf(Test);
      });

      it("should construct an instance of the specific error class", () => {
        expect(new Test({ code: "test" })).toBeInstanceOf(Test.Test);
        expect(new Test.GroupTest()).toBeInstanceOf(Test.GroupTest);
      });

      it("should include the kind", () => {
        expect(new Test({ code: "test" }).kind).toBe("kind");
        expect(new Test.GroupTest().kind).toBe("kind");
      });

      it("should include the code", () => {
        expect(new Test({ code: "test" }).code).toBe("test");
        expect(new Test.GroupTest().code).toBe("group_test");
      });

      it("should include the message", () => {
        const Test = Base.build();

        expect(new Test({ code: "test", message: "test" }).message).toBe(
          "test",
        );
        expect(new Test.GroupTest({ message: "group test" }).message).toBe(
          "group test",
        );
      });

      it("should include a default message when no message is provided", () => {
        const Test = Base.build();

        expect(new Test({ code: "test" } as any).message).toMatch(
          /no error message/i,
        );
        expect(new Test.GroupTest({} as any).message).toMatch(
          /no error message/i,
        );
      });

      it("should include a default message when the provided message is an empty string", () => {
        const Test = Base.build();

        expect(new Test({ code: "test", message: "" }).message).toMatch(
          /no error message/i,
        );
        expect(new Test.GroupTest({ message: "" }).message).toMatch(
          /no error message/i,
        );
      });

      it("should include a default message when the provided message is not a string", () => {
        const Test = Base.build();

        expect(new Test({ code: "test", message: {} as any }).message).toMatch(
          /no error message/i,
        );
        expect(
          new Test.GroupTest({ message: (() => "test") as any }).message,
        ).toMatch(/no error message/i);
      });

      it("should include the cause", () => {
        expect(new Test({ code: "test", cause: "test cause" }).cause).toBe(
          "test cause",
        );
        expect(new Test.GroupTest({ cause: null }).cause).toBe(null);
      });

      it("should not set the cause property when it is not provided", () => {
        expect(new Test({ code: "test" })).not.toHaveProperty("cause");
        expect(new Test.GroupTest()).not.toHaveProperty("cause");
      });

      it("should not set the cause property when it is undefined", () => {
        expect(new Test({ code: "test", cause: undefined })).not.toHaveProperty(
          "cause",
        );
        expect(new Test.GroupTest({ cause: undefined })).not.toHaveProperty(
          "cause",
        );
      });
    });
  });
});
