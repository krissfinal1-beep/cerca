import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { puntoEnBizkaia } from "@/lib/geo";
import {
  LUGARES,
  lugarPorId,
  telefonoWhatsapp,
  type Categoria,
  type Estado,
  type Urgencia,
} from "@/lib/cerca";

const CATEGORIAS_OK = new Set<string>([
  "compra",
  "medico",
  "farmacia",
  "acompanar",
  "compania",
  "tecnologia",
  "gestiones",
  "mascotas",
  "tareas",
  "otro",
]);

export type MensajePublico = { id: string; autor: string; texto: string; userId: string };

export type SolicitudPublica = {
  id: string;
  autorId: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  cuando: string;
  urgencia: Urgencia;
  zona: string;
  comarca: string;
  lat: number;
  lng: number;
  beneficiario: string;
  autor: string;
  estado: Estado;
  tieneWhatsapp: boolean;
  ayudante: string | null;
  ayudanteZona: string | null;
  ayudanteFrase: string | null;
  ayudanteHechas: number | null;
  valoracion: number | null;
  mensajes: MensajePublico[];
};

export type Privado = {
  id: string;
  whatsapp: string;
  notaPrivada: string;
  telefono: string;
  soyAyudante: boolean;
  foto: string;
};

type SolicitudRow = {
  id: string;
  user_id: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  cuando: string;
  urgencia: string;
  zona: string;
  comarca: string;
  lat: number;
  lng: number;
  whatsapp: string;
  telefono: string;
  beneficiario: string;
  nota_privada: string;
  estado: string;
  ayudante_user_id: string | null;
  ayudante_nombre: string | null;
  ayudante_zona: string | null;
  ayudante_frase: string | null;
  ayudante_hechas: number | null;
  valoracion: number | null;
};

type MensajeRow = { id: string; solicitud_id: string; user_id: string; autor: string; texto: string };

type PerfilRow = {
  user_id: string;
  nombre: string;
  zona: string;
  frase: string;
  telefono: string;
  alertas?: boolean;
  foto?: string;
  disponible?: boolean;
  desde?: string;
  hasta?: string;
  dias?: string;
  disponible_el?: string;
};

export type PublicarData = {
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
  lat: number | null;
  lng: number | null;
};

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function asEstado(value: string): Estado {
  if (value === "coordinando" || value === "respondida" || value === "en-camino" || value === "hecha") return value;
  return "abierta";
}

function asUrgencia(value: string): Urgencia {
  if (value === "hoy" || value === "semana" || value === "flexible") return value;
  return "flexible";
}

function publicarData(input: PublicarData): PublicarData {
  const titulo = input.titulo.trim();
  const descripcion = input.descripcion.trim();
  if (titulo.length < 3 || descripcion.length < 3) throw new Error("Faltan datos");
  if (!CATEGORIAS_OK.has(input.categoria)) throw new Error("Categoría");
  return {
    titulo,
    descripcion,
    categoria: input.categoria,
    cuando: input.cuando.trim().slice(0, 40),
    lugarId: input.lugarId,
    urgencia: asUrgencia(input.urgencia),
    whatsapp: telefonoWhatsapp(input.whatsapp),
    telefono: telefonoWhatsapp(input.telefono),
    beneficiario: input.beneficiario.trim().slice(0, 60),
    notaPrivada: input.notaPrivada.trim().slice(0, 280),
    lat: puntoEnBizkaia(input.lat, input.lng)?.lat ?? null,
    lng: puntoEnBizkaia(input.lat, input.lng)?.lng ?? null,
  };
}

async function leerTodo() {
  const sql = await getSql();
  const filas = await sql<SolicitudRow>`select * from solicitudes order by created_at desc`;
  const mensajes = await sql<MensajeRow>`select id, solicitud_id, user_id, autor, texto from mensajes order by created_at asc`;
  const perfiles = await sql<PerfilRow>`select user_id, nombre, zona, frase, telefono from perfiles`;
  return { filas, mensajes, perfiles };
}

function armar(filas: SolicitudRow[], mensajes: MensajeRow[], perfiles: PerfilRow[]): SolicitudPublica[] {
  const porSolicitud = new Map<string, MensajePublico[]>();
  for (const mensaje of mensajes) {
    const lista = porSolicitud.get(mensaje.solicitud_id) ?? [];
    lista.push({ id: mensaje.id, autor: mensaje.autor, texto: mensaje.texto, userId: mensaje.user_id });
    porSolicitud.set(mensaje.solicitud_id, lista);
  }
  const nombres = new Map(perfiles.map((p) => [p.user_id, p.nombre]));
  return filas.map((fila) => ({
    id: fila.id,
    autorId: fila.user_id,
    titulo: fila.titulo,
    descripcion: fila.descripcion,
    categoria: fila.categoria as Categoria,
    cuando: fila.cuando,
    urgencia: asUrgencia(fila.urgencia),
    zona: fila.zona,
    comarca: fila.comarca,
    lat: fila.lat,
    lng: fila.lng,
    beneficiario: fila.beneficiario || "",
    autor: fila.user_id === "semilla" ? fila.titulo && nombres.get(fila.user_id) ? nombres.get(fila.user_id)! : autorDeSemilla(fila.id) : (nombres.get(fila.user_id) ?? "Vecino"),
    estado: asEstado(fila.estado),
    tieneWhatsapp: Boolean(fila.whatsapp),
    ayudante: fila.ayudante_nombre,
    ayudanteZona: fila.ayudante_zona,
    ayudanteFrase: fila.ayudante_frase,
    ayudanteHechas: fila.ayudante_hechas,
    valoracion: fila.valoracion,
    mensajes: porSolicitud.get(fila.id) ?? [],
  }));
}

function autorDeSemilla(id: string) {
  const nombres: Record<string, string> = {
    s1: "María",
    s2: "José",
    s3: "Carmen",
    s4: "Luis",
    s5: "Begoña",
    s6: "Antón",
    s7: "Nekane",
    s8: "Iñaki",
  };
  return nombres[id] ?? "Vecino";
}

export const listarSolicitudes = createServerFn({ method: "GET" }).handler(async () => {
  const { filas, mensajes, perfiles } = await leerTodo();
  return armar(filas, mensajes, perfiles);
});

export const miPerfil = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await asegurarFicha(context.userId);
    const sql = await getSql();
    const rows = await sql<PerfilRow>`
      select user_id, nombre, zona, frase, telefono, alertas, foto, disponible, desde, hasta, dias
      from perfiles where user_id = ${context.userId}
    `;
    return rows[0] ?? null;
  });

export const guardarPerfil = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { nombre: string; zona: string; frase: string; telefono: string }) => ({
    nombre: input.nombre.trim().slice(0, 60),
    zona: input.zona.trim().slice(0, 80) || "Portugalete",
    frase: input.frase.trim().slice(0, 180),
    telefono: telefonoWhatsapp(input.telefono),
  }))
  .handler(async ({ context, data }) => {
    if (data.nombre.length < 2) throw new Error("Nombre");
    const sql = await getSql();
    await sql`
      insert into perfiles (user_id, nombre, zona, frase, telefono)
      values (${context.userId}, ${data.nombre}, ${data.zona}, ${data.frase}, ${data.telefono})
      on conflict (user_id) do update set
        nombre = ${data.nombre},
        zona = ${data.zona},
        frase = ${data.frase},
        telefono = ${data.telefono}
    `;
    return data;
  });

function fechaMadrid() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());
}

function relojMadrid() {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Madrid",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date());
}

function diaMadrid() {
  return new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Madrid", weekday: "short" }).format(new Date());
}

function horaValida(value: string) {
  return /^\d{2}:\d{2}$/.test(value) ? value : "14:00";
}

function diasValidos(value: string): "hoy" | "diario" | "semana" | "finde" {
  if (value === "diario" || value === "semana" || value === "finde" || value === "hoy") return value;
  return "hoy";
}

function fotoValida(value: string) {
  if (!value) return "";
  if (!value.startsWith("data:image/jpeg;base64,") || value.length > 120000) throw new Error("Foto");
  return value;
}

function desplazar(id: string, lat: number, lng: number) {
  let n = 0;
  for (const ch of id) n = (n * 33 + ch.charCodeAt(0)) % 1000;
  const ang = (n / 1000) * Math.PI * 2;
  return { lat: lat + Math.sin(ang) * 0.004, lng: lng + Math.cos(ang) * 0.004 };
}

function sigueLibre(fila: { dias?: string; disponible_el?: string; hasta?: string }) {
  const dias = fila.dias || "hoy";
  if (dias === "hoy") {
    if (fila.disponible_el !== fechaMadrid()) return false;
    return relojMadrid() <= (fila.hasta || "23:59");
  }
  const finde = diaMadrid() === "Sat" || diaMadrid() === "Sun";
  if (dias === "semana") return !finde;
  if (dias === "finde") return finde;
  return true;
}

export const listarVoluntarios = createServerFn({ method: "GET" }).handler(async () => {
  const sql = await getSql();
  const filas = await sql<{
    user_id: string;
    nombre: string;
    zona: string;
    frase: string;
    desde: string;
    hasta: string;
    dias: string;
    disponible_el: string;
    lat: number | null;
    lng: number | null;
  }>`
    select user_id, nombre, zona, frase, desde, hasta, dias, disponible_el, lat, lng
    from perfiles
    where disponible = true
  `;
  return filas.flatMap((fila) => {
    if (!sigueLibre(fila)) return [];
    const lugar = LUGARES.find((item) => item.nombre === fila.zona);
    const marcado = puntoEnBizkaia(fila.lat, fila.lng);
    const punto = marcado ?? (lugar ? desplazar(fila.user_id, lugar.lat, lugar.lng) : null);
    if (!punto || !lugar) return [];
    return [
      {
        id: fila.user_id,
        nombre: fila.nombre || "Vecino",
        zona: fila.zona,
        frase: fila.frase || "",
        desde: fila.desde || "14:00",
        hasta: fila.hasta || "18:00",
        dias: diasValidos(fila.dias || "hoy"),
        lat: punto.lat,
        lng: punto.lng,
      },
    ];
  });
});

export const guardarVoluntario = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { foto: string; disponible: boolean; desde: string; hasta: string; dias: string; lat?: number | null; lng?: number | null }) => {
    const punto = puntoEnBizkaia(input.lat, input.lng);
    return {
      foto: fotoValida(typeof input.foto === "string" ? input.foto : ""),
      disponible: Boolean(input.disponible),
      desde: horaValida(input.desde || ""),
      hasta: horaValida(input.hasta || ""),
      dias: diasValidos(input.dias || ""),
      lat: punto?.lat ?? null,
      lng: punto?.lng ?? null,
    };
  })
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await asegurarFicha(context.userId);
    await sql`
      update perfiles set
        foto = ${data.foto},
        disponible = ${data.disponible},
        desde = ${data.desde},
        hasta = ${data.hasta},
        dias = ${data.dias},
        disponible_el = ${data.dias === "hoy" ? fechaMadrid() : ""},
        lat = coalesce(${data.lat}, lat),
        lng = coalesce(${data.lng}, lng)
      where user_id = ${context.userId}
    `;
    return data;
  });

export const privadas = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const filas = await sql<SolicitudRow>`
      select * from solicitudes
      where user_id = ${context.userId} or ayudante_user_id = ${context.userId}
    `;
    return Promise.all(
      filas.map(async (fila) => {
        const soyAutor = fila.user_id === context.userId;
        const soyAyudante = fila.ayudante_user_id === context.userId;
        const confirmada = fila.estado !== "abierta";
        const telefono = soyAutor || (confirmada && soyAyudante) ? await telefonoPara(fila) : "";
        let foto = "";
        if (confirmada && (soyAutor || soyAyudante)) {
          const otro = soyAutor ? fila.ayudante_user_id : fila.user_id;
          if (otro) {
            const cara = await sql<{ foto: string }>`select foto from perfiles where user_id = ${otro}`;
            const valor = cara[0]?.foto ?? "";
            foto = valor.startsWith("data:image/jpeg;base64,") ? valor : "";
          }
        }
        return {
          id: fila.id,
          whatsapp: soyAutor || soyAyudante ? fila.whatsapp : "",
          telefono,
          notaPrivada: soyAutor || (confirmada && soyAyudante) ? fila.nota_privada : "",
          soyAyudante: confirmada && soyAyudante,
          foto,
        } satisfies Privado;
      }),
    );
  });

export const crearSolicitud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(publicarData)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await asegurarFicha(context.userId);
    const perfil = await sql<PerfilRow>`select user_id, nombre, zona, frase, telefono from perfiles where user_id = ${context.userId}`;
    if (!perfil[0]) throw new Error("Ficha");
    const lugar = lugarPorId(data.lugarId);
    const id = uid();
    const lat = data.lat ?? lugar.lat + (Math.random() - 0.5) * 0.006;
    const lng = data.lng ?? lugar.lng + (Math.random() - 0.5) * 0.006;
    const telefono = data.beneficiario ? data.telefono : data.telefono || perfil[0].telefono || "";
    if (data.beneficiario && !telefono) throw new Error("Teléfono");
    await sql`
      insert into solicitudes (
        id, user_id, titulo, descripcion, categoria, cuando, urgencia, zona, comarca, lat, lng, whatsapp, telefono, beneficiario, nota_privada, estado
      ) values (
        ${id}, ${context.userId}, ${data.titulo}, ${data.descripcion}, ${data.categoria}, ${data.cuando}, ${data.urgencia},
        ${lugar.nombre}, ${lugar.comarca}, ${lat}, ${lng}, ${data.whatsapp}, ${telefono}, ${data.beneficiario}, ${data.notaPrivada}, 'abierta'
      )
    `;
    await avisarCerca(lat, lng, { id, titulo: data.titulo, zona: lugar.nombre, autorId: context.userId });
    return id;
  });

function distanciaKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const p = Math.PI / 180;
  const dLat = (b.lat - a.lat) * p;
  const dLng = (b.lng - a.lng) * p;
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(x)));
}

async function avisarCerca(
  lat: number,
  lng: number,
  aviso: { id: string; titulo: string; zona: string; autorId: string },
) {
  const sql = await getSql();
  const perfiles = await sql<{ user_id: string; zona: string; alertas: boolean | null }>`
    select user_id, zona, alertas from perfiles where user_id <> ${aviso.autorId}
  `;
  for (const perfil of perfiles) {
    if (perfil.alertas === false) continue;
    const lugar = LUGARES.find((item) => item.nombre === perfil.zona);
    if (!lugar || distanciaKm(lugar, { lat, lng }) > 5) continue;
    const ya = await sql<{ id: string }>`
      select id from avisos where user_id = ${perfil.user_id} and solicitud_id = ${aviso.id} limit 1
    `;
    if (ya[0]) continue;
    await sql`
      insert into avisos (id, user_id, solicitud_id, titulo, zona)
      values (${uid()}, ${perfil.user_id}, ${aviso.id}, ${aviso.titulo}, ${aviso.zona})
    `;
  }
}

export const misAvisos = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const filas = await sql<{ id: string; solicitud_id: string; titulo: string; zona: string }>`
      select id, solicitud_id, titulo, zona
      from avisos
      where user_id = ${context.userId} and leida = false
      order by created_at desc
      limit 5
    `;
    return filas.map((fila) => ({
      id: fila.id,
      solicitudId: fila.solicitud_id,
      titulo: fila.titulo,
      zona: fila.zona,
    }));
  });

export const setAlertas = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((valor: boolean) => Boolean(valor))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await asegurarFicha(context.userId);
    await sql`update perfiles set alertas = ${data} where user_id = ${context.userId}`;
    return data;
  });

export const cerrarAviso = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await sql`update avisos set leida = true where id = ${id} and user_id = ${context.userId}`;
  });

export const editarSolicitud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: PublicarData & { id: string }) => ({ ...publicarData(input), id: input.id }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const lugar = lugarPorId(data.lugarId);
    const actual = await sql<{ zona: string }>`select zona from solicitudes where id = ${data.id} and user_id = ${context.userId}`;
    if (!actual[0]) return;
    const mismo = actual[0].zona === lugar.nombre;
    if (mismo) {
      await sql`
        update solicitudes set
          titulo = ${data.titulo},
          descripcion = ${data.descripcion},
          categoria = ${data.categoria},
          cuando = ${data.cuando},
          urgencia = ${data.urgencia},
          whatsapp = ${data.whatsapp},
          telefono = ${data.telefono},
          beneficiario = ${data.beneficiario},
          nota_privada = ${data.notaPrivada}
        where id = ${data.id} and user_id = ${context.userId}
      `;
      return;
    }
    await sql`
      update solicitudes set
        titulo = ${data.titulo},
        descripcion = ${data.descripcion},
        categoria = ${data.categoria},
        cuando = ${data.cuando},
        urgencia = ${data.urgencia},
        zona = ${lugar.nombre},
        comarca = ${lugar.comarca},
        lat = ${data.lat ?? lugar.lat},
        lng = ${data.lng ?? lugar.lng},
        whatsapp = ${data.whatsapp},
        telefono = ${data.telefono},
        beneficiario = ${data.beneficiario},
        nota_privada = ${data.notaPrivada}
      where id = ${data.id} and user_id = ${context.userId}
    `;
  });

export const borrarSolicitud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await sql`delete from mensajes where solicitud_id = ${id} and exists (select 1 from solicitudes where id = ${id} and user_id = ${context.userId})`;
    await sql`delete from solicitudes where id = ${id} and user_id = ${context.userId}`;
  });

async function asegurarFicha(userId: string) {
  const sql = await getSql();
  const ya = await sql<{ user_id: string }>`select user_id from perfiles where user_id = ${userId}`;
  if (ya[0]) return;
  const cuenta = await sql<{ name: string }>`select name from "user" where id = ${userId}`;
  const nombre = (cuenta[0]?.name || "Vecino").trim().slice(0, 60) || "Vecino";
  await sql`
    insert into perfiles (user_id, nombre, zona, frase, telefono)
    values (${userId}, ${nombre}, 'Portugalete', '', '')
    on conflict (user_id) do nothing
  `;
}

async function fichaAyudante(userId: string) {
  await asegurarFicha(userId);
  const sql = await getSql();
  const perfil = await sql<PerfilRow>`select user_id, nombre, zona, frase, telefono from perfiles where user_id = ${userId}`;
  const hechas = await sql<{ n: number }>`
    select count(*)::int as n from solicitudes where ayudante_user_id = ${userId} and estado = 'hecha'
  `;
  return {
    nombre: perfil[0]?.nombre || "Vecino",
    zona: perfil[0]?.zona || "",
    frase: perfil[0]?.frase || "",
    telefono: perfil[0]?.telefono || "",
    hechas: hechas[0]?.n ?? 0,
    tieneFicha: Boolean(perfil[0]),
  };
}

async function telefonoPara(fila: { telefono: string; user_id: string }) {
  if (fila.telefono) return fila.telefono;
  const sql = await getSql();
  const perfil = await sql<{ telefono: string }>`select telefono from perfiles where user_id = ${fila.user_id}`;
  return perfil[0]?.telefono || "";
}

export const marcarSolicitud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; estado: "respondida" | "en-camino"; texto?: string }) => input)
  .handler(async ({ context, data }) => {
    const ficha = await fichaAyudante(context.userId);
    if (!ficha.tieneFicha) throw new Error("Ficha");
    const sql = await getSql();
    const texto =
      data.texto?.trim() ||
      (data.estado === "en-camino" ? "Ya voy de camino." : "Puedo ayudar. Cuenta conmigo.");
    const estado = data.estado === "en-camino" ? "en-camino" : "respondida";
    const updated = await sql<{ id: string; telefono: string; user_id: string; whatsapp: string }>`
      update solicitudes set
        estado = case when estado = 'en-camino' and ${estado} = 'respondida' then 'en-camino' else ${estado} end,
        ayudante_user_id = ${context.userId},
        ayudante_nombre = ${ficha.nombre},
        ayudante_zona = ${ficha.zona},
        ayudante_frase = ${ficha.frase},
        ayudante_hechas = ${ficha.hechas}
      where id = ${data.id} and user_id <> ${context.userId} and estado <> 'hecha'
        and (ayudante_user_id is null or ayudante_user_id = ${context.userId})
      returning id, telefono, user_id, whatsapp
    `;
    if (!updated[0]) throw new Error("No");
    await sql`
      insert into mensajes (id, solicitud_id, user_id, autor, texto)
      values (${uid()}, ${data.id}, ${context.userId}, ${ficha.nombre}, ${texto})
    `;
    const telefono = await telefonoPara(updated[0]);
    return { telefono, whatsapp: updated[0].whatsapp || telefono };
  });

export const enviarMensaje = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; texto: string }) => ({ id: input.id, texto: input.texto.trim().slice(0, 500) }))
  .handler(async ({ context, data }) => {
    if (!data.texto) return;
    const ficha = await fichaAyudante(context.userId);
    if (!ficha.tieneFicha) throw new Error("Ficha");
    const sql = await getSql();
    await sql`
      insert into mensajes (id, solicitud_id, user_id, autor, texto)
      select ${uid()}, ${data.id}, ${context.userId}, ${ficha.nombre}, ${data.texto}
      where exists (select 1 from solicitudes where id = ${data.id})
    `;
  });

export const completarSolicitud = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; valoracion: number }) => ({
    id: input.id,
    valoracion: Math.min(5, Math.max(1, Math.round(input.valoracion))),
  }))
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    await sql`
      update solicitudes set estado = 'hecha', valoracion = ${data.valoracion}
      where id = ${data.id}
        and estado <> 'abierta'
        and (user_id = ${context.userId} or ayudante_user_id = ${context.userId})
    `;
  });

export const noAsistir = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; motivo: string }) => {
    const motivo = input.motivo.trim().slice(0, 300);
    if (motivo.length < 8) throw new Error("Motivo");
    return { id: input.id, motivo };
  })
  .handler(async ({ context, data }) => {
    const ficha = await fichaAyudante(context.userId);
    const sql = await getSql();
    const updated = await sql<{ id: string }>`
      update solicitudes set
        estado = 'abierta',
        ayudante_user_id = null,
        ayudante_nombre = null,
        ayudante_zona = null,
        ayudante_frase = null,
        ayudante_hechas = null
      where id = ${data.id}
        and ayudante_user_id = ${context.userId}
        and estado in ('respondida', 'en-camino', 'coordinando')
      returning id
    `;
    if (!updated[0]) return;
    const texto = `No puedo asistir. ${data.motivo}`;
    await sql`
      insert into mensajes (id, solicitud_id, user_id, autor, texto)
      values (${uid()}, ${data.id}, ${context.userId}, ${ficha.nombre}, ${texto})
    `;
  });
