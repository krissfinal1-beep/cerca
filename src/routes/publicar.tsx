import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { MunicipioSelect } from "@/components/municipio-select";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { CATEGORIAS, LUGARES, lugarPorId, nombreCategoria, telefonoVisible, type Categoria, type Urgencia, useCerca } from "@/lib/cerca";
import { dondeEstoy, puebloCercano, type Punto } from "@/lib/geo";
import { useCopy, useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/publicar")({ component: Publicar });

function Publicar() {
  const { user, isPending } = useCurrentUserState();
  const c = useCopy();
  if (isPending) {
    return (
      <AppShell>
        <main className="mx-auto max-w-xl px-4 py-16 text-muted">{c.publicarTitulo}</main>
      </AppShell>
    );
  }
  if (!user) return <Navigate to="/login" search={{ siguiente: "/publicar" }} />;
  return <Formulario cuenta={user.displayName ?? ""} />;
}

function Formulario({ cuenta }: { cuenta: string }) {
  const c = useCopy();
  const idioma = useIdioma();
  const publicar = useCerca((s) => s.publicar);
  const setPerfil = useCerca((s) => s.setPerfil);
  const nombreGuardado = useCerca((s) => s.nombre);
  const frase = useCerca((s) => s.frase);
  const solicitudes = useCerca((s) => s.solicitudes);
  const zonaPerfil = useCerca((s) => s.zona);
  const telefonoPerfil = useCerca((s) => s.telefono);
  const navigate = useNavigate();
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("compra");
  const [cuando, setCuando] = useState("");
  const [urgencia, setUrgencia] = useState<Urgencia>("hoy");
  const [telefono, setTelefono] = useState("");
  const [notaPrivada, setNotaPrivada] = useState("");
  const [paraOtro, setParaOtro] = useState(false);
  const [beneficiario, setBeneficiario] = useState("");
  const [nombre, setNombre] = useState(nombreGuardado.trim() || cuenta.trim());
  const [nombreTocado, setNombreTocado] = useState(false);
  const [error, setError] = useState("");
  const inicial = LUGARES.find((lugar) => lugar.nombre === zonaPerfil)?.id ?? "portugalete";
  const [lugarId, setLugarId] = useState(inicial);
  const [lugarTocado, setLugarTocado] = useState(false);
  const [punto, setPunto] = useState<Punto | null>(null);
  const [buscandoPunto, setBuscandoPunto] = useState(false);
  const [avisoPunto, setAvisoPunto] = useState<"si" | "no" | "">("");
  const copiada = useRef(false);
  const ultima = solicitudes.find((item) => item.mia);

  function copiar(id: string) {
    const origen = solicitudes.find((item) => item.id === id && item.mia);
    if (!origen) return;
    setTitulo(origen.titulo);
    setDescripcion(origen.descripcion);
    setCategoria(origen.categoria);
    setCuando(/^\d{2}:\d{2}$/.test(origen.cuando) ? origen.cuando : "");
    setUrgencia(origen.urgencia ?? "hoy");
    setTelefono(telefonoVisible(origen.telefono || origen.whatsapp) || telefonoVisible(telefonoPerfil));
    setNotaPrivada(origen.notaPrivada ?? "");
    setBeneficiario(origen.beneficiario ?? "");
    setParaOtro(Boolean(origen.beneficiario));
    const lugar = LUGARES.find((item) => item.nombre === origen.zona);
    if (lugar) {
      setLugarId(lugar.id);
      setLugarTocado(true);
    }
  }

  useEffect(() => {
    if (copiada.current) return;
    const id = new URLSearchParams(window.location.search).get("repite");
    if (!id) return;
    if (!solicitudes.some((item) => item.id === id && item.mia)) return;
    copiada.current = true;
    copiar(id);
  }, [solicitudes]);

  useEffect(() => {
    if (nombreTocado) return;
    const base = nombreGuardado.trim() || cuenta.trim();
    if (base) setNombre(base);
  }, [nombreGuardado, cuenta, nombreTocado]);

  useEffect(() => {
    if (telefonoPerfil) setTelefono((prev) => prev || telefonoVisible(telefonoPerfil));
  }, [telefonoPerfil]);

  useEffect(() => {
    const pueblo = new URLSearchParams(window.location.search).get("pueblo");
    if (!pueblo) return;
    const lugar = LUGARES.find((item) => item.nombre === pueblo);
    if (!lugar) return;
    setLugarId(lugar.id);
    setLugarTocado(true);
  }, []);

  useEffect(() => {
    if (lugarTocado || copiada.current) return;
    const lugar = LUGARES.find((item) => item.nombre === zonaPerfil);
    if (lugar) setLugarId(lugar.id);
  }, [zonaPerfil, lugarTocado]);

  return (
    <AppShell>
      <main className="mx-auto max-w-xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold">{c.publicarTitulo}</h1>
        <p className="mt-2 text-muted">{c.publicarTexto}</p>
        {ultima ? (
          <button
            type="button"
            onClick={() => copiar(ultima.id)}
            className="mt-4 min-h-11 rounded-full border border-primary bg-primary-soft px-5 text-sm font-semibold text-primary-deep"
          >
            {c.repetirUltima}
          </button>
        ) : null}
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            void (async () => {
              if (nombre.trim().length < 2) {
                setError(c.escribeNombre);
                return;
              }
              let idLugar = lugarId;
              const usado = punto ?? (await dondeEstoy());
              if (usado && !punto) {
                const pueblo = puebloCercano(usado.lat, usado.lng);
                if (pueblo) idLugar = pueblo.id;
              }
              const lugar = lugarPorId(idLugar);
              await setPerfil(
                nombre.trim(),
                paraOtro ? zonaPerfil || lugar.nombre : lugar.nombre,
                frase,
                paraOtro ? telefonoPerfil : telefono,
              );
              const id = await publicar({
                titulo,
                descripcion,
                categoria,
                cuando,
                lugarId: idLugar,
                urgencia,
                whatsapp: telefono,
                telefono,
                notaPrivada,
                beneficiario: paraOtro ? beneficiario : "",
                lat: usado?.lat ?? null,
                lng: usado?.lng ?? null,
              });
              void navigate({ to: "/solicitud/$id", params: { id } });
            })().catch(() => setError(c.noSePudo));
          }}
        >
          <Field label={c.comoTeLlamas}>
            <input
              required
              value={nombre}
              onChange={(e) => {
                setNombreTocado(true);
                setNombre(e.target.value);
              }}
              placeholder="Ana"
              className="field"
            />
          </Field>
          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={paraOtro}
              onChange={(e) => {
                const activo = e.target.checked;
                setParaOtro(activo);
                if (!activo && telefonoPerfil) setTelefono(telefonoVisible(telefonoPerfil));
              }}
              className="size-5"
            />
            {c.paraOtra}
          </label>
          {paraOtro ? (
            <Field label={c.nombreOtra}>
              <input
                required
                value={beneficiario}
                onChange={(e) => setBeneficiario(e.target.value)}
                placeholder="María"
                className="field"
              />
            </Field>
          ) : null}
          <Field label={c.queNecesitas}>
            <input
              required
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder={c.placeholderTitulo}
              className="field"
            />
          </Field>
          <Field label={c.detalleMas}>
            <textarea
              required
              rows={4}
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder={c.placeholderDetalle}
              className="field"
            />
          </Field>
          <Field label={c.categoria}>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)} className="field">
              {CATEGORIAS.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {nombreCategoria(cat.id, idioma)}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={c.premia}>
              <select value={urgencia} onChange={(e) => setUrgencia(e.target.value as Urgencia)} className="field">
                <option value="hoy">{c.hoy}</option>
                <option value="semana">{c.semana}</option>
                <option value="flexible">{c.flexible}</option>
              </select>
            </Field>
            <Field label={c.hora}>
              <input type="time" value={cuando} onChange={(e) => setCuando(e.target.value)} className="field" />
            </Field>
          </div>
          <Field label={c.donde}>
            <MunicipioSelect
              por="id"
              value={lugarId}
              onChange={(id) => {
                setLugarTocado(true);
                setLugarId(id);
              }}
            />
            <p className="mt-1 text-xs text-muted">{lugarPorId(lugarId).comarca}</p>
            <button
              type="button"
              disabled={buscandoPunto}
              onClick={() => {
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
                  if (pueblo) {
                    setLugarTocado(true);
                    setLugarId(pueblo.id);
                  }
                });
              }}
              className="mt-3 min-h-11 rounded-full border border-primary bg-primary-soft px-4 text-sm font-semibold text-primary-deep disabled:opacity-60"
            >
              {buscandoPunto ? c.buscandoPunto : c.marcarPunto}
            </button>
            <p className="mt-1 text-xs text-muted">
              {avisoPunto === "si" ? c.puntoListo : avisoPunto === "no" ? c.puntoNo : c.puntoAviso}
            </p>
          </Field>
          <Field label={paraOtro ? c.telefonoOtra : c.tuTelefono}>
            <input
              required={paraOtro}
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              inputMode="tel"
              autoComplete="tel"
              placeholder={c.telPh}
              className="field"
            />
            <p className="mt-1 text-xs text-muted">{paraOtro ? c.telefonoOtraAviso : c.telefonoAviso}</p>
          </Field>
          <Field label={c.notaPrivada}>
            <input
              value={notaPrivada}
              onChange={(e) => setNotaPrivada(e.target.value)}
              placeholder={c.notaPh}
              className="field"
            />
            <p className="mt-1 text-xs text-muted">{c.notaAviso}</p>
          </Field>
          {error ? <p className="text-sm font-medium text-warm">{error}</p> : null}
          <button type="submit" className="min-h-12 w-full rounded-full bg-primary font-semibold text-surface hover:bg-primary-deep">
            {c.publicarSolicitud}
          </button>
        </form>
      </main>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
