import { Check, Circle } from "lucide-react"
import { PASSWORD_RULES } from "@/lib/validations/auth"
import { cn } from "@/lib/utils"

/** Live checklist driven by the same rules the server enforces. */
export function PasswordRules({ value }: { value: string }) {
  const passed = PASSWORD_RULES.filter((r) => r.test(value)).length
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex gap-1" aria-hidden="true">
        {PASSWORD_RULES.map((r, i) => (
          <span
            key={r.id}
            className={cn(
              "h-1 flex-1 rounded-full bg-border transition-colors",
              i < passed && (passed === PASSWORD_RULES.length ? "bg-code-moss" : "bg-code-saffron"),
            )}
          />
        ))}
      </div>
      <ul className="space-y-1">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(value)
          return (
            <li
              key={r.id}
              className={cn("flex items-center gap-2 text-xs", ok ? "text-success" : "text-ink-muted")}
            >
              {ok ? <Check className="size-3.5" /> : <Circle className="size-3.5" />}
              <span>{r.label}</span>
              <span className="sr-only">{ok ? "met" : "not met"}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
