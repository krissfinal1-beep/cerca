import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { MunicipioSelect } from "@/components/municipio-select";
import { BizkaiaMap } from "@/components/bizkaia-map";
import { RequestCard } from "@/components/request-card";
import { CATEGORIAS, compararUrgencia, nombreCategoria, textoHorario, urgenciaDe, type Categoria, type Urgencia, useCerca } from "@/lib/cerca";
import { useCopy, useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/solicitudes")({ component: Solicitudes });

function Solicitudes() {
  const c = useCopy();
  const idioma = useIdioma();
  const solicitudes = useCerca((s) => s.solicitudes);
  const voluntarios = useCerca((s) => s.voluntarios);
  const [vista, setVista] = useState<"ayudas" | "gente">("ayudas");
  const [filtro, setFiltro] = useState<Categoria | "todas">("todas");
  const [municipio, setMunicipio] = useState("todos");
  const [cuando, setCuando] = useState<Urgencia | "todas">("todas");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const lista = useMemo(() => {
    return solicitudes
      .filter((item) => {
        if (filtro !== "todas" && item.categoria !== filtro) return false;
        if (municipio !== "todos" && item.zona !== municipio) return false;
        if (cuando !== "todas" && urgenciaDe(item) !== cuando) return false;
        return true;
      })
      .slice()
      .sort(compararUrgencia);
  }, [cuando, filtro, municipio, solicitudes]);

  const libres = useMemo(() => {
    return voluntarios.filter((item) => municipio === "todos" || item.zona === municipio);
  }, [municipio, voluntarios]);

  useEffect(() => {
    if (!selectedId) return;
    const existe = vista === "gente" ? libres.some((item) => item.id === selectedId) : lista.some((item) => item.id === selectedId);
    if (!existe) setSelectedId(null);
  }, [libres, lista, selectedId, vista]);

  useEffect(() => {
    if (!selectedId) return;
    document.getElementById(`sol-${selectedId}`)?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  return (
    <AppShell>
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold">{c.solicitudesTitulo}</h1>
            <p className="mt-1 max-w-xl text-muted">{c.solicitudesTexto}</p>
          </div>
          <Link
            to="/publicar"
            className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-surface hover:bg-primary-deep"
          >
            {c.publicar}
          </Link>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setVista("ayudas");
              setSelectedId(null);
            }}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${vista === "ayudas" ? "bg-primary text-surface" : "border border-line bg-surface"}`}
          >
            {c.verAyudas}
          </button>
          <button
            type="button"
            onClick={() => {
              setVista("gente");
              setSelectedId(null);
            }}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${vista === "gente" ? "bg-primary text-surface" : "border border-line bg-surface"}`}
          >
            {c.verVoluntarios}
          </button>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-medium">
            {c.municipio}
            <div className="mt-1.5">
              <MunicipioSelect por="nombre" value={municipio} onChange={setMunicipio} todos={c.todosMunicipios} />
            </div>
          </label>
          <label className={`text-sm font-medium ${vista === "gente" ? "hidden" : ""}`}>
            {c.tipoAyuda}
            <select
              value={filtro}
              onChange={(e) => setFiltro(e.target.value as Categoria | "todas")}
              className="field mt-1.5"
            >
              <option value="todas">{c.todosTipos}</option>
              {CATEGORIAS.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {nombreCategoria(cat.id, idioma)}
                </option>
              ))}
            </select>
          </label>
          <label className={`text-sm font-medium ${vista === "gente" ? "hidden" : ""}`}>
            {c.premia}
            <select
              value={cuando}
              onChange={(e) => setCuando(e.target.value as Urgencia | "todas")}
              className="field mt-1.5"
            >
              <option value="todas">{c.cualquierMomento}</option>
              <option value="hoy">{c.hoy}</option>
              <option value="semana">{c.semana}</option>
              <option value="flexible">{c.flexible}</option>
            </select>
          </label>
        </div>
        <p className="mt-3 text-sm text-muted">
          {vista === "gente"
            ? libres.length === 1
              ? c.unVoluntario
              : `${libres.length} ${c.voluntariosN}`
            : lista.length === 1
              ? c.unaSolicitud
              : `${lista.length} ${c.solicitudesN}`}
        </p>
        <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
          <div className="h-[28rem] lg:sticky lg:top-20 lg:h-[calc(100vh-7rem)]">
            <BizkaiaMap
              items={
                vista === "gente"
                  ? libres.map((item) => ({
                      id: item.id,
                      titulo: item.nombre,
                      zona: item.zona,
                      lat: item.lat,
                      lng: item.lng,
                      categoria: "compra" as const,
                      cuando: "",
                      libre: true,
                      detalle: textoHorario(item.dias, item.desde, item.hasta, idioma === "eu"),
                    }))
                  : lista
              }
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
          <div className="space-y-3">
            {vista === "gente" ? (
              libres.length === 0 ? (
                <p className="rounded-card border border-dashed border-line bg-surface p-8 text-center text-muted">{c.sinVoluntarios}</p>
              ) : (
                libres.map((item) => (
                  <article
                    key={item.id}
                    id={`sol-${item.id}`}
                    onClick={() => setSelectedId(item.id)}
                    className={`rounded-card border bg-surface p-4 ${item.id === selectedId ? "border-primary" : "border-line"}`}
                  >
                    <p className="font-medium">{item.nombre}</p>
                    <p className="text-sm text-muted">{item.zona}</p>
                    <p className="mt-1 text-sm font-medium text-primary-deep">
                      {textoHorario(item.dias, item.desde, item.hasta, idioma === "eu")}
                    </p>
                    {item.frase ? <p className="mt-1 text-sm text-muted">{item.frase}</p> : null}
                    <a href={`/publicar?pueblo=${encodeURIComponent(item.zona)}`} className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary-deep">
                      {c.pedirEnPueblo}
                    </a>
                  </article>
                ))
              )
            ) : lista.length === 0 ? (
              <p className="rounded-card border border-dashed border-line bg-surface p-8 text-center text-muted">{c.vacio}</p>
            ) : (
              lista.map((item) => (
                <RequestCard key={item.id} item={item} selected={item.id === selectedId} onFocus={() => setSelectedId(item.id)} />
              ))
            )}
          </div>
        </div>
      </main>
    </AppShell>
  );
}
