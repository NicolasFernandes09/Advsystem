import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { QueryClientProvider } from "@tanstack/react-query";

import appCss from "../styles.css?url";
import { AuthProvider } from "@/hooks/use-auth";
import { queryClient } from "@/lib/query-client";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // Meta-tag CSP: mitigação parcial. `frame-ancestors` é ignorado pelos
      // browsers quando definido via <meta> (só funciona como header HTTP);
      // script-src precisa de 'unsafe-inline' porque o TanStack Start
      // injeta scripts inline de hidratação/scroll-restoration sem nonce —
      // confirmado inspecionando o HTML servido pelo dev server. Reduz
      // superfície de XSS via origem externa, mas não é proteção completa
      // contra inline script injection. Ver SECURITY.md.
      {
        httpEquiv: "Content-Security-Policy",
        content:
          "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co; object-src 'none'; base-uri 'self'; form-action 'self';",
      },
      { title: "Raissa dos Reis Tavares — Advocacia" },
      { name: "description", content: "Sistema interno — Raissa dos Reis Tavares Advocacia" },
      { property: "og:title", content: "Raissa dos Reis Tavares — Advocacia" },
      { name: "twitter:title", content: "Raissa dos Reis Tavares — Advocacia" },
      {
        property: "og:description",
        content: "Sistema interno — Raissa dos Reis Tavares Advocacia",
      },
      {
        name: "twitter:description",
        content: "Sistema interno — Raissa dos Reis Tavares Advocacia",
      },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ac0f99c9-bf82-40b7-bcb7-a6fbdcd66d28/id-preview-c6777705--bd7a1ed1-4b6a-4de9-9010-8068c991563f.lovable.app-1777700967678.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ac0f99c9-bf82-40b7-bcb7-a6fbdcd66d28/id-preview-c6777705--bd7a1ed1-4b6a-4de9-9010-8068c991563f.lovable.app-1777700967678.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=Inter:wght@300;400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-heading text-7xl font-light text-foreground">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">Página não encontrada.</p>
        <a
          href="/"
          className="mt-6 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-[#9F722A]"
        >
          Voltar ao início
        </a>
      </div>
    </div>
  ),
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    </QueryClientProvider>
  );
}
