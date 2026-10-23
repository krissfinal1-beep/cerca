import { Link, useRouterState } from "@tanstack/react-router";
import { Heart, Home, Plus, UserRound } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useCopy } from "@/lib/copy";
import { useCerca } from "@/lib/cerca";

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const c = useCopy();
  const { user, isPending } = useCurrentUserState();
  const idioma = useCerca((s) => s.idioma);
  const letraGrande = useCerca((s) => s.letraGrande);
  const setIdioma = useCerca((s) => s.setIdioma);
  const setLetraGrande = useCerca((s) => s.setLetraGrande);
  const avisos = useCerca((s) => s.avisos);
  const alertas = useCerca((s) => s.alertas);
  const cerrarAviso = useCerca((s) => s.cerrarAviso);
  const [saliendo, setSaliendo] = useState(false);
  const [salidaFallida, setSalidaFallida] = useState(false);
  const nav = [
    { to: "/", label: c.inicio, icon: Home },
    { to: "/solicitudes", label: c.solicitudes, icon: Heart },
    { to: "/publicar", label: c.publicar, icon: Plus },
    { to: "/perfil", label: c.perfil, icon: UserRound },
  ] as const;

  useEffect(() => {
    void useCerca.persist.rehydrate();
  }, []);

  useEffect(() => {
    if (isPending) return;
    void useCerca.getState().vincular(user?.id ?? null);
  }, [isPending, user?.id]);

  useEffect(() => {
    document.documentElement.lang = idioma === "eu" ? "eu" : "es";
    document.documentElement.classList.toggle("letra-grande", letraGrande);
  }, [idioma, letraGrande]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="shrink-0">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted md:flex">
            <a href="/#como" className="hover:text-ink">
              {c.como}
            </a>
            <Link to="/solicitudes" className="hover:text-ink">
              {c.solicitudes}
            </Link>
            <Link to="/contacto" className="hover:text-ink">
              {c.contacto}
            </Link>
            <Link to="/perfil" className="hover:text-ink">
              {c.miPerfil}
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {isPending ? (
              <span className="inline-block h-11 w-16 animate-pulse rounded-full bg-primary-soft" />
            ) : user ? (
              <button
                type="button"
                disabled={saliendo}
                onClick={() => {
                  setSalidaFallida(false);
                  setSaliendo(true);
                  void signOut("/login").catch(() => {
                    setSaliendo(false);
                    setSalidaFallida(true);
                  });
                }}
                className="min-h-11 rounded-full border border-line bg-surface px-3 text-sm font-semibold disabled:opacity-60"
              >
                {saliendo ? "…" : idioma === "eu" ? "Irten" : "Salir"}
              </button>
            ) : (
              <Link to="/login" search={{ siguiente: "/perfil" }} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-3 text-sm font-semibold">
                {idioma === "eu" ? "Sartu" : "Entrar"}
              </Link>
            )}
            <button
              type="button"
              onClick={() => setIdioma(idioma === "es" ? "eu" : "es")}
              className="min-h-11 rounded-full border border-line bg-surface px-3 text-sm font-semibold"
            >
              {idioma === "es" ? "EU" : "ES"}
            </button>
            <button
              type="button"
              aria-pressed={letraGrande}
              aria-label={letraGrande ? c.letraNormal : c.letraGrande}
              onClick={() => setLetraGrande(!letraGrande)}
              className={`min-h-11 rounded-full px-3 text-sm font-semibold ${
                letraGrande ? "bg-primary text-surface" : "border border-line bg-surface"
              }`}
            >
              <span className="sm:hidden">Aa</span>
              <span className="hidden sm:inline">{letraGrande ? c.letraNormal : c.letraGrande}</span>
            </button>
            <Link
              to="/publicar"
              className="hidden min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-surface transition hover:bg-primary-deep md:inline-flex"
            >
              {c.publicarSolicitud}
            </Link>
          </div>
        </div>
        {salidaFallida ? (
          <p className="mx-auto max-w-6xl px-4 pb-2 text-sm font-medium text-warm">
            {idioma === "eu" ? "Ezin izan da saioa itxi. Saiatu berriro." : "No se pudo cerrar la sesión. Pulsa Salir otra vez."}
          </p>
        ) : null}
      </header>
      {user && alertas
        ? avisos.map((aviso) => (
            <div key={aviso.id} className="border-b border-warm/30 bg-warm-soft">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
                <p className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-warm">{c.avisoNuevo}</span>
                  <span className="text-sm">
                    {aviso.titulo} · {aviso.zona}
                  </span>
                </p>
                <Link
                  to="/solicitud/$id"
                  params={{ id: aviso.solicitudId }}
                  onClick={() => void cerrarAviso(aviso.id)}
                  className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold text-surface"
                >
                  {c.avisoVer}
                </Link>
                <button
                  type="button"
                  onClick={() => void cerrarAviso(aviso.id)}
                  className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-semibold"
                >
                  {c.avisoCerrar}
                </button>
              </div>
            </div>
          ))
        : null}
      <div className="flex-1 pb-24 md:pb-0">{children}</div>
      <footer className="mt-16 bg-ink text-surface">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8">
          <div>
            <Logo light />
            <p className="mt-2 text-sm text-primary-soft">{c.comunidad}</p>
          </div>
          <Link to="/contacto" className="min-h-11 text-sm font-semibold text-surface">
            {c.contacto}
          </Link>
        </div>
      </footer>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface md:hidden">
        <ul className="grid grid-cols-4">
          {nav.map((item) => {
            const active = item.to === "/" ? path === "/" : path.startsWith(item.to);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                    active ? "text-primary-deep" : "text-muted"
                  }`}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}