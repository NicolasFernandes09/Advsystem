import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Search, Star, Clock, Zap } from "lucide-react";
import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { sidebarGroups, type SidebarItem } from "@/lib/sidebar-items";
import { cn } from "@/lib/utils";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import logoSrc from "@/assets/logo.png";

const FAVORITES_KEY = "sidebar_favorites";
const RECENT_KEY = "sidebar_recent";
const MAX_RECENT = 5;

function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const toggle = useCallback((url: string) => {
    setFavorites((prev) => {
      const next = prev.includes(url) ? prev.filter((u) => u !== url) : [...prev, url];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { favorites, toggle };
}

function useRecentAccess(currentPath: string) {
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!currentPath || currentPath === "/login") return;
    setRecent((prev) => {
      const next = [currentPath, ...prev.filter((u) => u !== currentPath)].slice(0, MAX_RECENT);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, [currentPath]);

  return recent;
}

const allItems: SidebarItem[] = sidebarGroups.flatMap((g) => g.items);

function findItem(url: string): SidebarItem | undefined {
  return allItems.find((i) => i.url === url);
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const currentPath = useRouterState({ select: (s) => s.location.pathname });
  const { favorites, toggle: toggleFavorite } = useFavorites();
  const recent = useRecentAccess(currentPath);
  const [search, setSearch] = useState("");

  const filteredGroups = useMemo(() => {
    if (!search.trim()) return sidebarGroups;
    const q = search.toLowerCase();
    return sidebarGroups
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.title.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [search]);

  const favoriteItems = useMemo(
    () => favorites.map(findItem).filter(Boolean) as SidebarItem[],
    [favorites],
  );

  const recentItems = useMemo(
    () =>
      recent
        .filter((url) => !favorites.includes(url))
        .map(findItem)
        .filter(Boolean) as SidebarItem[],
    [recent, favorites],
  );

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      {/* ── Logo ── */}
      <SidebarHeader className="px-4 py-5 border-b border-sidebar-border/40">
        <Link to="/dashboard" className="flex items-center gap-3">
          {collapsed ? (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-accent border border-sidebar-border">
              <span className="text-[10px] font-light tracking-[0.15em] text-sidebar-primary font-heading">
                R
              </span>
            </div>
          ) : (
            <img
              src={logoSrc}
              alt="Raissa dos Reis Tavares Advocacia"
              className="h-11 w-auto object-contain brightness-0 invert opacity-85"
            />
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2 py-2">
        {/* ── Search ── */}
        {!collapsed && (
          <div className="px-2 pb-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sidebar-foreground/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar módulo..."
                className="w-full h-8 rounded-md bg-sidebar-accent/60 border border-sidebar-border/50 pl-8 pr-3 text-xs text-sidebar-foreground placeholder:text-sidebar-foreground/30 focus:outline-none focus:border-sidebar-primary/50 transition-colors"
              />
            </div>
          </div>
        )}

        {/* ── Quick shortcuts (collapsed) ── */}
        {collapsed && (
          <SidebarGroup>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Buscar">
                  <button onClick={() => {}}>
                    <Search className="h-4 w-4" />
                  </button>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
        )}

        {/* ── Favorites ── */}
        {!search && favoriteItems.length > 0 && (
          <QuickSection
            label="Favoritos"
            icon={Star}
            items={favoriteItems}
            currentPath={currentPath}
            collapsed={collapsed}
            onToggleFavorite={toggleFavorite}
            favorites={favorites}
          />
        )}

        {/* ── Recent ── */}
        {!search && recentItems.length > 0 && !collapsed && (
          <QuickSection
            label="Recentes"
            icon={Clock}
            items={recentItems.slice(0, 3)}
            currentPath={currentPath}
            collapsed={collapsed}
            onToggleFavorite={toggleFavorite}
            favorites={favorites}
          />
        )}

        {/* ── Separator ── */}
        {!search && (favoriteItems.length > 0 || recentItems.length > 0) && !collapsed && (
          <div className="mx-4 my-1 h-px bg-sidebar-border/30" />
        )}

        {/* ── Main Navigation ── */}
        {filteredGroups.map((group) => (
          <SidebarGroupCollapsible
            key={group.label}
            group={group}
            collapsed={collapsed}
            currentPath={currentPath}
            onToggleFavorite={toggleFavorite}
            favorites={favorites}
          />
        ))}

        {search && filteredGroups.length === 0 && (
          <div className="px-4 py-8 text-center">
            <p className="text-xs text-sidebar-foreground/30">Nenhum módulo encontrado</p>
          </div>
        )}
      </SidebarContent>

      {/* ── Footer ── */}
      {!collapsed && (
        <SidebarFooter className="px-4 py-3 border-t border-sidebar-border/30">
          <div className="flex items-center gap-2 text-sidebar-foreground/25">
            <Zap className="h-3 w-3" />
            <span className="text-[10px] tracking-[0.1em] uppercase">Raissa Advocacia</span>
          </div>
        </SidebarFooter>
      )}
    </Sidebar>
  );
}

/* ── Quick Section (Favorites / Recent) ── */
function QuickSection({
  label,
  icon: Icon,
  items,
  currentPath,
  collapsed,
  onToggleFavorite,
  favorites,
}: {
  label: string;
  icon: typeof Star;
  items: SidebarItem[];
  currentPath: string;
  collapsed: boolean;
  onToggleFavorite: (url: string) => void;
  favorites: string[];
}) {
  if (collapsed) {
    return (
      <SidebarGroup>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild isActive={currentPath === item.url} tooltip={item.title}>
                <Link to={item.url}>
                  <item.icon className="h-4 w-4" />
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    );
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-[9px] uppercase tracking-[0.2em] text-sidebar-foreground/25 flex items-center gap-1.5">
        <Icon className="h-3 w-3" />
        {label}
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <NavItem
              key={item.url}
              item={item}
              currentPath={currentPath}
              onToggleFavorite={onToggleFavorite}
              isFavorite={favorites.includes(item.url)}
            />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

/* ── Collapsible Group ── */
function SidebarGroupCollapsible({
  group,
  collapsed,
  currentPath,
  onToggleFavorite,
  favorites,
}: {
  group: (typeof sidebarGroups)[0];
  collapsed: boolean;
  currentPath: string;
  onToggleFavorite: (url: string) => void;
  favorites: string[];
}) {
  const isActive = group.items.some((item) => currentPath === item.url);
  const [open, setOpen] = useState(isActive);

  if (collapsed) {
    return (
      <SidebarGroup>
        <SidebarMenu>
          {group.items.map((item) => (
            <SidebarMenuItem key={item.url}>
              <SidebarMenuButton asChild isActive={currentPath === item.url} tooltip={item.title}>
                <Link to={item.url}>
                  <item.icon className="h-4 w-4" />
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroup>
    );
  }

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <SidebarGroup>
        <CollapsibleTrigger asChild>
          <SidebarGroupLabel className="cursor-pointer select-none justify-between pr-2 text-[9px] uppercase tracking-[0.2em] text-sidebar-foreground/30 hover:text-sidebar-foreground/55 transition-colors duration-300">
            {group.label}
            <ChevronDown
              className={cn(
                "h-3 w-3 transition-transform duration-300 ease-out",
                open && "rotate-180",
              )}
            />
          </SidebarGroupLabel>
        </CollapsibleTrigger>
        <CollapsibleContent className="animate-in slide-in-from-top-1 duration-200">
          <SidebarGroupContent>
            <SidebarMenu>
              {group.items.map((item) => (
                <NavItem
                  key={item.url}
                  item={item}
                  currentPath={currentPath}
                  onToggleFavorite={onToggleFavorite}
                  isFavorite={favorites.includes(item.url)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

/* ── Single Nav Item ── */
function NavItem({
  item,
  currentPath,
  onToggleFavorite,
  isFavorite,
}: {
  item: SidebarItem;
  currentPath: string;
  onToggleFavorite: (url: string) => void;
  isFavorite: boolean;
}) {
  const active = currentPath === item.url;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active}>
        <Link to={item.url} className="group/item flex items-center gap-2.5 relative">
          <item.icon
            className={cn(
              "h-4 w-4 transition-colors duration-200",
              active ? "text-sidebar-primary" : "opacity-50 group-hover/item:opacity-80",
            )}
          />
          <span
            className={cn(
              "text-[13px] tracking-wide transition-colors duration-200",
              active ? "font-medium text-sidebar-primary" : "font-light",
            )}
          >
            {item.title}
          </span>
          {active && (
            <span className="absolute left-[-12px] top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-sidebar-primary" />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(item.url);
            }}
            className={cn(
              "ml-auto opacity-0 group-hover/item:opacity-100 transition-all duration-200 hover:scale-110",
              isFavorite && "opacity-100",
            )}
          >
            <Star
              className={cn(
                "h-3 w-3 transition-colors duration-200",
                isFavorite
                  ? "fill-sidebar-primary text-sidebar-primary"
                  : "text-sidebar-foreground/30 hover:text-sidebar-primary/60",
              )}
            />
          </button>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
