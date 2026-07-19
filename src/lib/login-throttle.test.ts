import { describe, it, expect, beforeEach, vi } from "vitest";
import { checkLoginLockout, registerFailedLogin, clearLoginThrottle } from "./login-throttle";

const EMAIL = "teste@example.com";

describe("login-throttle", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useRealTimers();
  });

  it("não bloqueia um e-mail sem tentativas registradas", () => {
    expect(checkLoginLockout(EMAIL)).toEqual({ locked: false, secondsLeft: 0 });
  });

  it("não bloqueia antes de atingir o limite de tentativas", () => {
    for (let i = 0; i < 4; i++) {
      const result = registerFailedLogin(EMAIL);
      expect(result.locked).toBe(false);
    }
  });

  it("bloqueia na 5ª tentativa falha dentro da janela", () => {
    for (let i = 0; i < 4; i++) registerFailedLogin(EMAIL);
    const result = registerFailedLogin(EMAIL);
    expect(result.locked).toBe(true);
    expect(result.secondsLeft).toBeGreaterThan(0);
    expect(checkLoginLockout(EMAIL).locked).toBe(true);
  });

  it("libera o bloqueio depois que o tempo de lockout expira", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-18T10:00:00Z"));
    for (let i = 0; i < 5; i++) registerFailedLogin(EMAIL);
    expect(checkLoginLockout(EMAIL).locked).toBe(true);

    vi.setSystemTime(new Date("2026-07-18T10:01:01Z"));
    expect(checkLoginLockout(EMAIL).locked).toBe(false);
  });

  it("trata e-mails com capitalização diferente como o mesmo throttle", () => {
    for (let i = 0; i < 5; i++) registerFailedLogin("Fulano@Example.com");
    expect(checkLoginLockout("fulano@example.com").locked).toBe(true);
  });

  it("clearLoginThrottle remove o bloqueio", () => {
    for (let i = 0; i < 5; i++) registerFailedLogin(EMAIL);
    expect(checkLoginLockout(EMAIL).locked).toBe(true);
    clearLoginThrottle(EMAIL);
    expect(checkLoginLockout(EMAIL).locked).toBe(false);
  });

  it("não bloqueia e-mail vazio", () => {
    expect(checkLoginLockout("").locked).toBe(false);
    expect(registerFailedLogin("").locked).toBe(false);
  });

  it("não vaza tentativas entre e-mails diferentes", () => {
    for (let i = 0; i < 5; i++) registerFailedLogin("a@example.com");
    expect(checkLoginLockout("b@example.com").locked).toBe(false);
  });
});
