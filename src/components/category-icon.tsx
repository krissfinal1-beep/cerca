import { FileText, Heart, PawPrint, Pill, ShoppingBasket, Smartphone, Sparkles, Stethoscope, Users, PersonStanding } from "lucide-react";
import type { Categoria } from "@/lib/cerca";

const map = {
  compra: ShoppingBasket,
  medico: Stethoscope,
  farmacia: Pill,
  acompanar: PersonStanding,
  compania: Users,
  tecnologia: Smartphone,
  gestiones: FileText,
  mascotas: PawPrint,
  tareas: Sparkles,
  otro: Heart,
} as const;

export function CategoryIcon({ id }: { id: Categoria }) {
  const Icon = map[id];
  return (
    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary-deep">
      <Icon className="size-5" aria-hidden />
    </span>
  );
}
