import type { Database } from "@/integrations/supabase/types";

export type AppRole = Database["public"]["Enums"]["app_role"];

export const APP_ROLES: AppRole[] = [
  "admin",
  "juridico",
  "comercial",
  "operacional",
  "crm_comercial",
];

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrador Geral",
  juridico: "Jurídico",
  comercial: "Comercial",
  operacional: "Operacional",
  crm_comercial: "CRM Comercial",
};
