import { create } from "zustand";
import { persist } from "zustand/middleware";
import { LUGARES } from "@/lib/lugares";

export type { Lugar } from "@/lib/lugares";
export { LUGARES, lugaresPorComarca } from "@/lib/lugares";

export type Categoria =
  | "compra"
  | "medico"
  | "farmacia"
  | "acompanar"
  | "compania"
  | "tecnologia"
  | "gestiones"
  | "mascotas"
  | "tareas"
  | "otro";
export type Estado = "abierta" | "coordinando" | "respondida" | "en-camino" | "hecha";
export type Urgencia = "hoy" | "semana" | "flexible";
export type Idioma = "es" | "eu";

export type Mensaje = {
  id: string;
  autor: string;
  texto: string;
  propio: boolean;
};

export type Solicitud = {
  id: string;
  titulo: string;
  descripcion: string;
  categoria: Categoria;
  cuando: string;
  urgencia?: Urgencia;
  zona: string;
  comarca: string;
  lat: number;
  lng: number;
  autor: string;
  mia: boolean;
  estado: Estado;
  whatsapp?: string;
  telefono?: string;
  beneficiario?: string;
  notaPrivada?: string;
  soyAyudante?: boolean;
  ayudante: string | null;
  ayudanteZona?: string | null;
  ayudanteFrase?: string | null;
  ayudanteHechas?: number | null;
  valoracion: number | null;
  fotoAcuerdo?: string;
  mensajes: Mensaje[];
};

export function textoHorario(dias: string, desde: string, hasta: string, eu: boolean) {
  const cuando =
    dias === "diario"
      ? eu
        ? "Egunero"
        : "Todos los días"
      : dias === "semana"
        ? eu
          ? "Astean zehar"
          : "Entre semana"
        : dias === "finde"
          ? eu
            ? "Asteburuetan"
            : "Fines de semana"
          : eu
            ? "Gaur"
            : "Hoy";
  return eu ? `${cuando}, ${desde}etatik ${hasta}etara` : `${cuando}, de ${desde} a ${hasta}`;
}

export function lugarPorId(id: string) {
  return LUGARES.find((l) => l.id === id) ?? LUGARES.find((l) => l.id === "portugalete") ?? LUGARES[0];
}

const seed: Solicitud[] = [];
export const CATEGORIAS: {
  id: Categoria;
  label: string;
  labelEu: string;
  hint: string;
  hintEu: string;
}[] = [
  { id: "compra", label: "Hacer la compra", labelEu: "Erosketa egin", hint: "Alimentos y productos del día a día", hintEu: "Janaria eta eguneroko gauzak" },
  { id: "medico", label: "Ir al médico", labelEu: "Medikuarengana joan", hint: "Ambulatorio, hospital, sala de espera", hintEu: "Anbulatorioa, ospitalea, itxarongela" },
  { id: "farmacia", label: "Farmacia", labelEu: "Farmazia", hint: "Recoger medicinas o una receta", hintEu: "Sendagaiak edo errezeta jaso" },
  { id: "acompanar", label: "Acompañar", labelEu: "Lagundu joan-etorrian", hint: "Paseos, gestiones y trayectos", hintEu: "Paseoak, gestioak eta bideak" },
  { id: "compania", label: "Hacer compañía", labelEu: "Konpainia egin", hint: "Una visita, charlar un rato", hintEu: "Bisita bat, pixka bat hitz egin" },
  { id: "tecnologia", label: "Ayuda tecnológica", labelEu: "Laguntza teknologikoa", hint: "Móvil, apps, trámites en línea", hintEu: "Mugikorra, aplikazioak, onlineko tramiteak" },
  { id: "gestiones", label: "Papeleo", labelEu: "Paperak", hint: "Banco, correos, citas y papeles", hintEu: "Bankua, posta, hitzorduak eta paperak" },
  { id: "mascotas", label: "Mascotas", labelEu: "Maskotak", hint: "Sacar al perro o cuidar un animal", hintEu: "Txakurra atera edo animalia zaindu" },
  { id: "tareas", label: "Pequeñas tareas", labelEu: "Lan txikiak", hint: "Paquetes, basura, arreglos sencillos", hintEu: "Paketeak, zaborra, konponketa errazak" },
  { id: "otro", label: "Otra ayuda", labelEu: "Beste laguntza bat", hint: "Lo que necesites, o la mano que quieras echar", hintEu: "Behar duzuna, edo eman nahi duzun eskua" },
];

export function nombreCategoria(id: Categoria, idioma: Idioma) {
  const cat = CATEGORIAS.find((c) => c.id === id);
  if (!cat) return id;
  return idioma === "eu" ? cat.labelEu : cat.label;
}

export function pistaCategoria(id: Categoria, idioma: Idioma) {
  const cat = CATEGORIAS.find((c) => c.id === id);
  if (!cat) return "";
  return idioma === "eu" ? cat.hintEu : cat.hint;
}

export function urgenciaDe(item: { urgencia?: Urgencia; cuando?: string }): Urgencia {
  if (item.urgencia === "hoy" || item.urgencia === "semana" || item.urgencia === "flexible") return item.urgencia;
  const cuando = (item.cuando ?? "").toLowerCase();
  if (cuando.includes("hoy") || cuando.includes("mañana") || cuando.includes("gaur")) return "hoy";
  if (cuando.includes("semana") || cuando.includes("jueves") || cuando.includes("aste")) return "semana";
  return "flexible";
}

export function compararUrgencia(a: { urgencia?: Urgencia; cuando?: string }, b: { urgencia?: Urgencia; cuando?: string }) {
  const peso = { hoy: 0, semana: 1, flexible: 2 };
  return peso[urgenciaDe(a)] - peso[urgenciaDe(b)];
}

export function telefonoWhatsapp(raw: string | undefined) {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length === 9) return `34${digits}`;
  if (digits.startsWith("34") && digits.length === 11) return digits;
  return "";
}

export function telefonoVisible(raw: string | undefined) {
  const digits = (raw ?? "").replace(/\D/g, "");
  const local = digits.startsWith("34") && digits.length >= 11 ? digits.slice(2, 11) : digits;
  if (local.length !== 9) return "";
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}

export function telefonoParaLlamar(raw: string | undefined) {
  const tel = telefonoWhatsapp(raw);
  return tel ? `+${tel}` : "";
}

export function etiquetaEstado(estado: string, idioma: Idioma = "es") {
  const eu = idioma === "eu";
  if (estado === "respondida" || estado === "coordinando") return eu ? "Laguntza baieztatuta" : "Ayuda confirmada";
  if (estado === "en-camino") return eu ? "Laguntza bidean da" : "La ayuda va en camino";
  if (estado === "hecha") return eu ? "Laguntza eginda" : "Ayuda hecha";
  return eu ? "Irekita" : "Abierta";
}

export function etiquetaUrgencia(urgencia: Urgencia, idioma: Idioma) {
  if (urgencia === "hoy") return idioma === "eu" ? "Gaur" : "Hoy";
  if (urgencia === "semana") return idioma === "eu" ? "Aste honetan" : "Esta semana";
  return idioma === "eu" ? "Ahal denean" : "Cuando se pueda";
}

type PublicarInput = {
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

export type DiasLibre = "hoy" | "diario" | "semana" | "finde";

export type Voluntario = {
  id: string;
  nombre: string;
  zona: string;
  frase: string;
  desde: string;
  hasta: string;
  dias: DiasLibre;
  lat: number;
  lng: number;
};

export type VoluntarioInput = {
  foto: string;
  disponible: boolean;
  desde: string;
  hasta: string;
  dias: DiasLibre;
  lat: number | null;
  lng: number | null;
};

export type Aviso = {
  id: string;
  solicitudId: string;
  titulo: string;
  zona: string;
};

type CercaState = {
  nombre: string;
  zona: string;
  frase: string;
  telefono: string;
  foto: string;
  disponible: boolean;
  desde: string;
  hasta: string;
  dias: DiasLibre;
  alertas: boolean;
  avisos: Aviso[];
  voluntarios: Voluntario[];
  idioma: Idioma;
  letraGrande: boolean;
  userId: string | null;
  solicitudes: Solicitud[];
  setPerfil: (nombre: string, zona: string, frase: string, telefono: string) => Promise<void>;
  setVoluntario: (input: VoluntarioInput) => Promise<void>;
  setAlertas: (valor: boolean) => Promise<void>;
  cerrarAviso: (id: string) => Promise<void>;
  setIdioma: (idioma: Idioma) => void;
  setLetraGrande: (valor: boolean) => void;
  vincular: (userId: string | null) => Promise<void>;
  publicar: (input: PublicarInput) => Promise<string>;
  eliminar: (id: string) => Promise<void>;
  editar: (id: string, input: PublicarInput) => Promise<void>;
  marcar: (id: string, estado: "respondida" | "en-camino") => Promise<{ telefono: string; whatsapp: string }>;
  ofrecer: (id: string, texto: string) => Promise<{ telefono: string; whatsapp: string }>;
  enviar: (id: string, texto: string) => Promise<void>;
  completar: (id: string, valoracion: number) => Promise<void>;
  noAsistir: (id: string, motivo: string) => Promise<void>;
};

async function api() {
  return import("@/lib/solicitudes.functions");
}

let generacion = 0;

function aplicar(
  lista: Awaited<ReturnType<Awaited<ReturnType<typeof api>>["listarSolicitudes"]>>,
  userId: string | null,
  privados: { id: string; whatsapp: string; notaPrivada: string; telefono: string; soyAyudante: boolean; foto?: string }[],
): Solicitud[] {
  return lista.map((item) => {
    const privado = privados.find((fila) => fila.id === item.id);
    return {
      id: item.id,
      titulo: item.titulo,
      descripcion: item.descripcion,
      categoria: item.categoria,
      cuando: item.cuando,
      urgencia: item.urgencia,
      zona: item.zona,
      comarca: item.comarca,
      lat: item.lat,
      lng: item.lng,
      autor: item.autor,
      mia: item.autorId === userId,
      estado: item.estado,
      whatsapp: privado?.whatsapp || "",
      telefono: privado?.telefono || "",
      beneficiario: item.beneficiario || "",
      notaPrivada: privado?.notaPrivada || "",
      soyAyudante: Boolean(privado?.soyAyudante),
      ayudante: item.ayudante,
      ayudanteZona: item.ayudanteZona,
      ayudanteFrase: item.ayudanteFrase,
      ayudanteHechas: item.ayudanteHechas,
      valoracion: item.valoracion,
      fotoAcuerdo: privado?.foto || "",
      mensajes: item.mensajes.map((mensaje) => ({
        id: mensaje.id,
        autor: mensaje.autor,
        texto: mensaje.texto,
        propio: mensaje.userId === userId,
      })),
    };
  });
}

export const useCerca = create<CercaState>()(
  persist(
    (set, get) => ({
      nombre: "",
      zona: "Portugalete",
      frase: "",
      telefono: "",
      foto: "",
      disponible: false,
      desde: "14:00",
      hasta: "18:00",
      dias: "hoy",
      alertas: true,
      avisos: [],
      voluntarios: [],
      idioma: "es",
      letraGrande: false,
      userId: null,
      solicitudes: seed,
      setIdioma: (idioma) => set({ idioma }),
      setLetraGrande: (letraGrande) => set({ letraGrande }),
      vincular: async (userId) => {
        const mio = ++generacion;
        set({ userId });
        const mod = await api();
        const lista = await mod.listarSolicitudes();
        if (mio !== generacion) return;
        let perfil:
          | {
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
            }
          | null
          | undefined;
        let privados: { id: string; whatsapp: string; notaPrivada: string; telefono: string; soyAyudante: boolean; foto?: string }[] = [];
        let avisos: Aviso[] = [];
        let voluntarios: Voluntario[] = [];
        try {
          voluntarios = await mod.listarVoluntarios();
        } catch {
          voluntarios = [];
        }
        if (userId) {
          try {
            perfil = await mod.miPerfil();
          } catch {
            perfil = undefined;
          }
          try {
            privados = await mod.privadas();
          } catch {
            privados = [];
          }
          try {
            avisos = await mod.misAvisos();
          } catch {
            avisos = [];
          }
        }
        if (mio !== generacion) return;
        set({
          solicitudes: aplicar(lista, userId, privados),
          nombre: perfil === undefined ? get().nombre : (perfil?.nombre ?? ""),
          zona: perfil?.zona || get().zona || "Portugalete",
          frase: perfil === undefined ? get().frase : (perfil?.frase ?? ""),
          telefono: perfil === undefined ? get().telefono : (perfil?.telefono ?? ""),
          foto: perfil === undefined ? get().foto : (perfil?.foto ?? ""),
          disponible: perfil === undefined ? get().disponible : Boolean(perfil?.disponible),
          desde: perfil?.desde || get().desde || "14:00",
          hasta: perfil?.hasta || get().hasta || "18:00",
          dias:
            perfil?.dias === "diario" || perfil?.dias === "semana" || perfil?.dias === "finde" || perfil?.dias === "hoy"
              ? perfil.dias
              : get().dias || "hoy",
          alertas: perfil === undefined ? get().alertas : perfil?.alertas !== false,
          avisos,
          voluntarios,
        });
      },
      setPerfil: async (nombre, zona, frase, telefono) => {
        const mod = await api();
        await mod.guardarPerfil({ data: { nombre, zona, frase, telefono } });
        await get().vincular(get().userId);
      },
      setVoluntario: async (input) => {
        const mod = await api();
        await mod.guardarVoluntario({ data: input });
        await get().vincular(get().userId);
      },
      setAlertas: async (valor) => {
        const anterior = get().alertas;
        set({ alertas: valor });
        try {
          const mod = await api();
          await mod.setAlertas({ data: valor });
          if (valor && typeof Notification !== "undefined" && Notification.permission === "default") {
            void Notification.requestPermission();
          }
        } catch (error) {
          set({ alertas: anterior });
          throw error;
        }
      },
      cerrarAviso: async (id) => {
        set({ avisos: get().avisos.filter((aviso) => aviso.id !== id) });
        const mod = await api();
        await mod.cerrarAviso({ data: id });
      },
      publicar: async (input) => {
        const mod = await api();
        const id = await mod.crearSolicitud({ data: input });
        await get().vincular(get().userId);
        return id;
      },
      eliminar: async (id) => {
        const mod = await api();
        await mod.borrarSolicitud({ data: id });
        await get().vincular(get().userId);
      },
      editar: async (id, input) => {
        const mod = await api();
        await mod.editarSolicitud({ data: { ...input, id } });
        await get().vincular(get().userId);
      },
      marcar: async (id, estado) => {
        generacion += 1;
        const anterior = get().solicitudes;
        set({
          solicitudes: anterior.map((s) =>
            s.id === id && !s.mia
              ? {
                  ...s,
                  estado: s.estado === "en-camino" && estado === "respondida" ? "en-camino" : estado,
                  soyAyudante: true,
                  ayudante: s.ayudante || get().nombre || "Vecino",
                  ayudanteZona: s.ayudanteZona || get().zona,
                  ayudanteFrase: s.ayudanteFrase || get().frase,
                }
              : s,
          ),
        });
        try {
          const eu = get().idioma === "eu";
          const texto =
            estado === "en-camino"
              ? eu
                ? "Bidean nago."
                : "Ya voy de camino."
              : eu
                ? "Lagun dezaket. Nirekin kontatu."
                : "Puedo ayudar. Cuenta conmigo.";
          const mod = await api();
          const aviso = await mod.marcarSolicitud({ data: { id, estado, texto } });
          if (aviso?.telefono || aviso?.whatsapp) {
            set({
              solicitudes: get().solicitudes.map((s) =>
                s.id === id ? { ...s, telefono: aviso.telefono || s.telefono, whatsapp: aviso.whatsapp || s.whatsapp, soyAyudante: true } : s,
              ),
            });
          }
          await get().vincular(get().userId);
          return aviso ?? { telefono: "", whatsapp: "" };
        } catch (error) {
          set({ solicitudes: anterior });
          throw error;
        }
      },
      ofrecer: async (id, texto) => {
        const mod = await api();
        const aviso = await mod.marcarSolicitud({
          data: { id, estado: "respondida", texto: texto.trim() || "Puedo ayudarte." },
        });
        await get().vincular(get().userId);
        return aviso ?? { telefono: "", whatsapp: "" };
      },
      enviar: async (id, texto) => {
        const limpio = texto.trim();
        if (!limpio) return;
        const mod = await api();
        await mod.enviarMensaje({ data: { id, texto: limpio } });
        await get().vincular(get().userId);
      },
      completar: async (id, valoracion) => {
        const mod = await api();
        await mod.completarSolicitud({ data: { id, valoracion } });
        await get().vincular(get().userId);
      },
      noAsistir: async (id, motivo) => {
        const mod = await api();
        await mod.noAsistir({ data: { id, motivo } });
        await get().vincular(get().userId);
      },
    }),
    {
      name: "cerca-prefs",
      skipHydration: true,
      partialize: (state) => ({ idioma: state.idioma, letraGrande: state.letraGrande }),
    },
  ),
);
