import { lugaresPorComarca } from "@/lib/lugares";

export function MunicipioSelect({
  value,
  onChange,
  por,
  todos,
}: {
  value: string;
  onChange: (value: string) => void;
  por: "id" | "nombre";
  todos?: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="field">
      {todos ? <option value="todos">{todos}</option> : null}
      {lugaresPorComarca().map((grupo) => (
        <optgroup key={grupo.comarca} label={grupo.comarca}>
          {grupo.lugares.map((lugar) => (
            <option key={lugar.id} value={por === "id" ? lugar.id : lugar.nombre}>
              {lugar.nombre}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  );
}
