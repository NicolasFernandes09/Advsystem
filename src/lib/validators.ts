import { z } from "zod";

// =============================================
// Fase 9 — validadores reutilizáveis (CPF, telefone, e-mail)
// =============================================

function isValidCpf(raw: string): boolean {
  const cpf = raw.replace(/\D/g, "");
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digits = cpf.split("").map(Number);
  const calcCheckDigit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += digits[i] * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return calcCheckDigit(9) === digits[9] && calcCheckDigit(10) === digits[10];
}

export const cpfSchema = z
  .string()
  .trim()
  .refine((v) => v === "" || isValidCpf(v), { message: "CPF inválido" });

export const cpfRequiredSchema = z
  .string()
  .trim()
  .min(1, "CPF é obrigatório")
  .refine(isValidCpf, { message: "CPF inválido" });

// Telefone/WhatsApp brasileiro: aceita com ou sem DDI/máscara, exige DDD + 8/9 dígitos.
const PHONE_DIGITS_RE = /^\d{10,11}$/;

export const telefoneSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => v === "" || PHONE_DIGITS_RE.test(v), {
    message: "Telefone inválido — use DDD + número (10 ou 11 dígitos)",
  });

export const telefoneRequiredSchema = z
  .string()
  .trim()
  .transform((v) => v.replace(/\D/g, ""))
  .refine((v) => PHONE_DIGITS_RE.test(v), {
    message: "Telefone é obrigatório — use DDD + número (10 ou 11 dígitos)",
  });

export const emailSchema = z.union([z.literal(""), z.string().trim().email("E-mail inválido")]);
export const emailRequiredSchema = z
  .string()
  .trim()
  .min(1, "E-mail é obrigatório")
  .email("E-mail inválido");

export const nomeRequiredSchema = z
  .string()
  .trim()
  .min(2, "Nome é obrigatório (mínimo 2 caracteres)");

// Schema base para os formulários de captação de cliente/lead (CRM e SM).
// Campos opcionais no schema, mas validados quando preenchidos — não
// tornamos CPF/e-mail obrigatórios aqui porque muitos leads entram só com
// nome+telefone; a validação de obrigatoriedade fica a cargo de cada form.
export const clienteBaseSchema = z.object({
  nome: nomeRequiredSchema,
  cpf: cpfSchema.optional(),
  telefone: telefoneSchema.optional(),
  whatsapp: telefoneSchema.optional(),
  email: emailSchema.optional(),
});

export type ClienteBaseInput = z.infer<typeof clienteBaseSchema>;

/**
 * Valida `data` contra `schema` e devolve um mapa `campo -> mensagem` pronto
 * para uso em formulários com useState simples (o padrão já usado nos
 * diálogos deste projeto) — evita ter que migrar tudo para react-hook-form
 * só para ganhar validação.
 */
export function validate<T extends z.ZodTypeAny>(
  schema: T,
  data: unknown,
): { valid: true } | { valid: false; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  if (result.success) return { valid: true };

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join(".") || "_root";
    if (!errors[key]) errors[key] = issue.message;
  }
  return { valid: false, errors };
}
