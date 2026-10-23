import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { MunicipioSelect } from "@/components/municipio-select";
import { BizkaiaMap } from "@/components/bizkaia-map";
import { CategoryIcon } from "@/components/category-icon";
import { WhatsAppShare, avisoUrl } from "@/components/whatsapp-share";
import { fotoSegura } from "@/lib/foto";
import {
  CATEGORIAS,
  LUGARES,
  etiquetaEstado,
  etiquetaUrgencia,
  lugarPorId,
  nombreCategoria,
  telefonoParaLlamar,
  telefonoVisible,
  urgenciaDe,
  useCerca,
  type Categoria,
  type Urgencia,
} from "@/lib/cerca";
import { useCopy, useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/solicitud/$id")({ component: Detalle });

function Detalle() {
  const { id } = Route.useParams();
  const item = useCerca((s) => s.solicitudes.find((x) => x.id === id));
  const enviar = useCerca((s) => s.enviar);
  const completar = useCerca((s) => s.completar);
  const eliminar = useCerca((s) => s.eliminar);
  const editar = useCerca((s) => s.editar);
  const marcar = useCerca((s) => s.marcar);
  const noAsistir = useCerca((s) => s.noAsistir);
  const userId = useCerca((s) => s.userId);
  const nombre = useCerca((s) => s.nombre);
  const zonaPerfil = useCerca((s) => s.zona);
  const navigate = useNavigate();
  const c = useCopy();
  const idioma = useIdioma();
  const [texto, setTexto] = useState("");
  const [editando, setEditando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [motivoError, setMotivoError] = useState(false);
  const [aceptando, setAceptando] = useState(false);
  const [fallo, setFallo] = useState(false);
  const [avisoHref, setAvisoHref] = useState("");

  if (!item) {
    return (
      <AppShell>
        <main className="mx-auto max-w-xl px-4 py-16 text-center">
          <h1 className="font-display text-3xl font-semibold">{c.noEncontrada}</h1>
          <Link to="/solicitudes" className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary-deep">
            {c.volver}
          </Link>
        </main>
      </AppShell>
    );
  }

  const solicitud = item;
  const destino = telefonoParaLlamar(solicitud.telefono);
  const confirmada = solicitud.estado !== "abierta";
  const verNota = Boolean(solicitud.notaPrivada) && (solicitud.mia || confirmada);

  async function aceptar(estado: "respondida" | "en-camino") {
    const primera = estado === "respondida" && (solicitud.estado === "abierta" || solicitud.estado === "coordinando");
    const ventana = primera ? window.open("about:blank", "_blank") : null;
    setFallo(false);
    setAceptando(true);
    try {
      const aviso = await marcar(solicitud.id, estado);
      if (!primera) {
        ventana?.close();
        return;
      }
      const url = avisoUrl({
        telefono: aviso.whatsapp || aviso.telefono,
        titulo: solicitud.titulo,
        nombre: nombre.trim() || (idioma === "eu" ? "Auzokidea" : "Vecino"),
        zona: zonaPerfil || solicitud.zona,
        camino: false,
        eu: idioma === "eu",
        beneficiario: solicitud.beneficiario,
      });
      if (url && ventana) {
        ventana.location.href = url;
        setAvisoHref(url);
      } else {
        ventana?.close();
        setAvisoHref(url);
      }
    } catch {
      ventana?.close();
      setFallo(true);
    } finally {
      setAceptando(false);
    }
  }

  const yaAcepte = Boolean(solicitud.soyAyudante && solicitud.estado !== "abierta");

  return (
    <AppShell>
      <main className="mx-auto max-w-xl px-4 py-8">
        <Link to="/solicitudes" className="text-sm font-medium text-primary-deep">
          {c.todas}
        </Link>
        <div className="mt-4 flex items-start gap-4">
          <CategoryIcon id={item.categoria} />
          <div>
            <p className="text-sm text-muted">{nombreCategoria(item.categoria, idioma)}</p>
            <h1 className="font-display text-3xl font-semibold">{item.titulo}</h1>
          </div>
        </div>
        <p className="mt-4 text-ink">{item.descripcion}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <Info label={c.premia} value={etiquetaUrgencia(urgenciaDe(item), idioma)} />
          {item.cuando ? <Info label={c.hora} value={item.cuando} /> : null}
          <Info label={c.zona} value={item.zona} />
          <Info label={c.comarca} value={item.comarca} />
          <Info label={c.publicadaPor} value={item.beneficiario ? `${item.autor} · ${c.paraPersona} ${item.beneficiario}` : item.autor} />
        </dl>

        {yaAcepte ? (
          <div className="mt-5 space-y-3">
            {destino ? (
              <a
                href={`tel:${destino}`}
                className="flex min-h-14 w-full items-center justify-center rounded-full bg-primary px-5 text-lg font-semibold text-surface"
              >
                {c.llamar}
                {solicitud.beneficiario ? ` · ${solicitud.beneficiario}` : ""} · {telefonoVisible(solicitud.telefono)}
              </a>
            ) : aceptando ? null : (
              <p className="rounded-2xl bg-primary-soft px-4 py-3 text-sm">{c.sinTelefono}</p>
            )}
            {avisoHref ? (
              <div className="space-y-2">
                <p className="text-sm text-muted">{c.avisoListo}</p>
                <a href={avisoHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary-deep">
                  {c.avisarAuto}
                </a>
              </div>
            ) : null}
            {solicitud.estado !== "en-camino" && solicitud.estado !== "hecha" ? (
              <button
                type="button"
                onClick={() => void aceptar("en-camino")}
                className="min-h-11 rounded-full border border-primary bg-primary-soft px-5 text-sm font-semibold text-primary-deep"
              >
                {c.enCamino}
              </button>
            ) : null}
            {solicitud.estado !== "hecha" ? (
              <form
                noValidate
                onSubmit={(e) => {
                  e.preventDefault();
                  if (motivo.trim().length < 8) {
                    setMotivoError(true);
                    return;
                  }
                  setMotivoError(false);
                  void noAsistir(solicitud.id, motivo);
                  setMotivo("");
                }}
              >
                <label className="block text-sm font-medium">
                  {c.noPuedo}
                  <textarea
                    required
                    minLength={8}
                    rows={3}
                    value={motivo}
                    onChange={(e) => {
                      setMotivo(e.target.value);
                      setMotivoError(false);
                    }}
                    placeholder={c.motivoPh}
                    className="field mt-1.5"
                  />
                </label>
                {motivoError ? <p className="mt-2 text-sm font-medium text-warm">{c.motivoCorto}</p> : null}
                <p className="mt-2 text-xs text-muted">{c.reabre}</p>
                <button type="submit" className="mt-3 min-h-11 rounded-full border border-warm bg-warm-soft px-5 text-sm font-semibold text-warm">
                  {c.avisarNoPuedo}
                </button>
              </form>
            ) : null}
          </div>
        ) : null}

        {!item.mia && (item.estado === "abierta" || item.estado === "coordinando") && !yaAcepte ? (
          userId ? (
            <div className="mt-5">
              <button
                type="button"
                disabled={aceptando}
                onClick={() => void aceptar("respondida")}
                className="min-h-14 w-full rounded-full bg-primary px-5 text-lg font-semibold text-surface disabled:opacity-60"
              >
                {aceptando ? "…" : c.voy}
              </button>
              {fallo ? <p className="mt-2 text-sm font-medium text-warm">{c.noSePudo}</p> : null}
            </div>
          ) : (
            <Link
              to="/login"
              search={{ siguiente: `/solicitud/${item.id}` }}
              className="mt-5 flex min-h-14 w-full items-center justify-center rounded-full bg-primary px-5 text-lg font-semibold text-surface"
            >
              {c.voy}
            </Link>
          )
        ) : null}

        {!item.mia && !yaAcepte && item.estado !== "abierta" && item.estado !== "coordinando" && item.estado !== "hecha" ? (
          <p className="mt-5 rounded-2xl bg-primary-soft px-4 py-3 text-sm font-medium">{c.yaOcupada}</p>
        ) : null}

        {verNota ? (
          <p className="mt-4 rounded-2xl bg-warm-soft px-4 py-3 text-sm">
            <span className="font-semibold">{c.notaPrivada}. </span>
            {item.notaPrivada}
          </p>
        ) : null}
        {item.soyAyudante && fotoSegura(item.fotoAcuerdo) ? (
          <div className="mt-4 flex items-center gap-3">
            <img src={fotoSegura(item.fotoAcuerdo)} alt="" className="size-16 rounded-full object-cover" />
            <p>
              <span className="block text-sm font-semibold text-primary-deep">{c.quienPide}</span>
              <span className="font-medium">{item.beneficiario || item.autor}</span>
            </p>
          </div>
        ) : null}
        {item.mia && !item.whatsapp ? <p className="mt-3 text-sm text-muted">{c.faltaWhatsapp}</p> : null}
        {item.ayudante ? (
          <section className="mt-4 rounded-card border border-line bg-surface p-4">
            <p className="text-sm font-semibold text-primary-deep">{c.ficha}</p>
            <div className="mt-2 flex items-center gap-3">
              {item.mia && fotoSegura(item.fotoAcuerdo) ? (
                <img src={fotoSegura(item.fotoAcuerdo)} alt="" className="size-16 rounded-full object-cover" />
              ) : null}
              <p className="font-medium">
                {item.ayudante}
                {item.ayudanteZona ? ` · ${item.ayudanteZona}` : ""}
              </p>
            </div>
            <p className="mt-1 text-sm text-muted">{item.ayudanteFrase || c.sinFrase}</p>
            <p className="mt-1 text-sm">
              {item.ayudanteHechas ?? 0} {c.ayudasHechas}
            </p>
          </section>
        ) : null}
        <div className="mt-4">
          <WhatsAppShare item={item} />
        </div>
        <div className="mt-5 h-72">
          <BizkaiaMap items={[item]} selectedId={item.id} onSelect={() => undefined} />
        </div>
        <p className="mt-4 inline-flex rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary-deep">
          {etiquetaEstado(item.estado, idioma)}
          {item.ayudante ? ` · ${item.ayudante}` : ""}
          {item.valoracion ? ` · ${item.valoracion}/5` : ""}
        </p>

        {item.mia ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setEditando((v) => !v)}
              className="min-h-11 rounded-full border border-line bg-surface px-5 text-sm font-semibold"
            >
              {editando ? c.cerrarEdicion : c.editar}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!window.confirm(c.confirmarEliminar)) return;
                eliminar(item.id);
                void navigate({ to: "/solicitudes" });
              }}
              className="min-h-11 rounded-full border border-warm bg-warm-soft px-5 text-sm font-semibold text-warm"
            >
              {c.eliminar}
            </button>
          </div>
        ) : null}

        {item.mia && editando ? (
          <Editar item={item} onSave={(input) => { editar(item.id, input); setEditando(false); }} />
        ) : null}

        <section className="mt-8">
          <h2 className="font-semibold">{c.chat}</h2>
          <ul className="mt-3 space-y-2">
            {item.mensajes.length === 0 ? (
              <li className="text-sm text-muted">{c.sinMensajes}</li>
            ) : (
              item.mensajes.map((m) => (
                <li key={m.id} className="rounded-2xl bg-primary-soft px-4 py-3">
                  <p className="text-xs font-semibold text-primary-deep">{m.autor}</p>
                  <p className="text-sm">{m.texto}</p>
                </li>
              ))
            )}
          </ul>
          {userId ? (
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void enviar(item.id, texto);
              setTexto("");
            }}
          >
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder={c.escribe}
              className="field"
            />
            <button type="submit" className="min-h-11 shrink-0 rounded-full bg-ink px-4 text-sm font-semibold text-surface">
              {c.enviar}
            </button>
          </form>
          ) : (
            <p className="mt-3 text-sm text-muted">
              <Link to="/login" search={{ siguiente: `/solicitud/${item.id}` }} className="font-semibold text-primary-deep">
                {c.voy}
              </Link>
            </p>
          )}
        </section>

        {userId && item.estado !== "hecha" && (item.mia || item.ayudante) ? (
          <div className="mt-8">
            <p className="text-sm font-medium">{c.hechaPregunta}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => completar(item.id, n)}
                  className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-medium hover:border-primary"
                >
                  {idioma === "eu" ? `${c.de5} ${n}` : `${n} ${c.de5}`}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </main>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-warm-soft px-3 py-2">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function Editar({
  item,
  onSave,
}: {
  item: {
    titulo: string;
    descripcion: string;
    categoria: Categoria;
    cuando: string;
    zona: string;
    urgencia?: Urgencia;
    whatsapp?: string;
    telefono?: string;
    beneficiario?: string;
    notaPrivada?: string;
  };
  onSave: (input: {
    titulo: string;
    descripcion: string;
    categoria: Categoria;
    cuando: string;
    lugarId: string;
    urgencia: Urgencia;
    whatsapp: string;
    telefono: string;
    beneficiario: string;
    notaPrivada: string;
    lat: null;
    lng: null;
  }) => void;
}) {
  const c = useCopy();
  const idioma = useIdioma();
  const [titulo, setTitulo] = useState(item.titulo);
  const [descripcion, setDescripcion] = useState(item.descripcion);
  const [categoria, setCategoria] = useState<Categoria>(item.categoria);
  const [cuando, setCuando] = useState(item.cuando);
  const [urgencia, setUrgencia] = useState<Urgencia>(urgenciaDe(item));
  const [telefono, setTelefono] = useState(telefonoVisible(item.telefono || item.whatsapp));
  const [beneficiario, setBeneficiario] = useState(item.beneficiario ?? "");
  const [paraOtro, setParaOtro] = useState(Boolean(item.beneficiario));
  const [notaPrivada, setNotaPrivada] = useState(item.notaPrivada ?? "");
  const [lugarId, setLugarId] = useState(LUGARES.find((l) => l.nombre === item.zona)?.id ?? "portugalete");

  return (
    <form
      className="mt-4 space-y-3 rounded-card border border-line bg-surface p-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave({ titulo, descripcion, categoria, cuando, lugarId, urgencia, whatsapp: telefono, telefono, beneficiario: paraOtro ? beneficiario : "", notaPrivada, lat: null, lng: null });
      }}
    >
      <label className="block text-sm font-medium">
        {c.queNecesitas}
        <input required value={titulo} onChange={(e) => setTitulo(e.target.value)} className="field mt-1.5" />
      </label>
      <label className="block text-sm font-medium">
        {c.detalle}
        <textarea required rows={3} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className="field mt-1.5" />
      </label>
      <label className="block text-sm font-medium">
        {c.tipoAyuda}
        <select value={categoria} onChange={(e) => setCategoria(e.target.value as Categoria)} className="field mt-1.5">
          {CATEGORIAS.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {nombreCategoria(cat.id, idioma)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium">
        {c.premia}
        <select value={urgencia} onChange={(e) => setUrgencia(e.target.value as Urgencia)} className="field mt-1.5">
          <option value="hoy">{c.hoy}</option>
          <option value="semana">{c.semana}</option>
          <option value="flexible">{c.flexible}</option>
        </select>
      </label>
      <label className="block text-sm font-medium">
        {c.hora}
        <input
          type={cuando === "" || /^\d{2}:\d{2}$/.test(cuando) ? "time" : "text"}
          value={cuando}
          onChange={(e) => setCuando(e.target.value)}
          className="field mt-1.5"
        />
      </label>
      <label className="block text-sm font-medium">
        {c.municipio}
        <div className="mt-1.5">
          <MunicipioSelect por="id" value={lugarId} onChange={setLugarId} />
        </div>
        <p className="mt-1 text-xs text-muted">{lugarPorId(lugarId).comarca}</p>
      </label>
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={paraOtro} onChange={(e) => setParaOtro(e.target.checked)} className="size-5" />
        {c.paraOtra}
      </label>
      {paraOtro ? (
        <label className="block text-sm font-medium">
          {c.nombreOtra}
          <input required value={beneficiario} onChange={(e) => setBeneficiario(e.target.value)} className="field mt-1.5" />
        </label>
      ) : null}
      <label className="block text-sm font-medium">
        {paraOtro ? c.telefonoOtra : c.tuTelefono}
        <input value={telefono} onChange={(e) => setTelefono(e.target.value)} inputMode="tel" placeholder={c.telPh} className="field mt-1.5" />
        <span className="mt-1 block text-xs font-normal text-muted">{paraOtro ? c.telefonoOtraAviso : c.telefonoAviso}</span>
      </label>
      <label className="block text-sm font-medium">
        {c.notaPrivada}
        <input value={notaPrivada} onChange={(e) => setNotaPrivada(e.target.value)} placeholder={c.notaPh} className="field mt-1.5" />
      </label>
      <button type="submit" className="min-h-11 rounded-full bg-primary px-5 text-sm font-semibold text-surface">
        {c.guardar}
      </button>
    </form>
  );
}
