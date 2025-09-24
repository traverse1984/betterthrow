import { vi, describe, it, expect } from "vitest";

import { betterthrow, group, error } from "../src/index.js";

describe("messages", () => {
  describe("Error", () => {
    it("should use the error message", () => {
      const Test = betterthrow()
        .errors(
          error("test", "test"),
          group("group").errors(error("test", "group_test")),
        )
        .build();

      expect(new Test.Test().message).toBe("test");
      expect(new Test.GroupTest().message).toBe("group_test");
    });

    it("should not use the error message when it is empty", () => {
      const Test = betterthrow()
        .errors(error("test", "" as any))
        .build();

      expect(new Test.Test().message).toMatch(/no error message/i);
    });

    it("should not use the error message when it is not a string", () => {
      const Test = betterthrow()
        .errors(
          error("null", null as any),
          error("object", {} as any),
          error("function", (() => "function_test") as any),
        )
        .build();

      expect(new Test.Null().message).toMatch(/no error message/i);
      expect(new Test.Object().message).toMatch(/no error message/i);
      expect(new Test.Function().message).toMatch(/no error message/i);
    });

    it("should overwrite the error message with the provided message", () => {
      const Test = betterthrow().errors(error("test", "test")).build();

      expect(new Test.Test({ message: "provided" }).message).toBe("provided");
    });

    it("should ignore the provided message when it is not a string", () => {
      const Test = betterthrow().errors(error("test", "test")).build();

      expect(new Test.Test({ message: null as any }).message).toBe("test");
      expect(new Test.Test({ message: {} as any }).message).toBe("test");
      expect(
        new Test.Test({ message: (() => "function_test") as any }).message,
      ).toBe("test");
    });
  });

  describe("Class", () => {
    it("invokes the messages function", () => {
      const fnMessages = vi.fn(() => "test");
      const Test = betterthrow()
        .errors(error("test"))
        .messages(fnMessages)
        .build();

      new Test.Test();

      expect(fnMessages).toHaveBeenCalledTimes(1);
    });

    it("invokes the messages function for a specific error", () => {
      const fnMessages = vi.fn(() => "test");
      const Test = betterthrow()
        .errors(error("test"))
        .messages({ test: fnMessages })
        .build();

      new Test.Test();

      expect(fnMessages).toHaveBeenCalledTimes(1);
    });

    it("throws when the messages function throws", () => {
      const Test = betterthrow()
        .errors(error("test"))
        .messages(() => {
          throw new Error("message function throw");
        })
        .build();

      expect(() => new Test.Test()).toThrow(/message function throw/);
    });

    it("throws when the messages function throws for a specific error", () => {
      const Test = betterthrow()
        .errors(error("test"))
        .messages({
          test: () => {
            throw new Error("message function throw");
          },
        })
        .build();

      expect(() => new Test.Test()).toThrow(/message function throw/);
    });

    it("should use the message for all errors, when the value is a string", () => {
      const Test = betterthrow()
        .errors(error("test"), group("group").errors(error("test")))
        .messages("test message")
        .build();

      expect(new Test.Test().message).toBe("test message");
      expect(new Test.GroupTest().message).toBe("test message");
    });

    it("should use the message function for all errors, when the value is a function", () => {
      const Test = betterthrow()
        .errors(error("test"), group("group").errors(error("test")))
        .messages(({ code }) => `message: ${code}`)
        .build();

      expect(new Test.Test().message).toBe("message: test");
      expect(new Test.GroupTest().message).toBe("message: group_test");
    });

    it("should use the message defined for each error, when the value is an object", () => {
      const Test = betterthrow()
        .errors(error("test"), group("group").errors(error("test")))
        .messages({
          test: "test message",
          group_test: "group test message",
        })
        .build();

      expect(new Test.Test().message).toBe("test message");
      expect(new Test.GroupTest().message).toBe("group test message");
    });

    it("should use the function defined for each error, when the value is an object", () => {
      const Test = betterthrow()
        .errors(error("test"), group("group").errors(error("test")))
        .messages({
          test: ({ code }) => `test message: ${code}`,
          group_test: ({ code }) => `group test message: ${code}`,
        })
        .build();

      expect(new Test.Test().message).toBe("test message: test");
      expect(new Test.GroupTest().message).toBe(
        "group test message: group_test",
      );
    });

    it("should not overwrite the message defined on the error", () => {
      const Base = betterthrow().errors(error("test", "defined on error"));

      const TestString = Base.messages("defined in messages").build();
      const TestFunction = Base.messages(() => "defined in messages").build();
      const TestObject = Base.messages({ test: "defined in messages" }).build();

      expect(new TestString.Test().message).toBe("defined on error");
      expect(new TestFunction.Test().message).toBe("defined on error");
      expect(new TestObject.Test().message).toBe("defined on error");
    });
  });
});
