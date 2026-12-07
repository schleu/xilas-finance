import { describe, expect, it, vi } from "vitest";
import { createInvitesHandler, type InvitesHandlerDeps } from "./invites.js";

function mockRes() {
  let statusCode = 200;
  let body: unknown = null;
  return {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(payload: unknown) {
      body = payload;
    },
    get result() {
      return { statusCode, body };
    },
  };
}

function makeDeps(overrides: Partial<InvitesHandlerDeps> = {}): InvitesHandlerDeps {
  return {
    findActiveInvite: vi.fn().mockResolvedValue({
      id: "inv-1",
      code: "XILAS-ABCD-1234",
      is_active: true,
      demo_uses: 0,
      signup_uses: 0,
      expires_at: null,
    }),
    incrementInviteUsage: vi.fn().mockResolvedValue(undefined),
    signInDemoUser: vi.fn().mockResolvedValue({
      access_token: "demo-access",
      refresh_token: "demo-refresh",
    }),
    createAndSignInUser: vi.fn().mockResolvedValue({
      access_token: "new-access",
      refresh_token: "new-refresh",
    }),
    ...overrides,
  };
}

describe("POST /api/invites (Spec 026 / 027)", () => {
  it("autentica convidado como Seu Zé quando o código de convite é válido", async () => {
    const deps = makeDeps();
    const handler = createInvitesHandler(() => deps);
    const res = mockRes();

    await handler(
      {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.1" },
        body: { action: "demo_login", code: "xilas-abcd-1234" },
      },
      res,
    );

    expect(res.result.statusCode).toBe(200);
    expect(res.result.body).toEqual({
      session: { access_token: "demo-access", refresh_token: "demo-refresh" },
      mode: "demo",
    });
    expect(deps.incrementInviteUsage).toHaveBeenCalledWith("inv-1", "demo_uses", 0);
  });

  it("cria nova conta isolada sem vínculo ao Seu Zé quando action=register", async () => {
    const deps = makeDeps();
    const handler = createInvitesHandler(() => deps);
    const res = mockRes();

    await handler(
      {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.2" },
        body: {
          action: "register",
          code: "XILAS-ABCD-1234",
          display_name: "Maria Silva",
          email: "maria@example.com",
          password: "Password123!",
        },
      },
      res,
    );

    expect(res.result.statusCode).toBe(201);
    expect(deps.createAndSignInUser).toHaveBeenCalledWith({
      display_name: "Maria Silva",
      email: "maria@example.com",
      password: "Password123!",
    });
    expect(deps.incrementInviteUsage).toHaveBeenCalledWith("inv-1", "signup_uses", 0);
  });

  it("rejeita código inválido ou revogado com 403", async () => {
    const deps = makeDeps({
      findActiveInvite: vi.fn().mockResolvedValue(null),
    });
    const handler = createInvitesHandler(() => deps);
    const res = mockRes();

    await handler(
      {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.3" },
        body: { action: "demo_login", code: "XILAS-INVALID" },
      },
      res,
    );

    expect(res.result.statusCode).toBe(403);
    expect(deps.signInDemoUser).not.toHaveBeenCalled();
  });

  it("rejeita código expirado com 403 e mensagem clara (Spec 027)", async () => {
    const deps = makeDeps({
      findActiveInvite: vi.fn().mockResolvedValue({
        id: "inv-exp",
        code: "XILAS-OLD-1234",
        is_active: true,
        demo_uses: 0,
        signup_uses: 0,
        expires_at: "2020-01-01T00:00:00.000Z",
      }),
    });
    const handler = createInvitesHandler(() => deps);
    const res = mockRes();

    await handler(
      {
        method: "POST",
        headers: { "x-forwarded-for": "10.0.0.4" },
        body: { action: "demo_login", code: "XILAS-OLD-1234" },
      },
      res,
    );

    expect(res.result.statusCode).toBe(403);
    expect(res.result.body).toEqual({ error: "Este código de convite expirou." });
    expect(deps.signInDemoUser).not.toHaveBeenCalled();
  });
});
