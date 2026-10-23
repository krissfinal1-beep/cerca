import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { CategoryIcon } from "@/components/category-icon";
import { WhatsAppShare } from "@/components/whatsapp-share";
import { CATEGORIAS, etiquetaEstado, etiquetaUrgencia, urgenciaDe, type Solicitud } from "@/lib/cerca";
import { useCopy, useIdioma } from "@/lib/copy";

export function RequestCard({
  item,
  selected = false,
  onFocus,
}: {
  item: Solicitud;
  selected?: boolean;
  onFocus?: () => void;
}) {
  const idioma = useIdioma();
  const c = useCopy();
  const cat = CATEGORIAS.find((itemCat) => itemCat.id === item.categoria);
  const urgente = urgenciaDe(item) === "hoy";
  const body = (
    <div className="flex items-start gap-3">
      <CategoryIcon id={item.categoria} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-ink">
            {item.titulo}
            {item.beneficiario ? <span className="mt-0.5 block text-sm font-normal text-muted">{c.paraPersona} {item.beneficiario}</span> : null}
            {urgente ? (
              <span className="ml-2 inline-flex rounded-full bg-warm-soft px-2 py-0.5 align-middle text-xs font-semibold text-warm">
                {c.hoy}
              </span>
            ) : null}
          </h3>
          <span className="shrink-0 text-xs font-medium text-primary-deep">{item.comarca}</span>
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{item.descripcion}</p>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
          {item.cuando ? (
            <>
              <span>{item.cuando}</span>
              <span aria-hidden>·</span>
            </>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" aria-hidden />
            {item.zona}
          </span>
          <span aria-hidden>·</span>
          <span>{idioma === "eu" ? cat?.labelEu : cat?.label}</span>
          <span aria-hidden>·</span>
          <span>{etiquetaUrgencia(urgenciaDe(item), idioma)}</span>
          <span aria-hidden>·</span>
          <span>{etiquetaEstado(item.estado, idioma)}</span>
        </p>
      </div>
    </div>
  );

  if (!onFocus) {
    return (
      <div className="rounded-card border border-line bg-surface p-4">
        <Link to="/solicitud/$id" params={{ id: item.id }} className="block hover:opacity-90">
          {body}
        </Link>
        <div className="mt-3">
          <WhatsAppShare item={item} compact />
        </div>
      </div>
    );
  }

  return (
    <div
      id={`sol-${item.id}`}
      className={`rounded-card border bg-surface p-4 ${selected ? "border-warm" : "border-line"}`}
    >
      <button type="button" onClick={onFocus} className="w-full text-left">
        {body}
      </button>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link
          to="/solicitud/$id"
          params={{ id: item.id }}
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-deep"
        >
          {c.abrir}
        </Link>
        <WhatsAppShare item={item} compact />
      </div>
    </div>
  );
}
