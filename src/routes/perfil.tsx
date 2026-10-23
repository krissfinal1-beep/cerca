import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { MunicipioSelect } from "@/components/municipio-select";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { LUGARES, etiquetaEstado, telefonoVisible, textoHorario, useCerca, type DiasLibre } from "@/lib/cerca";
import { fotoSegura, leerFoto } from "@/lib/foto";
import { dondeEstoy, puebloCercano, type Punto } from "@/lib/geo";
import { useCopy, useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/perfil")({ component: Perfil });

function Perfil() {
  const { user, isPending } = useCurrentUserState();
  const c = useCopy();
  if (isPending) {
    return (
      <AppShell>
        <main className="mx-auto max-w-2xl px-4 py-16 text-muted">{c.perfilTitulo}</main>
      </AppShell>
    );
  }
  if (!user) return <RedirectToSignIn />;
  return <Ficha correo={user.primaryEmail} />;
}

function Ficha({ correo }: { correo: string | null }) {
  const nombre = useCerca((s) => s.nombre);
  const zona = useCerca((s) => s.zona);
  const frase = useCerca((s) => s.frase);
  const telefono = useCerca((s) => s.telefono);
  const foto = useCerca((s) => s.foto);
  const disponible = useCerca((s) => s.disponible);
  const desde = useCerca((s) => s.desde);
  const hasta = useCerca((s) => s.hasta);
  const dias = useCerca((s) => s.dias);
  const setPerfil = useCerca((s) => s.setPerfil);
  const setVoluntario = useCerca((s) => s.setVoluntario);
  const alertas = useCerca((s) => s.alertas);
  const setAlertas = useCerca((s) => s.setAlertas);
  const solicitudes = useCerca((s) => s.solicitudes);
  const c = useCopy();
  const idioma = useIdioma();
  const [draftNombre, setDraftNombre] = useState(nombre);
  const [draftZona, setDraftZona] = useState(zona);
  const [draftFrase, setDraftFrase] = useState(frase);
  const [draftTelefono, setDraftTelefono] = useState(telefonoVisible(telefono));
  const [draftFoto, setDraftFoto] = useState(fotoSegura(foto));
  const [draftDisponible, setDraftDisponible] = useState(disponible);
  const [draftDesde, setDraftDesde] = useState(desde || "14:00");
  const [draftHasta, setDraftHasta] = useState(hasta || "18:00");
  const [draftDias, setDraftDias] = useState<DiasLibre>(dias || "hoy");
  const [punto, setPunto] = useState<Punto | null>(null);
  const [buscandoPunto, setBuscandoPunto] = useState(false);
  const [avisoPunto, setAvisoPunto] = useState<"si" | "no" | "">("");
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (nombre) setDraftNombre((prev) => prev.trim() || nombre);
  }, [nombre]);

  useEffect(() => {
    if (telefono) setDraftTelefono((prev) => prev || telefonoVisible(telefono));
  }, [telefono]);

  useEffect(() => {
    setDraftFoto(fotoSegura(foto));
    setDraftDisponible(disponible);
    if (desde) setDraftDesde(desde);
    if (hasta) setDraftHasta(hasta);
    if (dias) setDraftDias(dias);
  }, [foto, disponible, desde, hasta, dias]);

  const mias = solicitudes.filter((s) => s.mia);
  const ayudas = solicitudes.filter((s) => s.mensajes.some((m) => m.propio) && !s.mia);
  const hechas = solicitudes.filter((s) => s.ayudante && s.ayudante === (nombre.trim() || "Vecino") && s.estado === "hecha").length;

  return (
    <AppShell>
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold">{c.perfilTitulo}</h1>
        {correo ? <p className="mt-1 text-sm text-muted">{correo}</p> : null}
        <p className="mt-2 text-muted">{c.perfilTexto}</p>
        <p className="mt-3 text-sm font-medium text-primary-deep">
          {c.hechasCuenta}: {hechas}
        </p>

        <div className="mt-6 flex items-center justify-between gap-4 rounded-card border border-line bg-surface p-5">
          <div>
            <p className="font-semibold">{c.alertas}</p>
            <p className="mt-1 text-sm text-muted">{c.alertasTexto}</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={alertas}
            onClick={() => void setAlertas(!alertas)}
            className={`min-h-12 shrink-0 rounded-full px-4 text-sm font-semibold ${alertas ? "bg-primary text-surface" : "border border-line bg-canvas"}`}
          >
            {alertas ? c.alertasOn : c.alertasOff}
          </button>
        </div>

        <form
          className="mt-6 rounded-card border border-line bg-surface p-5"
          onSubmit={(e) => {
            e.preventDefault();
            void (async () => {
              const usado = draftDisponible ? (punto ?? (await dondeEstoy())) : null;
              let zona = draftZona;
              if (usado && !punto) {
                const pueblo = puebloCercano(usado.lat, usado.lng);
                if (pueblo) zona = pueblo.nombre;
              }
              await setPerfil(draftNombre, zona, draftFrase, draftTelefono);
              await setVoluntario({
                foto: draftFoto,
                disponible: draftDisponible,
                desde: draftDesde,
                hasta: draftHasta,
                dias: draftDias,
                lat: usado?.lat ?? null,
                lng: usado?.lng ?? null,
              });
              setOk(true);
            })();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">
              {c.comoTeLlamas}
              <input
                value={draftNombre}
                onChange={(e) => {
                  setDraftNombre(e.target.value);
                  setOk(false);
                }}
                placeholder="Ana"
                className="field mt-1.5"
              />
            </label>
            <label className="text-sm font-medium">
              {c.tuPueblo}
              <div className="mt-1.5">
                <MunicipioSelect
                  por="nombre"
                  value={LUGARES.some((lugar) => lugar.nombre === draftZona) ? draftZona : "Portugalete"}
                  onChange={(valor) => {
                    setDraftZona(valor);
                    setOk(false);
                  }}
                />
              </div>
            </label>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            {fotoSegura(draftFoto) ? (
              <img src={fotoSegura(draftFoto)} alt="" className="size-20 rounded-full object-cover" />
            ) : (
              <span className="grid size-20 place-items-center rounded-full bg-primary-soft text-2xl font-semibold text-primary-deep">
                {(draftNombre || "C").slice(0, 1).toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-sm font-medium">{c.tuFoto}</p>
              <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-primary px-4 text-sm font-semibold text-surface">
                {c.ponerFoto}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    void leerFoto(file).then((data) => {
                      setDraftFoto(data);
                      setOk(false);
                    });
                  }}
                />
              </label>
              {draftFoto ? (
                <button
                  type="button"
                  onClick={() => {
                    setDraftFoto("");
                    setOk(false);
                  }}
                  className="ml-2 min-h-11 rounded-full border border-line px-4 text-sm font-semibold"
                >
                  {c.quitarFoto}
                </button>
              ) : null}
              <p className="mt-1 text-xs text-muted">{c.fotoAviso}</p>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-paper p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-semibold">{c.disponibilidad}</p>
                <p className="mt-1 text-sm text-muted">{c.disponibilidadTexto}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draftDisponible}
                onClick={() => {
                  const siguiente = !draftDisponible;
                  setDraftDisponible(siguiente);
                  setOk(false);
                  if (!siguiente || punto) return;
                  setBuscandoPunto(true);
                  void dondeEstoy().then((marcado) => {
                    setBuscandoPunto(false);
                    if (!marcado) {
                      setAvisoPunto("no");
                      return;
                    }
                    setPunto(marcado);
                    setAvisoPunto("si");
                    const pueblo = puebloCercano(marcado.lat, marcado.lng);
                    if (pueblo) setDraftZona(pueblo.nombre);
                  });
                }}
                className={`min-h-12 shrink-0 rounded-full px-4 text-sm font-semibold ${draftDisponible ? "bg-primary text-surface" : "border border-line bg-surface"}`}
              >
                {draftDisponible ? c.disponibleOn : c.disponibleOff}
              </button>
            </div>
            {draftDisponible ? (
              <>
                <button
                  type="button"
                  disabled={buscandoPunto}
                  onClick={() => {
                    setBuscandoPunto(true);
                    void dondeEstoy().then((marcado) => {
                      setBuscandoPunto(false);
                      setOk(false);
                      if (!marcado) {
                        setAvisoPunto("no");
                        return;
                      }
                      setPunto(marcado);
                      setAvisoPunto("si");
                      const pueblo = puebloCercano(marcado.lat, marcado.lng);
                      if (pueblo) setDraftZona(pueblo.nombre);
                    });
                  }}
                  className="mt-4 min-h-11 rounded-full border border-primary bg-surface px-4 text-sm font-semibold text-primary-deep disabled:opacity-60"
                >
                  {buscandoPunto ? c.buscandoPunto : c.marcarPunto}
                </button>
                <p className="mt-1 text-xs text-muted">
                  {avisoPunto === "si" ? c.puntoListo : avisoPunto === "no" ? c.puntoNo : c.puntoAviso}
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <label className="text-sm font-medium">
                    {c.queDias}
                    <select
                      value={draftDias}
                      onChange={(e) => {
                        setDraftDias(e.target.value as DiasLibre);
                        setOk(false);
                      }}
                      className="field mt-1.5"
                    >
                      <option value="hoy">{c.diasHoy}</option>
                      <option value="diario">{c.diasDiario}</option>
                      <option value="semana">{c.diasSemana}</option>
                      <option value="finde">{c.diasFinde}</option>
                    </select>
                  </label>
                  <label className="text-sm font-medium">
                    {c.desdeHora}
                    <input
                      type="time"
                      value={draftDesde}
                      onChange={(e) => {
                        setDraftDesde(e.target.value);
                        setOk(false);
                      }}
                      className="field mt-1.5"
                    />
                  </label>
                  <label className="text-sm font-medium">
                    {c.hastaHora}
                    <input
                      type="time"
                      value={draftHasta}
                      onChange={(e) => {
                        setDraftHasta(e.target.value);
                        setOk(false);
                      }}
                      className="field mt-1.5"
                    />
                  </label>
                </div>
                <p className="mt-3 text-sm font-medium text-primary-deep">
                  {textoHorario(draftDias, draftDesde, draftHasta, idioma === "eu")}
                </p>
              </>
            ) : null}
          </div>
          <label className="mt-4 block text-sm font-medium">
            {c.telefonoPerfil}
            <input
              value={draftTelefono}
              onChange={(e) => {
                setDraftTelefono(e.target.value);
                setOk(false);
              }}
              inputMode="tel"
              autoComplete="tel"
              placeholder={c.telPh}
              className="field mt-1.5"
            />
            <span className="mt-1 block text-xs font-normal text-muted">{c.telefonoPerfilAviso}</span>
          </label>
          <label className="mt-4 block text-sm font-medium">
            {c.tuFrase}
            <textarea
              value={draftFrase}
              rows={3}
              onChange={(e) => {
                setDraftFrase(e.target.value);
                setOk(false);
              }}
              placeholder={c.frasePh}
              className="field mt-1.5"
            />
          </label>
          <button
            type="submit"
            className="mt-4 min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-deep"
          >
            {c.guardarPerfil}
          </button>
          {ok ? <p className="mt-3 text-sm text-primary-deep">{c.perfilOk}</p> : null}
        </form>

        <section className="mt-8">
          <h2 className="font-semibold">{c.tusSolicitudes}</h2>
          {mias.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              {c.ninguna}{" "}
              <Link to="/publicar" className="font-semibold text-primary-deep">
                {c.publicar}
              </Link>
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {mias.map((s) => (
                <li key={s.id}>
                  <Link to="/solicitud/$id" params={{ id: s.id }} className="block rounded-2xl border border-line bg-surface px-4 py-3">
                    <span className="font-medium">{s.titulo}</span>
                    {s.beneficiario ? <span className="ml-2 text-sm text-muted">{c.paraPersona} {s.beneficiario}</span> : null}
                    <span className="ml-2 text-sm text-muted">{etiquetaEstado(s.estado, idioma)}</span>
                  </Link>
                  <a href={`/publicar?repite=${s.id}`} className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-primary-deep">
                    {c.repetir}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <h2 className="font-semibold">{c.ofrecidas}</h2>
          {ayudas.length === 0 ? (
            <p className="mt-2 text-sm text-muted">{c.ningunaOferta}</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {ayudas.map((s) => (
                <li key={s.id}>
                  <Link to="/solicitud/$id" params={{ id: s.id }} className="block rounded-2xl border border-line bg-surface px-4 py-3">
                    <span className="font-medium">{s.titulo}</span>
                    <span className="ml-2 text-sm text-muted">{s.autor}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </AppShell>
  );
}
