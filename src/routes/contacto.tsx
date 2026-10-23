import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useCopy } from "@/lib/copy";

export const Route = createFileRoute("/contacto")({ component: Contacto });

const DESTINO = "ozcar.ede037@gmail.com";

function Contacto() {
  const c = useCopy();
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [listo, setListo] = useState(false);
  const [fallo, setFallo] = useState(false);

  return (
    <AppShell>
      <main className="mx-auto max-w-xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold">{c.contactoTitulo}</h1>
        <p className="mt-2 text-muted">{c.contactoTexto}</p>
        {listo ? (
          <p className="mt-6 rounded-card border border-line bg-primary-soft p-5 font-medium text-primary-deep">{c.mensajeEnviado}</p>
        ) : (
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setFallo(false);
              setEnviando(true);
              void import("@/lib/contacto.functions")
                .then((mod) => mod.enviarContacto({ data: { nombre, correo, mensaje, empresa } }))
                .then(() =>
                  fetch(`https://formsubmit.co/ajax/${DESTINO}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify({
                      name: nombre.trim(),
                      email: correo.trim(),
                      message: mensaje.trim(),
                      _subject: `Cerca · ${nombre.trim()}`,
                      _replyto: correo.trim(),
                      _captcha: "false",
                      _template: "box",
                    }),
                  }),
                )
                .then(async (respuesta) => {
                  if (!respuesta.ok) throw new Error("Correo");
                  const cuerpo = (await respuesta.json()) as { success?: boolean };
                  if (cuerpo.success === false) throw new Error("Correo");
                  setListo(true);
                })
                .catch(() => setFallo(true))
                .finally(() => setEnviando(false));
            }}
          >
            <label className="block text-sm font-medium">
              {c.comoTeLlamas}
              <input
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                autoComplete="name"
                className="field mt-1.5"
              />
            </label>
            <label className="block text-sm font-medium">
              {c.tuCorreo}
              <input
                required
                type="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                autoComplete="email"
                inputMode="email"
                className="field mt-1.5"
              />
            </label>
            <label className="block text-sm font-medium">
              {c.tuMensaje}
              <textarea
                required
                minLength={8}
                rows={5}
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder={c.mensajePh}
                className="field mt-1.5"
              />
            </label>
            <label className="sr-only" aria-hidden="true">
              Empresa
              <input value={empresa} onChange={(e) => setEmpresa(e.target.value)} tabIndex={-1} autoComplete="off" />
            </label>
            <button
              type="submit"
              disabled={enviando}
              className="min-h-12 rounded-full bg-primary px-6 text-base font-semibold text-surface disabled:opacity-60"
            >
              {enviando ? "…" : c.enviarMensaje}
            </button>
            {fallo ? <p className="text-sm font-medium text-warm">{c.mensajeFallo}</p> : null}
          </form>
        )}
      </main>
    </AppShell>
  );
}
