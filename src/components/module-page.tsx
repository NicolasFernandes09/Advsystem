import { Construction, type LucideIcon } from "lucide-react";

interface ModulePageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
}

export function ModulePage({ title, description, icon: Icon = Construction }: ModulePageProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center p-10">
      <div className="flex max-w-lg flex-col items-center text-center">
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-muted/60">
          <Icon className="h-7 w-7 text-muted-foreground/70" />
        </div>
        <h1 className="font-heading text-3xl font-normal tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-primary/20 bg-primary/5 px-5 py-2.5 text-xs font-medium tracking-wide text-primary">
          <Construction className="h-3.5 w-3.5" />
          Módulo em construção
        </div>
      </div>
    </div>
  );
}
