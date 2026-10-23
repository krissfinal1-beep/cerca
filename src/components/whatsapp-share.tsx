import { useEffect, useState } from "react";
import { telefonoWhatsapp } from "@/lib/cerca";
import { useCopy } from "@/lib/copy";

type ShareItem = {
  id: string;
  titulo: string;
  zona: string;
  cuando: string;
  descripcion: string;
};

function solicitudUrl(id: string) {
  const url = new URL(window.location.href);
  const base = url.pathname.replace(/\/(solicitudes|solicitud\/[^/]+)\/?$/, "");
  url.pathname = `${base}/solicitud/${id}`.replace(/\/{2,}/g, "/");
  url.search = "";
  url.hash = "";
  return url.toString();
}

export function whatsappLink(item: ShareItem, pageUrl: string) {
  const text = ["Cerca · Bizkaia", `${item.titulo} (${item.zona})`, item.cuando, item.descripcion, pageUrl].join("\n");
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

export function avisoUrl(opts: {
  telefono: string | undefined;
  titulo: string;
  nombre: string;
  zona: string;
  camino: boolean;
  eu: boolean;
  beneficiario?: string;
}) {
  const tel = telefonoWhatsapp(opts.telefono);
  if (!tel) return "";
  const quien = opts.beneficiario?.trim();
  const accion = opts.eu
    ? opts.camino
      ? "Bidean nago"
      : quien
        ? `${quien}ri lagunduko diot`
        : "Lagunduko dizut"
    : opts.camino
      ? "Ya voy de camino"
      : quien
        ? `Voy a ayudar a ${quien}`
        : "Voy a ayudarte";
  const text = opts.eu
    ? `Kaixo, ${opts.nombre} naiz, ${opts.zona}. ${accion}: ${opts.titulo}. Dei diezazuket. Cerca · Bizkaia`
    : `Hola, soy ${opts.nombre}, de ${opts.zona}. ${accion} con: ${opts.titulo}. Te puedo llamar. Cerca · Bizkaia`;
  return `https://wa.me/${tel}?text=${encodeURIComponent(text)}`;
}

export function abrirAviso(opts: {
  telefono: string | undefined;
  titulo: string;
  nombre: string;
  zona: string;
  camino: boolean;
  eu: boolean;
  beneficiario?: string;
}) {
  const url = avisoUrl(opts);
  if (!url) return false;
  window.open(url, "_blank", "noopener,noreferrer");
  return true;
}

export function WhatsAppShare({ item, compact = false }: { item: ShareItem; compact?: boolean }) {
  const c = useCopy();
  const [href, setHref] = useState("https://wa.me/");

  useEffect(() => {
    setHref(whatsappLink(item, solicitudUrl(item.id)));
  }, [item]);

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary font-semibold text-surface hover:bg-primary-deep ${
        compact ? "px-4 text-sm" : "px-5 text-sm"
      }`}
    >
      {c.compartir}
    </a>
  );
}
