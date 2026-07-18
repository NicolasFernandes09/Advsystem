import { createFileRoute } from "@tanstack/react-router";
import { Headphones, MessageSquare, Send, Phone, Instagram } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/atendimento")({
  component: AtendimentoPage,
});

function AtendimentoPage() {
  const automacoes = [
    {
      icon: Phone,
      label: "WhatsApp",
      desc: "Envio automático de mensagens e follow-ups via WhatsApp",
      status: "Em breve",
    },
    {
      icon: Instagram,
      label: "Direct Instagram",
      desc: "Integração com Direct do Instagram para captação de leads",
      status: "Em breve",
    },
    {
      icon: Send,
      label: "Follow-up Automático",
      desc: "Agendamento e envio automático de follow-ups",
      status: "Em breve",
    },
    {
      icon: MessageSquare,
      label: "Contratos Automáticos",
      desc: "Geração e envio automático de contratos",
      status: "Em breve",
    },
  ];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
          Atendimento & Automações
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Central de atendimento e automações do CRM
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {automacoes.map((item) => (
          <Card key={item.label} className="border-border/60">
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="text-sm font-medium">{item.label}</h3>
                    <Badge
                      variant="outline"
                      className="text-[10px] border-primary/20 text-primary/80"
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
