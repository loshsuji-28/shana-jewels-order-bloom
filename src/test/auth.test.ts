import { describe, expect, it } from "vitest";

import { fieldErrors, loginSchema, registerSchema, resetPasswordSchema } from "@/lib/auth";

const valid = {
  fullName: "Asha Rao",
  email: "asha@shana.test",
  password: "longenough",
  confirmPassword: "longenough",
};

function errorsOf(schema: typeof registerSchema, value: unknown) {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrors(result.error);
}

describe("account rules", () => {
  it("accepts a complete registration", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("requires every registration field", () => {
    const errors = errorsOf(registerSchema, {
      fullName: " ",
      email: "",
      password: "",
      confirmPassword: "",
    });
    expect(Object.keys(errors).sort()).toEqual(["confirmPassword", "email", "fullName", "password"]);
  });

  it("requires a password of at least 8 characters", () => {
    const seven = { ...valid, password: "1234567", confirmPassword: "1234567" };
    expect(errorsOf(registerSchema, seven)["password"]).toMatch(/at least 8/);
    const eight = { ...valid, password: "12345678", confirmPassword: "12345678" };
    expect(registerSchema.safeParse(eight).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ password: "1234567", confirmPassword: "1234567" }).success).toBe(false);
  });

  it("requires the confirmation to match the password", () => {
    expect(errorsOf(registerSchema, { ...valid, confirmPassword: "different1" })["confirmPassword"]).toBe(
      "Passwords do not match.",
    );
    expect(
      resetPasswordSchema.safeParse({ password: "longenough", confirmPassword: "longenougH" }).success,
    ).toBe(false);
  });

  it("requires a valid email and a password to log in", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "asha@shana.test", password: "" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "asha@shana.test", password: "x" }).success).toBe(true);
  });
});
