import { describe, expect, it } from "vitest";
import { loginSchema, resetPasswordSchema } from "./authSchemas";

describe("authSchemas", () => {
  describe("loginSchema", () => {
    it("aceita e-mail válido com espaços nas pontas e senha preenchida", () => {
      const result = loginSchema.safeParse({
        email: "  maria@example.com  ",
        password: "secret",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({
          email: "maria@example.com",
          password: "secret",
        });
      }
    });

    it("rejeita e-mail inválido", () => {
      const result = loginSchema.safeParse({
        email: "nao-e-email",
        password: "secret",
      });
      expect(result.success).toBe(false);
    });

    it("rejeita senha vazia", () => {
      const result = loginSchema.safeParse({
        email: "maria@example.com",
        password: "",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("resetPasswordSchema", () => {
    it("aceita e faz trim de e-mail válido", () => {
      const result = resetPasswordSchema.safeParse({
        email: "  joao@example.com ",
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe("joao@example.com");
      }
    });

    it("rejeita e-mail vazio ou inválido", () => {
      expect(resetPasswordSchema.safeParse({ email: "" }).success).toBe(false);
      expect(resetPasswordSchema.safeParse({ email: "abc" }).success).toBe(false);
    });
  });
});
