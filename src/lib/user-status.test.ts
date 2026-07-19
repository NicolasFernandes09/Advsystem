import { describe, it, expect } from "vitest";
import { deriveUserStatus } from "./user-status";

describe("deriveUserStatus", () => {
  it("bloqueado tem prioridade sobre qualquer outro estado", () => {
    expect(deriveUserStatus({ ativo: false }, { banned: true, email_confirmed_at: null })).toBe(
      "bloqueado",
    );
    expect(
      deriveUserStatus(
        { ativo: true },
        { banned: true, email_confirmed_at: "2026-01-01T00:00:00.000Z" },
      ),
    ).toBe("bloqueado");
  });

  it("inativo quando profile.ativo é false e não está bloqueado", () => {
    expect(
      deriveUserStatus(
        { ativo: false },
        { banned: false, email_confirmed_at: "2026-01-01T00:00:00.000Z" },
      ),
    ).toBe("inativo");
  });

  it("convite_pendente quando ativo, não bloqueado, mas e-mail não confirmado", () => {
    expect(deriveUserStatus({ ativo: true }, { banned: false, email_confirmed_at: null })).toBe(
      "convite_pendente",
    );
  });

  it("ativo quando tudo certo", () => {
    expect(
      deriveUserStatus(
        { ativo: true },
        { banned: false, email_confirmed_at: "2026-01-01T00:00:00.000Z" },
      ),
    ).toBe("ativo");
  });

  it("sem authInfo (Admin API ainda não carregou) e profile.ativo=true conta como ativo", () => {
    expect(deriveUserStatus({ ativo: true }, null)).toBe("ativo");
    expect(deriveUserStatus({ ativo: true }, undefined)).toBe("ativo");
  });

  it("sem authInfo mas profile.ativo=false continua inativo", () => {
    expect(deriveUserStatus({ ativo: false }, null)).toBe("inativo");
  });
});
