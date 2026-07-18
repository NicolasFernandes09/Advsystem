import {
  LayoutDashboard, Calendar, Bell, Activity,
  Users, GitBranch, Headphones, PhoneCall, FileSignature, HeartHandshake, UserRoundX,
  Baby, UserCheck, FileStack, Search, AlertTriangle, XCircle, Gavel, Receipt, BarChart3, TrendingUp, BookOpen, Target,
  Users2, Gauge, Trophy, Medal, ListTodo, Palmtree, CalendarOff, Percent,
  Megaphone, MapPin, PieChart, MousePointerClick, DollarSign, Funnel,
  FileText, Scale, FileUp, FolderOpen, FileClock,
  Bot, ScanLine, Briefcase, PenTool, BookMarked,
  Settings, Shield, Plug, Key, Tag, CircleDot, Table,
  type LucideIcon,
} from "lucide-react";

export interface SidebarItem {
  title: string;
  url: string;
  icon: LucideIcon;
}

export interface SidebarGroup {
  label: string;
  items: SidebarItem[];
}

export const sidebarGroups: SidebarGroup[] = [
  {
    label: "Dashboard",
    items: [
      { title: "Visão Geral", url: "/dashboard", icon: LayoutDashboard },
      { title: "Agenda", url: "/agenda", icon: Calendar },
      { title: "Notificações", url: "/notificacoes", icon: Bell },
      { title: "Atividades Recentes", url: "/atividades", icon: Activity },
    ],
  },
  {
    label: "CRM Comercial",
    items: [
      { title: "Leads", url: "/leads", icon: Users },
      { title: "Pipeline Comercial", url: "/pipeline", icon: GitBranch },
      { title: "Atendimento", url: "/atendimento", icon: Headphones },
      { title: "Follow-up", url: "/followup", icon: PhoneCall },
      { title: "Contratos", url: "/contratos", icon: FileSignature },
      { title: "Pós-venda", url: "/pos-venda", icon: HeartHandshake },
      { title: "Recuperação de Leads", url: "/recuperacao-leads", icon: UserRoundX },
    ],
  },
  {
    label: "Salário-Maternidade",
    items: [
      { title: "Dashboard SM", url: "/sm-dashboard", icon: Baby },
      { title: "Clientes", url: "/sm-clientes", icon: UserCheck },
      { title: "Protocolos", url: "/sm-protocolos", icon: FileStack },
      { title: "Em Análise", url: "/sm-analise", icon: Search },
      { title: "Exigências", url: "/sm-exigencias", icon: AlertTriangle },
      { title: "Indeferidos", url: "/sm-indeferidos", icon: XCircle },
      { title: "Recursos", url: "/sm-recursos", icon: Gavel },
      { title: "Judicial", url: "/sm-judicial", icon: Scale },
      { title: "Faturados", url: "/sm-faturados", icon: Receipt },
      { title: "Cohort", url: "/sm-cohort", icon: BarChart3 },
      { title: "Métricas", url: "/sm-metricas", icon: TrendingUp },
      { title: "Gestão de Teses", url: "/sm-teses", icon: BookOpen },
    ],
  },
  {
    label: "Equipe",
    items: [
      { title: "Colaboradores", url: "/colaboradores", icon: Users2 },
      { title: "Produtividade", url: "/produtividade", icon: Gauge },
      { title: "Metas", url: "/metas", icon: Target },
      { title: "Ranking", url: "/ranking", icon: Medal },
      { title: "Tarefas", url: "/tarefas", icon: ListTodo },
      { title: "Férias", url: "/ferias", icon: Palmtree },
      { title: "Folgas", url: "/folgas", icon: CalendarOff },
      { title: "Comissões", url: "/comissoes", icon: Percent },
    ],
  },
  {
    label: "Marketing",
    items: [
      { title: "Campanhas", url: "/campanhas", icon: Megaphone },
      { title: "Leads por Origem", url: "/leads-origem", icon: MapPin },
      { title: "Meta Ads", url: "/meta-ads", icon: PieChart },
      { title: "Google Ads", url: "/google-ads", icon: MousePointerClick },
      { title: "ROI", url: "/roi", icon: DollarSign },
      { title: "Funil", url: "/funil", icon: Funnel },
    ],
  },
  {
    label: "Documentos",
    items: [
      { title: "Contratos", url: "/doc-contratos", icon: FileText },
      { title: "Procurações", url: "/procuracoes", icon: FileSignature },
      { title: "Modelos", url: "/modelos", icon: FolderOpen },
      { title: "Uploads", url: "/uploads", icon: FileUp },
      { title: "Docs Pendentes", url: "/docs-pendentes", icon: FileClock },
    ],
  },
  {
    label: "IA Jurídica",
    items: [
      { title: "Assistente Previdenciário", url: "/ia-previdenciario", icon: Bot },
      { title: "Análise de CNIS", url: "/ia-cnis", icon: ScanLine },
      { title: "Resumo de Processos", url: "/ia-resumo", icon: Briefcase },
      { title: "Gerador de Petições", url: "/ia-peticoes", icon: PenTool },
      { title: "Jurisprudência IA", url: "/ia-jurisprudencia", icon: BookMarked },
    ],
  },
  {
    label: "Configurações",
    items: [
      { title: "Usuários", url: "/config-usuarios", icon: Settings },
      { title: "Permissões", url: "/config-permissoes", icon: Shield },
      { title: "Integrações", url: "/config-integracoes", icon: Plug },
      { title: "APIs", url: "/config-apis", icon: Key },
      { title: "Tags", url: "/config-tags", icon: Tag },
      { title: "Status", url: "/config-status", icon: CircleDot },
      { title: "Tabelas Auxiliares", url: "/config-tabelas", icon: Table },
    ],
  },
];
