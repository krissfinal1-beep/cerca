import { Heart } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="grid size-10 place-items-center rounded-full bg-primary-soft text-primary-deep">
        <Heart className="size-5 fill-primary text-primary" aria-hidden />
      </span>
      <span className={`font-display text-2xl font-semibold tracking-tight ${light ? "text-surface" : "text-ink"}`}>
        Cerca
      </span>
    </span>
  );
}
