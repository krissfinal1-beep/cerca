import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, HeartHandshake, Leaf, ShieldCheck, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CategoryIcon } from "@/components/category-icon";
import { RequestCard } from "@/components/request-card";
import { CATEGORIAS, compararUrgencia, nombreCategoria, pistaCategoria, useCerca } from "@/lib/cerca";
import { useCopy, useIdioma } from "@/lib/copy";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const solicitudes = useCerca((s) => s.solicitudes);
  const c = useCopy();
  const idioma = useIdioma();
  const pasos = [
    { n: "01", title: c.paso1t, text: c.paso1 },
    { n: "02", title: c.paso2t, text: c.paso2 },
    { n: "03", title: c.paso3t, text: c.paso3 },
    { n: "04", title: c.paso4t, text: c.paso4 },
  ];
  const publico = [c.publico1, c.publico2, c.publico3, c.publico4, c.publico5];
  const destacadas = solicitudes.slice().sort(compararUrgencia).slice(0, 3);

  return (
    <AppShell>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary-deep">
            <HeartHandshake className="size-4" aria-hidden />
            {c.ayudaBizkaia}
          </p>
          <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-ink md:text-5xl">
            {c.heroTitulo}
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted">
            {c.heroTexto}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/publicar"
              className="inline-flex min-h-12 items-center rounded-full bg-primary px-6 font-semibold text-surface hover:bg-primary-deep"
            >
              {c.publicarSolicitud}
            </Link>
            <Link
              to="/solicitudes"
              className="inline-flex min-h-12 items-center rounded-full border border-primary px-6 font-semibold text-primary-deep hover:bg-primary-soft"
            >
              {c.verMapa}
            </Link>
          </div>
        </div>
        <figure className="overflow-hidden rounded-card border border-line bg-surface shadow-sm">
          <img
            src="/hero.jpg"
            alt={c.heroAlt}
            className="aspect-video w-full object-cover"
          />
          <figcaption className="px-5 py-4 font-display text-lg text-ink">
            {c.heroFoto}
          </figcaption>
        </figure>
      </section>

      <section id="como" className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="font-display text-3xl font-semibold">{c.como}</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-4">
          {pasos.map((paso) => (
            <li key={paso.n} className="rounded-card border border-line bg-surface p-5">
              <p className="font-display text-2xl text-primary">{paso.n}</p>
              <h3 className="mt-3 font-semibold">{paso.title}</h3>
              <p className="mt-2 text-sm text-muted">{paso.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-semibold">{c.quePedir}</h2>
          <ul className="mt-6 space-y-3">
            {CATEGORIAS.map((cat) => (
              <li key={cat.id} className="flex items-center gap-4 rounded-card border border-line bg-surface p-3">
                <CategoryIcon id={cat.id} />
                <div>
                  <p className="font-semibold">{nombreCategoria(cat.id, idioma)}</p>
                  <p className="text-sm text-muted">{pistaCategoria(cat.id, idioma)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="font-display text-3xl font-semibold">{c.enElMapa}</h2>
            <Link to="/solicitudes" className="text-sm font-semibold text-primary-deep">
              {c.verTodas}
            </Link>
          </div>
          <div className="space-y-3">
            {destacadas.map((item) => (
              <RequestCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-8 md:grid-cols-2">
        <div className="rounded-card border border-line bg-surface p-6">
          <h2 className="font-display text-2xl font-semibold">{c.paraQuien}</h2>
          <ul className="mt-5 space-y-3">
            {publico.map((item) => (
              <li key={item} className="flex items-start gap-3 text-ink">
                <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-card bg-primary-soft p-6">
          <h2 className="font-display text-2xl font-semibold">{c.elImpacto}</h2>
          <ul className="mt-5 space-y-4 text-ink">
            <li className="flex gap-3">
              <Users className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden />
              {c.impacto1}
            </li>
            <li className="flex gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden />
              {c.impacto2}
            </li>
            <li className="flex gap-3">
              <Leaf className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden />
              {c.impacto3}
            </li>
          </ul>
        </div>
      </section>
    </AppShell>
  );
}
