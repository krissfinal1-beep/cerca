import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";

export const enviarContacto = createServerFn({ method: "POST" })
  .validator((input: { nombre: string; correo: string; mensaje: string; empresa?: string }) => ({
    nombre: input.nombre.trim().slice(0, 80),
    correo: input.correo.trim().slice(0, 120),
    mensaje: input.mensaje.trim().slice(0, 2000),
    empresa: (input.empresa ?? "").trim(),
  }))
  .handler(async ({ data }) => {
    if (data.empresa) return { ok: true as const };
    if (data.nombre.length < 2 || data.mensaje.length < 8) throw new Error("Faltan datos");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.correo)) throw new Error("Correo");
    const sql = await getSql();
    const id = Math.random().toString(36).slice(2, 10);
    await sql`
      insert into contactos (id, nombre, correo, mensaje)
      values (${id}, ${data.nombre}, ${data.correo}, ${data.mensaje})
    `;
    return { ok: true as const };
  });
