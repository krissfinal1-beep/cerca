import { LUGARES, type Lugar } from "@/lib/lugares";

export type Punto = { lat: number; lng: number };

const PASO = 0.0032;

/** About 350 m. A neighborhood, not a doorway. */
export function puntoAprox(lat: number, lng: number): Punto {
  return {
    lat: Math.round(lat / PASO) * PASO,
    lng: Math.round(lng / PASO) * PASO,
  };
}

export function puntoEnBizkaia(lat: unknown, lng: unknown): Punto | null {
  if (typeof lat !== "number" || typeof lng !== "number") return null;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < 42.9 || lat > 43.6 || lng < -3.55 || lng > -2.3) return null;
  return puntoAprox(lat, lng);
}

export function puebloCercano(lat: number, lng: number): Lugar | null {
  let mejor: Lugar | null = null;
  let dist = Infinity;
  for (const lugar of LUGARES) {
    const d = (lugar.lat - lat) ** 2 + (lugar.lng - lng) ** 2;
    if (d < dist) {
      dist = d;
      mejor = lugar;
    }
  }
  if (!mejor || Math.sqrt(dist) * 111 > 30) return null;
  return mejor;
}

export function dondeEstoy(): Promise<Punto | null> {
  if (typeof navigator === "undefined" || !navigator.geolocation) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const punto = puntoEnBizkaia(pos.coords.latitude, pos.coords.longitude);
        resolve(punto);
      },
      () => resolve(null),
      { enableHighAccuracy: false, maximumAge: 120000, timeout: 8000 },
    );
  });
}
