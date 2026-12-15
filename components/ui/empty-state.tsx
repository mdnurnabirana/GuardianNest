import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { EmptyScene, type SceneName } from "@/components/ui/empty-scene";
import { cn } from "@/lib/utils";

/** Icons that map to a drawn scene; anything else keeps the round icon chip. */
const SCENE_BY_ICON: Record<string, SceneName> = {
  CalendarCheck: "calendar",
  CalendarClock: "calendar",
  CalendarDays: "calendar",
  Heart: "hearts",
  HeartHandshake: "hearts",
  Users: "hearts",
  Star: "star",
  Inbox: "nest",
};

interface EmptyStateProps {
  icon?: LucideIcon;
  scene?: SceneName;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  scene,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const drawn = scene ?? (Icon ? SCENE_BY_ICON[Icon.displayName ?? ""] : undefined);
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center",
        className,
      )}
    >
      {drawn ? (
        <EmptyScene scene={drawn} />
      ) : Icon ? (
        <span className="flex size-12 items-center justify-center rounded-full bg-accent-soft text-primary">
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
      ) : null}
      <h2 className="mt-4 text-lg font-semibold text-ink">{title}</h2>
      {description ? (
        <p className="mt-1 max-w-sm text-sm text-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
