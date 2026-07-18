import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ESTADOS_BR } from "@/lib/crm-types";
import { clienteBaseSchema, validate } from "@/lib/validators";

interface ClienteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
}

export function ClienteFormDialog({ open, onOpenChange, onSubmit }: ClienteFormDialogProps) {
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    whatsapp: "",
    email: "",
    cidade: "",
    estado: "",
    origem: "",
    campanha: "",
    responsavel: "",
    temperatura: "frio",
    observacoes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = validate(clienteBaseSchema, form);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    onSubmit(form);
    setForm({
      nome: "",
      cpf: "",
      telefone: "",
      whatsapp: "",
      email: "",
      cidade: "",
      estado: "",
      origem: "",
      campanha: "",
      responsavel: "",
      temperatura: "frio",
      observacoes: "",
    });
    onOpenChange(false);
  }

  function update(field: string, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Novo Cliente</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Dados Pessoais
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  value={form.nome}
                  onChange={(e) => update("nome", e.target.value)}
                  required
                />
                {errors.nome && <p className="text-xs text-destructive mt-1">{errors.nome}</p>}
              </div>
              <div>
                <Label htmlFor="cpf">CPF</Label>
                <Input id="cpf" value={form.cpf} onChange={(e) => update("cpf", e.target.value)} />
                {errors.cpf && <p className="text-xs text-destructive mt-1">{errors.cpf}</p>}
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input
                  id="telefone"
                  value={form.telefone}
                  onChange={(e) => update("telefone", e.target.value)}
                />
                {errors.telefone && (
                  <p className="text-xs text-destructive mt-1">{errors.telefone}</p>
                )}
              </div>
              <div>
                <Label htmlFor="whatsapp">WhatsApp</Label>
                <Input
                  id="whatsapp"
                  value={form.whatsapp}
                  onChange={(e) => update("whatsapp", e.target.value)}
                />
                {errors.whatsapp && (
                  <p className="text-xs text-destructive mt-1">{errors.whatsapp}</p>
                )}
              </div>
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                />
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
              </div>
              <div>
                <Label htmlFor="cidade">Cidade</Label>
                <Input
                  id="cidade"
                  value={form.cidade}
                  onChange={(e) => update("cidade", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="estado">Estado</Label>
                <Select value={form.estado} onValueChange={(v) => update("estado", v)}>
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
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Comercial
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label htmlFor="origem">Origem</Label>
                <Input
                  id="origem"
                  value={form.origem}
                  onChange={(e) => update("origem", e.target.value)}
                  placeholder="Ex: Instagram, Google..."
                />
              </div>
              <div>
                <Label htmlFor="campanha">Campanha</Label>
                <Input
                  id="campanha"
                  value={form.campanha}
                  onChange={(e) => update("campanha", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="responsavel">Responsável</Label>
                <Input
                  id="responsavel"
                  value={form.responsavel}
                  onChange={(e) => update("responsavel", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="temperatura">Temperatura</Label>
                <Select value={form.temperatura} onValueChange={(v) => update("temperatura", v)}>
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
            </div>
          </div>
          <div>
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              value={form.observacoes}
              onChange={(e) => update("observacoes", e.target.value)}
              rows={3}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Criar Cliente</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// backward compat
export { ClienteFormDialog as LeadFormDialog };
