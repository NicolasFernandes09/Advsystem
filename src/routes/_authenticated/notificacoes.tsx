import { createFileRoute } from "@tanstack/react-router";
import {
  Bell,
  MessageCircle,
  Mail,
  Phone,
  RotateCw,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMensagens } from "@/hooks/use-mensagens";
import type { MensagemStatus, MensagemTipo } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/notificacoes")({
  component: NotificacoesPage,
});

const TIPO_ICON: Record<MensagemTipo, typeof MessageCircle> = {
  whatsapp: MessageCircle,
  sms: Phone,
  email: Mail,
};

const STATUS_CONFIG: Record<MensagemStatus, { label: string; color: string; icon: typeof Clock }> =
  {
    fila: {
      label: "Na fila",
      color: "bg-amber-500/10 text-amber-700 border-amber-200",
      icon: Clock,
    },
    enviado: {
      label: "Enviado",
      color: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    erro: { label: "Erro", color: "bg-red-500/10 text-red-700 border-red-200", icon: XCircle },
  };

function NotificacoesPage() {
  const { mensagens, loading, reenviar } = useMensagens();

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Bell className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Central de Mensagens
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Fila de WhatsApp/SMS/E-mail (arquitetura pronta — envio real ainda não conectado, ver
            WHATSAPP_REPORT.md)
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : mensagens.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhuma mensagem na fila
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {mensagens.map((m) => {
            const Icon = TIPO_ICON[m.tipo];
            const status = STATUS_CONFIG[m.status];
            const StatusIcon = status.icon;
            return (
              <div
                key={m.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-border/60 bg-card"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{m.cliente?.nome ?? "—"}</p>
                  <p className="text-xs text-foreground/80 truncate">{m.mensagem}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {new Date(m.created_at).toLocaleString("pt-BR")}
                    {m.tentativas > 0 && ` · ${m.tentativas} tentativa(s)`}
                    {m.erro_detalhe && ` · ${m.erro_detalhe}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="outline" className={cn("text-[10px] gap-1", status.color)}>
                    <StatusIcon className="h-3 w-3" />
                    {status.label}
                  </Badge>
                  {m.status === "erro" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() => reenviar(m)}
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                      Reenviar
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
