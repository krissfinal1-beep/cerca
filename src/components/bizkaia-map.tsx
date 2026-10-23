import { useEffect, useRef } from "react";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import type { Solicitud } from "@/lib/cerca";
import { urgenciaDe } from "@/lib/cerca";
import { useCopy } from "@/lib/copy";

type Pin = Pick<Solicitud, "id" | "titulo" | "zona" | "lat" | "lng" | "categoria" | "cuando" | "urgencia"> & {
  libre?: boolean;
  detalle?: string;
};

function esc(value: string) {
  return value
    .replaceAll("&", "\u0026amp;")
    .replaceAll("<", "\u0026lt;")
    .replaceAll(">", "\u0026gt;")
    .replaceAll('"', "\u0026quot;")
    .replaceAll("'", "\u0026#39;");
}

async function draw(
  map: LeafletMap,
  layer: LayerGroup,
  items: Pin[],
  selectedId: string | null,
  onSelect: (id: string) => void,
  fit: boolean,
  hoy: string,
) {
  const L = await import("leaflet");
  layer.clearLayers();
  const selected = items.find((item) => item.id === selectedId);
  for (const item of items) {
    const on = item.id === selectedId;
    const urgente = !item.libre && urgenciaDe(item) === "hoy";
    const marker = L.marker([item.lat, item.lng], {
      icon: L.divIcon({
        className: "cerca-pin-wrap",
        html: `<span class="cerca-pin${on ? " is-on" : ""}${urgente ? " is-hoy" : ""}${item.libre ? " is-libre" : ""}"></span>`,
        iconSize: on ? [28, 28] : [18, 18],
        iconAnchor: on ? [14, 14] : [9, 9],
      }),
      keyboard: true,
      title: `${item.titulo}, ${item.zona}`,
    });
    marker.bindPopup(
      `<strong>${esc(item.titulo)}</strong><br/>${esc(item.zona)}${item.detalle ? `<br/>${esc(item.detalle)}` : ""}${urgente ? `<br/>${esc(hoy)}` : ""}`,
    );
    marker.on("click", () => onSelect(item.id));
    marker.addTo(layer);
    if (on) marker.openPopup();
  }
  if (items.length === 0) return;
  if (items.length === 1) {
    map.setView([items[0].lat, items[0].lng], 14);
    return;
  }
  if (selected && !fit) {
    map.panTo([selected.lat, selected.lng]);
    return;
  }
  const bounds = L.latLngBounds(items.map((item) => [item.lat, item.lng]));
  map.fitBounds(bounds, { padding: [28, 28], maxZoom: 12 });
}

export function BizkaiaMap({
  items,
  selectedId,
  onSelect,
}: {
  items: Pin[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const c = useCopy();
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  const itemsRef = useRef(items);
  const selectedRef = useRef(selectedId);
  const fitted = useRef(false);
  onSelectRef.current = onSelect;
  itemsRef.current = items;
  selectedRef.current = selectedId;

  useEffect(() => {
    let dead = false;
    void (async () => {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (dead || !host.current || mapRef.current) return;
      const map = L.map(host.current, { scrollWheelZoom: false }).setView([43.28, -2.95], 10);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap",
        maxZoom: 18,
      }).addTo(map);
      map.setMinZoom(9);
      map.setMaxBounds(L.latLngBounds([42.9, -3.55], [43.55, -2.3]));
      const layer = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerRef.current = layer;
      await draw(map, layer, itemsRef.current, selectedRef.current, (id) => onSelectRef.current(id), true, c.hoy);
      fitted.current = true;
      window.setTimeout(() => map.invalidateSize(), 150);
    })();
    return () => {
      dead = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  const signature = items.map((item) => item.id).join("|");

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    const shouldFit = !fitted.current;
    void draw(map, layer, items, selectedId, (id) => onSelectRef.current(id), shouldFit, c.hoy);
    fitted.current = true;
  }, [signature, selectedId, items, c.hoy]);

  return (
    <div className="flex h-full min-h-80 flex-col overflow-hidden rounded-card border border-line bg-primary-soft">
      <div ref={host} className="min-h-0 w-full flex-1" />
      <p className="border-t border-line bg-surface px-3 py-2 text-xs text-muted">
        {c.mapaNota}
      </p>
    </div>
  );
}
