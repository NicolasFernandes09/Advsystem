import { useState } from "react";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  User,
  FileText,
  Clock,
  ThermometerSun,
  Save,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Cliente, HistoricoOperacional } from "@/lib/types";
import { PIPELINE_STAGES, ESTADOS_BR } from "@/lib/crm-types";

const TEMP_CONFIG: Record<string, { label: string; color: string; icon: string }> = {
  frio: { label: "Frio", color: "bg-blue-100 text-blue-700", icon: "🔵" },
  morno: { label: "Morno", color: "bg-amber-100 text-amber-700", icon: "🟡" },
  quente: { label: "Quente", color: "bg-red-100 text-red-700", icon: "🔴" },
};

interface ClienteDetailProps {
  cliente: Cliente;
  historico: HistoricoOperacional[];
  onBack: () => void;
  onSave: (data: Partial<Cliente>) => void;
  onAddHistorico: (tipo: string, descricao: string) => void;
}

export function ClienteDetail({
  cliente,
  historico,
  onBack,
  onSave,
  onAddHistorico,
}: ClienteDetailProps) {
  const [form, setForm] = useState<Partial<Cliente>>({ ...cliente });
  const [newNote, setNewNote] = useState("");
  const [activeTab, setActiveTab] = useState("pessoais");

  function update(field: string, value: unknown) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }
  function handleSave() {
    onSave(form);
  }
  function handleAddNote() {
    if (!newNote.trim()) return;
    onAddHistorico("observacao", newNote);
    setNewNote("");
  }

  const stageLabel =
    PIPELINE_STAGES.find((s) => s.id === cliente.pipeline_stage)?.label ?? cliente.pipeline_stage;
  const temp = cliente.temperatura ? TEMP_CONFIG[cliente.temperatura] : null;

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            {cliente.nome}
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <Badge variant="outline" className="text-[11px]">
              {stageLabel}
            </Badge>
            {temp && (
              <Badge className={cn("text-[11px]", temp.color)}>
                {temp.icon} {temp.label}
              </Badge>
            )}
            {cliente.prioridade && (
              <Badge variant="outline" className="text-[11px] capitalize">
                {cliente.prioridade}
              </Badge>
            )}
            {cliente.tags?.map((tag) => (
              <Badge
                key={tag}
                variant="outline"
                className="text-[10px] border-primary/20 text-primary/80"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>
        <Button onClick={handleSave} size="sm" className="gap-1.5">
          <Save className="h-4 w-4" />
          Salvar
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-6 text-sm text-muted-foreground">
        {cliente.telefone && (
          <div className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" />
            {cliente.telefone}
          </div>
        )}
        {cliente.email && (
          <div className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            {cliente.email}
          </div>
        )}
        {(cliente.cidade || cliente.estado) && (
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {[cliente.cidade, cliente.estado].filter(Boolean).join("/")}
          </div>
        )}
        {cliente.responsavel && (
          <div className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {cliente.responsavel}
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          {new Date(cliente.data_entrada).toLocaleDateString("pt-BR")}
        </div>
      </div>

      {cliente.advbox_cliente_id && (
        <div className="mb-4">
          <Badge variant="outline" className="text-[10px]">
            AdvBox ID: {cliente.advbox_cliente_id}
          </Badge>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="bg-muted/40 border border-border/60 mb-6 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="pessoais" className="text-xs">
            Dados Pessoais
          </TabsTrigger>
          <TabsTrigger value="comercial" className="text-xs">
            Comercial
          </TabsTrigger>
          <TabsTrigger value="historico" className="text-xs">
            Histórico
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pessoais" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dados Pessoais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="sm:col-span-2 lg:col-span-3">
                  <Label>Nome</Label>
                  <Input value={form.nome ?? ""} onChange={(e) => update("nome", e.target.value)} />
                </div>
                <div>
                  <Label>CPF</Label>
                  <Input value={form.cpf ?? ""} onChange={(e) => update("cpf", e.target.value)} />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={form.telefone ?? ""}
                    onChange={(e) => update("telefone", e.target.value)}
                  />
                </div>
                <div>
                  <Label>WhatsApp</Label>
                  <Input
                    value={form.whatsapp ?? ""}
                    onChange={(e) => update("whatsapp", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>E-mail</Label>
                  <Input
                    value={form.email ?? ""}
                    onChange={(e) => update("email", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Label>Endereço</Label>
                  <Input
                    value={form.endereco ?? ""}
                    onChange={(e) => update("endereco", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Cidade</Label>
                  <Input
                    value={form.cidade ?? ""}
                    onChange={(e) => update("cidade", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Estado</Label>
                  <Select value={form.estado ?? ""} onValueChange={(v) => update("estado", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="UF" />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTADOS_BR.map((uf) => (
                        <SelectItem key={uf} value={uf}>
                          {uf}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comercial" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dados Comerciais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label>Origem</Label>
                  <Input
                    value={form.origem ?? ""}
                    onChange={(e) => update("origem", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Campanha</Label>
                  <Input
                    value={form.campanha ?? ""}
                    onChange={(e) => update("campanha", e.target.value)}
                  />
                </div>
                <div>
                  <Label>CPL (R$)</Label>
                  <Input
                    type="number"
                    value={form.cpl ?? ""}
                    onChange={(e) => update("cpl", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Responsável</Label>
                  <Input
                    value={form.responsavel ?? ""}
                    onChange={(e) => update("responsavel", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Chance de Fechamento (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={form.chance_fechamento ?? 0}
                    onChange={(e) => update("chance_fechamento", parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Score</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={form.score ?? 0}
                    onChange={(e) => update("score", parseInt(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Temperatura</Label>
                  <Select
                    value={form.temperatura ?? "frio"}
                    onValueChange={(v) => update("temperatura", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="frio">🔵 Frio</SelectItem>
                      <SelectItem value="morno">🟡 Morno</SelectItem>
                      <SelectItem value="quente">🔴 Quente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Etapa</Label>
                  <Select
                    value={form.pipeline_stage ?? "lead_novo"}
                    onValueChange={(v) => update("pipeline_stage", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PIPELINE_STAGES.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Prioridade</Label>
                  <Select
                    value={form.prioridade ?? "media"}
                    onValueChange={(v) => update("prioridade", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixa">Baixa</SelectItem>
                      <SelectItem value="media">Média</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="urgente">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Histórico & Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-6">
                <Textarea
                  placeholder="Adicionar observação ou anotação..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={2}
                  className="flex-1"
                />
                <Button size="sm" onClick={handleAddNote} className="self-end">
                  Adicionar
                </Button>
              </div>
              <Separator className="mb-6" />
              {historico.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
                  <Clock className="h-8 w-8 mb-3 opacity-40" />
                  <p className="text-sm">Nenhuma movimentação registrada</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {historico.map((item) => (
                    <div key={item.id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                        <div className="w-px flex-1 bg-border" />
                      </div>
                      <div className="flex-1 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {item.tipo}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground">
                            {new Date(item.created_at).toLocaleString("pt-BR")}
                          </span>
                        </div>
                        <p className="text-sm text-foreground">{item.descricao}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Keep backward-compatible export name
export { ClienteDetail as LeadDetail };
