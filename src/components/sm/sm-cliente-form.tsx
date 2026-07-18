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
import { ESTADOS_BR, CATEGORIAS_SEGURADA } from "@/lib/crm-types";
import { clienteBaseSchema, validate } from "@/lib/validators";

interface SmClienteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Record<string, unknown>) => void;
}

export function SmClienteFormDialog({ open, onOpenChange, onSubmit }: SmClienteFormDialogProps) {
  const [form, setForm] = useState({
    nome: "",
    cpf: "",
    telefone: "",
    whatsapp: "",
    email: "",
    cidade: "",
    estado: "",
    categoria_segurada: "",
    tese: "",
    origem: "",
    campanha: "",
    responsavel: "",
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
      categoria_segurada: "",
      tese: "",
      origem: "",
      campanha: "",
      responsavel: "",
      observacoes: "",
    });
    onOpenChange(false);
  }

  function u(f: string, v: string) {
    setForm((p) => ({ ...p, [f]: v }));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">Nova Cliente SM</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Dados Pessoais
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <Label>Nome *</Label>
                <Input value={form.nome} onChange={(e) => u("nome", e.target.value)} required />
                {errors.nome && <p className="text-xs text-destructive mt-1">{errors.nome}</p>}
              </div>
              <div>
                <Label>CPF</Label>
                <Input value={form.cpf} onChange={(e) => u("cpf", e.target.value)} />
                {errors.cpf && <p className="text-xs text-destructive mt-1">{errors.cpf}</p>}
              </div>
              <div>
                <Label>Telefone</Label>
                <Input value={form.telefone} onChange={(e) => u("telefone", e.target.value)} />
                {errors.telefone && (
                  <p className="text-xs text-destructive mt-1">{errors.telefone}</p>
                )}
              </div>
              <div>
                <Label>WhatsApp</Label>
                <Input value={form.whatsapp} onChange={(e) => u("whatsapp", e.target.value)} />
                {errors.whatsapp && (
                  <p className="text-xs text-destructive mt-1">{errors.whatsapp}</p>
                )}
              </div>
              <div>
                <Label>E-mail</Label>
                <Input value={form.email} onChange={(e) => u("email", e.target.value)} />
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
              </div>
              <div>
                <Label>Cidade</Label>
                <Input value={form.cidade} onChange={(e) => u("cidade", e.target.value)} />
              </div>
              <div>
                <Label>Estado</Label>
                <Select value={form.estado} onValueChange={(v) => u("estado", v)}>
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
              Previdenciário & Comercial
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Categoria</Label>
                <Select
                  value={form.categoria_segurada}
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
                <Label>Tese</Label>
                <Input
                  value={form.tese}
                  onChange={(e) => u("tese", e.target.value)}
                  placeholder="Ex: SM Rural, SM MEI..."
                />
              </div>
              <div>
                <Label>Origem</Label>
                <Input value={form.origem} onChange={(e) => u("origem", e.target.value)} />
              </div>
              <div>
                <Label>Campanha</Label>
                <Input value={form.campanha} onChange={(e) => u("campanha", e.target.value)} />
              </div>
              <div>
                <Label>Responsável</Label>
                <Input
                  value={form.responsavel}
                  onChange={(e) => u("responsavel", e.target.value)}
                />
              </div>
            </div>
          </div>
          <div>
            <Label>Observações</Label>
            <Textarea
              value={form.observacoes}
              onChange={(e) => u("observacoes", e.target.value)}
              rows={2}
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
