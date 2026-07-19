// Trava de força-bruta client-side: reduz o incômodo de alguém errar a
// senha repetidamente na UI e levanta uma barreira de UX, mas NÃO é um
// controle de segurança real — um atacante que fale direto com a API do
// Supabase ignora isto por completo (é só localStorage). A proteção de
// verdade é o rate limiting nativo do Supabase Auth (server-side, já
// ativo) e, idealmente, uma regra de rate limiting no Cloudflare WAF —
// que exige acesso ao dashboard da Cloudflare, fora do escopo do código.

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 5 * 60 * 1000;
const LOCKOUT_MS = 60 * 1000;

interface ThrottleState {
  attempts: number;
  windowStart: number;
  lockedUntil: number;
}

const EMPTY_STATE = (): ThrottleState => ({ attempts: 0, windowStart: Date.now(), lockedUntil: 0 });

function storageKey(email: string) {
  return `login-throttle:${email.trim().toLowerCase()}`;
}

function readState(email: string): ThrottleState {
  try {
    const raw = localStorage.getItem(storageKey(email));
    if (!raw) return EMPTY_STATE();
    return JSON.parse(raw) as ThrottleState;
  } catch {
    return EMPTY_STATE();
  }
}

function writeState(email: string, state: ThrottleState) {
  try {
    localStorage.setItem(storageKey(email), JSON.stringify(state));
  } catch {
    // localStorage indisponível (modo privado, quota cheia etc.) — sem
    // trava local, mas o rate limiting do Supabase Auth continua valendo.
  }
}

export interface LockoutStatus {
  locked: boolean;
  secondsLeft: number;
}

export function checkLoginLockout(email: string): LockoutStatus {
  if (!email) return { locked: false, secondsLeft: 0 };
  const state = readState(email);
  const now = Date.now();
  if (state.lockedUntil > now) {
    return { locked: true, secondsLeft: Math.ceil((state.lockedUntil - now) / 1000) };
  }
  return { locked: false, secondsLeft: 0 };
}

export function registerFailedLogin(email: string): LockoutStatus {
  if (!email) return { locked: false, secondsLeft: 0 };
  const now = Date.now();
  let state = readState(email);
  if (now - state.windowStart > WINDOW_MS) {
    state = EMPTY_STATE();
  }
  state.attempts += 1;
  if (state.attempts >= MAX_ATTEMPTS) {
    state = { attempts: 0, windowStart: now, lockedUntil: now + LOCKOUT_MS };
  }
  writeState(email, state);
  return checkLoginLockout(email);
}

export function clearLoginThrottle(email: string) {
  if (!email) return;
  try {
    localStorage.removeItem(storageKey(email));
  } catch {
    // ignore
  }
}
