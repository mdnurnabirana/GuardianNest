import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <ShieldCheck className="size-5" strokeWidth={1.75} />
      </span>
      <span className="font-serif text-xl font-semibold tracking-tight text-ink">
        Guardian<span className="text-primary">Nest</span>
      </span>
    </Link>
  );
}
