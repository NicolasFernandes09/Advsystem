import { useState } from "react";
import {
  ArrowLeft,
  Phone,
  Mail,
  MapPin,
  Calendar,
  User,
  Save,
  Plus,
  FileText,
  Clock,
  Baby,
  Scale,
  DollarSign,
  AlertTriangle,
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
import type { SmCliente, SmHistorico, SmDocumento } from "@/lib/sm-types";
import { SM_ALL_STAGES, SM_CHECKLIST_ITEMS } from "@/lib/sm-types";
import { CATEGORIAS_SEGURADA, ESTADOS_BR } from "@/lib/crm-types";
import type { Faturamento } from "@/lib/types";

interface NovoFaturamento {
  tipo: string;
  descricao: string;
  valor: number;
  status: string;
}

interface SmClienteDetailProps {
  cliente: SmCliente;
  historico: SmHistorico[];
  documentos: SmDocumento[];
  faturamentos: Faturamento[];
  onBack: () => void;
  onSave: (data: Partial<SmCliente>) => void;
  onAddHistorico: (tipo: string, descricao: string) => void;
  onAddFaturamento: (payload: NovoFaturamento) => void;
}

export function SmClienteDetail({
  cliente,
  historico,
  documentos,
  faturamentos,
  onBack,
  onSave,
  onAddHistorico,
  onAddFaturamento,
}: SmClienteDetailProps) {
  const [form, setForm] = useState<Partial<SmCliente>>({ ...cliente });
  const [newNote, setNewNote] = useState("");
  const [activeTab, setActiveTab] = useState("pessoais");
  const [novoFat, setNovoFat] = useState<NovoFaturamento>({
    tipo: "honorario",
    descricao: "",
    valor: 0,
    status: "pendente",
  });

  function handleAddFaturamento() {
    if (novoFat.valor <= 0) return;
    onAddFaturamento(novoFat);
    setNovoFat({ tipo: "honorario", descricao: "", valor: 0, status: "pendente" });
  }

  function u(field: string, value: unknown) {
    setForm((p) => ({ ...p, [field]: value }));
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
    SM_ALL_STAGES.find((s) => s.id === cliente.pipeline_stage)?.label ?? cliente.pipeline_stage;

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </Button>
        <div className="flex-1">
          <h1 className="font-heading text-2xl font-normal tracking-tight">{cliente.nome}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <Badge variant="outline" className="text-[11px]">
              {stageLabel}
            </Badge>
            {cliente.tese && (
              <Badge className="text-[11px] bg-primary/10 text-primary border-primary/20">
                {cliente.tese}
              </Badge>
            )}
            {cliente.prioridade && (
              <Badge variant="outline" className="text-[11px] capitalize">
                {cliente.prioridade}
              </Badge>
            )}
          </div>
        </div>
        <Button onClick={handleSave} size="sm" className="gap-1.5">
          <Save className="h-4 w-4" />
          Salvar
        </Button>
      </div>

      <div className="flex flex-wrap gap-4 mb-5 text-sm text-muted-foreground">
        {cliente.telefone && (
          <span className="flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5" />
            {cliente.telefone}
          </span>
        )}
        {cliente.email && (
          <span className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5" />
            {cliente.email}
          </span>
        )}
        {(cliente.cidade || cliente.estado) && (
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {[cliente.cidade, cliente.estado].filter(Boolean).join("/")}
          </span>
        )}
        {cliente.responsavel && (
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5" />
            {cliente.responsavel}
          </span>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
        <TabsList className="bg-muted/40 border border-border/60 mb-5 flex-wrap h-auto gap-1 p-1">
          <TabsTrigger value="pessoais" className="text-xs">
            Pessoais
          </TabsTrigger>
          <TabsTrigger value="previdenciario" className="text-xs">
            Previdenciário
          </TabsTrigger>
          <TabsTrigger value="juridico" className="text-xs">
            Jurídico
          </TabsTrigger>
          <TabsTrigger value="protocolo" className="text-xs">
            Protocolo
          </TabsTrigger>
          <TabsTrigger value="judicial" className="text-xs">
            Judicial
          </TabsTrigger>
          <TabsTrigger value="financeiro" className="text-xs">
            Financeiro
          </TabsTrigger>
          <TabsTrigger value="documentos" className="text-xs">
            Documentos
          </TabsTrigger>
          <TabsTrigger value="historico" className="text-xs">
            Timeline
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
                  <Input value={form.nome ?? ""} onChange={(e) => u("nome", e.target.value)} />
                </div>
                <div>
                  <Label>CPF</Label>
                  <Input value={form.cpf ?? ""} onChange={(e) => u("cpf", e.target.value)} />
                </div>
                <div>
                  <Label>Telefone</Label>
                  <Input
                    value={form.telefone ?? ""}
                    onChange={(e) => u("telefone", e.target.value)}
                  />
                </div>
                <div>
                  <Label>WhatsApp</Label>
                  <Input
                    value={form.whatsapp ?? ""}
                    onChange={(e) => u("whatsapp", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>E-mail</Label>
                  <Input value={form.email ?? ""} onChange={(e) => u("email", e.target.value)} />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Label>Endereço</Label>
                  <Input
                    value={form.endereco ?? ""}
                    onChange={(e) => u("endereco", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Cidade</Label>
                  <Input value={form.cidade ?? ""} onChange={(e) => u("cidade", e.target.value)} />
                </div>
                <div>
                  <Label>Estado</Label>
                  <Select value={form.estado ?? ""} onValueChange={(v) => u("estado", v)}>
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

        <TabsContent value="previdenciario" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Dados Previdenciários</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label>Categoria Segurada</Label>
                  <Select
                    value={form.categoria_segurada ?? ""}
                    onValueChange={(v) => u("categoria_segurada", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIAS_SEGURADA.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>DPP</Label>
                  <Input
                    type="date"
                    value={form.dpp ?? ""}
                    onChange={(e) => u("dpp", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Data do Parto</Label>
                  <Input
                    type="date"
                    value={form.data_parto ?? ""}
                    onChange={(e) => u("data_parto", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Qualidade de Segurada</Label>
                  <Input
                    value={form.qualidade_segurada ?? ""}
                    onChange={(e) => u("qualidade_segurada", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Última Contribuição</Label>
                  <Input
                    type="date"
                    value={form.ultima_contribuicao ?? ""}
                    onChange={(e) => u("ultima_contribuicao", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Nº Contribuições Válidas</Label>
                  <Input
                    type="number"
                    value={form.num_contribuicoes_validas ?? 0}
                    onChange={(e) => u("num_contribuicoes_validas", parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <Label>Contribuição que gera o direito</Label>
                  <Textarea
                    value={form.contribuicao_direito ?? ""}
                    onChange={(e) => u("contribuicao_direito", e.target.value)}
                    rows={2}
                  />
                </div>
                <div>
                  <Label>Período de Graça</Label>
                  <Input
                    value={form.periodo_graca ?? ""}
                    onChange={(e) => u("periodo_graca", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>GPS Complementar</Label>
                  <Input
                    value={form.gps_complementar ?? ""}
                    onChange={(e) => u("gps_complementar", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="juridico" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Análise Jurídica</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <Label>Tese</Label>
                  <Input value={form.tese ?? ""} onChange={(e) => u("tese", e.target.value)} />
                </div>
                <div>
                  <Label>Viabilidade</Label>
                  <Input
                    value={form.viabilidade ?? ""}
                    onChange={(e) => u("viabilidade", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Risco</Label>
                  <Input value={form.risco ?? ""} onChange={(e) => u("risco", e.target.value)} />
                </div>
                <div className="sm:col-span-2">
                  <Label>Observações Jurídicas</Label>
                  <Textarea
                    value={form.observacoes_juridicas ?? ""}
                    onChange={(e) => u("observacoes_juridicas", e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Estratégia Administrativa</Label>
                  <Textarea
                    value={form.estrategia_administrativa ?? ""}
                    onChange={(e) => u("estrategia_administrativa", e.target.value)}
                    rows={2}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Estratégia Judicial</Label>
                  <Textarea
                    value={form.estrategia_judicial ?? ""}
                    onChange={(e) => u("estrategia_judicial", e.target.value)}
                    rows={2}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="protocolo" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Protocolo INSS</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Nº Protocolo</Label>
                  <Input
                    value={form.numero_protocolo ?? ""}
                    onChange={(e) => u("numero_protocolo", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Data Protocolo</Label>
                  <Input
                    type="date"
                    value={form.data_protocolo ?? ""}
                    onChange={(e) => u("data_protocolo", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Status INSS</Label>
                  <Input
                    value={form.status_inss ?? ""}
                    onChange={(e) => u("status_inss", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Prazo Exigência</Label>
                  <Input
                    type="date"
                    value={form.prazo_exigencia ?? ""}
                    onChange={(e) => u("prazo_exigencia", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Exigências</Label>
                  <Textarea
                    value={form.exigencias ?? ""}
                    onChange={(e) => u("exigencias", e.target.value)}
                    rows={3}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Resultado Administrativo</Label>
                  <Input
                    value={form.resultado_administrativo ?? ""}
                    onChange={(e) => u("resultado_administrativo", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="judicial" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Judicial</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label>Processo Judicial</Label>
                  <Input
                    value={form.processo_judicial ?? ""}
                    onChange={(e) => u("processo_judicial", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Fase</Label>
                  <Input
                    value={form.fase_judicial ?? ""}
                    onChange={(e) => u("fase_judicial", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Sentença</Label>
                  <Textarea
                    value={form.sentenca ?? ""}
                    onChange={(e) => u("sentenca", e.target.value)}
                    rows={2}
                  />
                </div>
                <div>
                  <Label>Recurso</Label>
                  <Input
                    value={form.recurso_judicial ?? ""}
                    onChange={(e) => u("recurso_judicial", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Implantação</Label>
                  <Input
                    value={form.implantacao_judicial ?? ""}
                    onChange={(e) => u("implantacao_judicial", e.target.value)}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>RPV</Label>
                  <Input value={form.rpv ?? ""} onChange={(e) => u("rpv", e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="financeiro" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Financeiro</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-[11px] text-muted-foreground">Honorários</p>
                  <p className="text-base font-semibold">
                    {(cliente.valor_honorarios ?? 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-[11px] text-muted-foreground">Faturado</p>
                  <p className="text-base font-semibold">
                    {(cliente.valor_faturamento ?? 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-[11px] text-muted-foreground">Pago</p>
                  <p className="text-base font-semibold">
                    {(cliente.valor_pagamentos ?? 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-muted/20">
                  <p className="text-[11px] text-muted-foreground">Status</p>
                  <Badge variant="outline" className="text-xs capitalize mt-0.5">
                    {cliente.status_financeiro ?? "pendente"}
                  </Badge>
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground -mt-2">
                Estes valores são calculados a partir dos lançamentos de faturamento abaixo — não
                são campos editáveis diretamente.
              </p>

              <Separator />

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Novo Lançamento
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                  <div>
                    <Label>Tipo</Label>
                    <Select
                      value={novoFat.tipo}
                      onValueChange={(v) => setNovoFat((p) => ({ ...p, tipo: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="honorario">Honorário</SelectItem>
                        <SelectItem value="rpv">RPV</SelectItem>
                        <SelectItem value="outro">Outro</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="lg:col-span-2">
                    <Label>Descrição</Label>
                    <Input
                      value={novoFat.descricao}
                      onChange={(e) => setNovoFat((p) => ({ ...p, descricao: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label>Valor (R$)</Label>
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={novoFat.valor || ""}
                      onChange={(e) =>
                        setNovoFat((p) => ({ ...p, valor: parseFloat(e.target.value) || 0 }))
                      }
                    />
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Select
                      value={novoFat.status}
                      onValueChange={(v) => setNovoFat((p) => ({ ...p, status: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pendente">Pendente</SelectItem>
                        <SelectItem value="pago">Pago</SelectItem>
                        <SelectItem value="atrasado">Atrasado</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button size="sm" onClick={handleAddFaturamento} className="gap-1.5">
                    <Plus className="h-3.5 w-3.5" />
                    Lançar
                  </Button>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Lançamentos
                </h4>
                {faturamentos.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-6">
                    Nenhum lançamento registrado
                  </p>
                ) : (
                  <div className="space-y-2">
                    {faturamentos.map((f) => (
                      <div
                        key={f.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-medium capitalize">{f.tipo}</span>
                          {f.descricao && (
                            <span className="text-muted-foreground ml-2 truncate">
                              {f.descricao}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="font-medium">
                            {Number(f.valor).toLocaleString("pt-BR", {
                              style: "currency",
                              currency: "BRL",
                            })}
                          </span>
                          <Badge variant="outline" className="text-[10px] capitalize">
                            {f.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documentos" className="mt-0">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Documentos & Checklist</CardTitle>
                <Button size="sm" variant="outline" className="gap-1.5">
                  <Plus className="h-3.5 w-3.5" />
                  Upload
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-6">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                  Checklist Obrigatório
                </h4>
                {SM_CHECKLIST_ITEMS.map((item) => {
                  const doc = documentos.find((d) => d.tipo === item.key);
                  return (
                    <div
                      key={item.key}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-muted/10"
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className={cn(
                            "w-2 h-2 rounded-full",
                            doc
                              ? "bg-emerald-500"
                              : item.obrigatorio
                                ? "bg-red-400"
                                : "bg-muted-foreground/30",
                          )}
                        />
                        <span className="text-sm">{item.label}</span>
                        {item.obrigatorio && (
                          <Badge variant="outline" className="text-[8px] h-4 px-1">
                            Obrigatório
                          </Badge>
                        )}
                      </div>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {doc ? doc.status : "pendente"}
                      </Badge>
                    </div>
                  );
                })}
              </div>
              {documentos.length > 0 && (
                <>
                  <Separator className="my-4" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                    Documentos Enviados
                  </h4>
                  <div className="space-y-2">
                    {documentos.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-muted/10"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{doc.nome}</span>
                        </div>
                        <Badge variant="outline" className="text-[10px] capitalize">
                          {doc.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="historico" className="mt-0">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-6">
                <Textarea
                  placeholder="Adicionar anotação..."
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
                <div className="text-center py-10 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-3 opacity-40" />
                  <p className="text-sm">Sem movimentações</p>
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
                        <p className="text-sm">{item.descricao}</p>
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
