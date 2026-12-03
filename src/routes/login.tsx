import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { AppShell } from "@/components/app-shell";
import { authClient } from "@/lib/auth/client";
import { useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/login")({
  validateSearch: (search: Record<string, unknown>) => ({
    siguiente: typeof search.siguiente === "string" && search.siguiente.startsWith("/") ? search.siguiente : "/perfil",
  }),
  component: Login,
});

function Login() {
  const eu = useIdioma() === "eu";
  const { siguiente } = Route.useSearch();
  const [nuevo, setNuevo] = useState(true);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ver, setVer] = useState(true);
  const [error, setError] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function entrarGoogle() {
    setError("");
    setOcupado(true);
    try {
      const res = await fetch("/api/auth/sign-in/social", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: "google",
          callbackURL: siguiente,
          errorCallbackURL: "/login",
        }),
      });
      const data = (await res.json()) as { url?: string };
      if (!res.ok || !data.url) {
        setError(eu ? "Ezin izan da Google ireki. Saiatu berriro." : "No se ha podido abrir Google. Prueba otra vez.");
        setOcupado(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError(eu ? "Ezin izan da Google ireki. Saiatu berriro." : "No se ha podido abrir Google. Prueba otra vez.");
      setOcupado(false);
    }
  }

  async function entrarCon(providerId: string) {
    setError("");
    setOcupado(true);
    try {
      const res = await fetch("/api/auth/sign-in/oauth2", {
        method: "POST",
        credentials: "include",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          providerId,
          callbackURL: siguiente,
          errorCallbackURL: "/login",
        }),
      });
      const data = (await res.json()) as { url?: string };
      if (!res.ok || !data.url) {
        setError(eu ? "Ezin izan da ireki. Saiatu berriro." : "No se ha podido abrir. Prueba otra vez.");
        setOcupado(false);
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError(eu ? "Ezin izan da ireki. Saiatu berriro." : "No se ha podido abrir. Prueba otra vez.");
      setOcupado(false);
    }
  }
  async function enviar(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError(eu ? "Pasahitzak 8 letra edo zenbaki behar ditu." : "La contraseña necesita 8 letras o números.");
      return;
    }
    if (nuevo && nombre.trim().length < 2) {
      setError(eu ? "Idatzi zure izena." : "Escribe cómo te llamas.");
      return;
    }
    setOcupado(true);
    const resultado = nuevo
      ? await authClient.signUp.email({ email: email.trim(), password, name: nombre.trim(), callbackURL: siguiente })
      : await authClient.signIn.email({ email: email.trim(), password, callbackURL: siguiente });
    setOcupado(false);
    if (resultado.error) {
      setError(
        eu
          ? "Ezin izan dugu sartu. Begiratu posta eta pasahitza, edo saiatu Google-rekin."
          : "No hemos podido entrar. Revisa el correo y la contraseña, o prueba con Google.",
      );
      return;
    }
    window.location.assign(siguiente);
  }

  return (
    <AppShell>
      <main className="mx-auto max-w-md px-4 py-8">
        <h1 className="font-display text-3xl font-semibold">
          {eu ? "Sartu laguntzeko" : "Entra para ayudar"}
        </h1>
        <p className="mt-3 text-muted">
          {eu
            ? "Eskaera bat argitaratzeko edo onartzeko, nor zaren jakin behar dugu. Ez dugu nortasun agiririk edo SMSrik eskatzen."
            : "Para publicar o aceptar una ayuda necesitamos saber quién eres. No pedimos el DNI ni un código por SMS."}
        </p>
        <button
          type="button"
          disabled={ocupado}
          onClick={() => void entrarGoogle()}
          className="mt-6 min-h-14 w-full rounded-full bg-primary px-5 text-base font-semibold text-surface hover:bg-primary-deep disabled:opacity-60"
        >
          {ocupado ? (eu ? "Irekitzen…" : "Abriendo…") : eu ? "Sartu Google-rekin" : "Entrar con Google"}
        </button>
        <p className="mt-2 text-sm text-muted">
          {eu
            ? "Mugikorreko kontua da. Ez duzu pasahitz berririk asmatu behar."
            : "Es la cuenta que ya tienes en el móvil. No hace falta inventar otra contraseña."}
        </p>
        <button
          type="button"
          onClick={() => void entrarCon("grok-x")}
          className="mt-3 min-h-11 w-full rounded-full border border-line bg-surface px-5 text-sm font-semibold"
        >
          {eu ? "Edo X-rekin" : "O entrar con X"}
        </button>

        <form className="mt-8 space-y-4 rounded-card border border-line bg-surface p-5" onSubmit={(e) => void enviar(e)}>
          <div className="flex gap-2">
            <button type="button" onClick={() => setNuevo(true)} className={`min-h-11 flex-1 rounded-full text-sm font-semibold ${nuevo ? "bg-ink text-surface" : "border border-line"}`}>
              {eu ? "Berria naiz" : "Soy nuevo"}
            </button>
            <button type="button" onClick={() => setNuevo(false)} className={`min-h-11 flex-1 rounded-full text-sm font-semibold ${!nuevo ? "bg-ink text-surface" : "border border-line"}`}>
              {eu ? "Badut kontua" : "Ya tengo cuenta"}
            </button>
          </div>
          {nuevo ? (
            <label className="block text-sm font-medium">
              {eu ? "Nola deitzen zara" : "Cómo te llamas"}
              <input required value={nombre} onChange={(e) => setNombre(e.target.value)} className="field mt-1.5" autoComplete="name" />
            </label>
          ) : null}
          <label className="block text-sm font-medium">
            {eu ? "Posta elektronikoa" : "Correo electrónico"}
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="field mt-1.5" autoComplete="email" />
          </label>
          <label className="block text-sm font-medium">
            {eu ? "Pasahitza" : "Contraseña"}
            <input
              required
              type={ver ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="field mt-1.5"
              autoComplete={nuevo ? "new-password" : "current-password"}
            />
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={ver} onChange={(e) => setVer(e.target.checked)} />
            {eu ? "Pasahitza ikusi idazten dudan bitartean" : "Ver la contraseña mientras la escribo"}
          </label>
          {error ? <p className="text-sm font-medium text-warm">{error}</p> : null}
          <button type="submit" disabled={ocupado} className="min-h-12 w-full rounded-full bg-ink font-semibold text-surface disabled:opacity-60">
            {ocupado ? "…" : nuevo ? (eu ? "Kontua sortu" : "Crear cuenta") : eu ? "Sartu" : "Entrar"}
          </button>
        </form>
        <p className="mt-4 text-sm text-muted">
          <Link to="/solicitudes" className="font-semibold text-primary-deep">
            {eu ? "Mapa sartu gabe ikusi" : "Ver el mapa sin entrar"}
          </Link>
        </p>
      </main>
    </AppShell>
  );
}
