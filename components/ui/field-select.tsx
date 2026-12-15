"use client"

import * as React from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface FieldSelectOption {
  value: string
  label: string
}

const EMPTY = "__empty__"

/**
 * Styled select that behaves like a native <select> inside plain HTML forms:
 * it submits `name=value`, supports an empty option, and can be controlled
 * or uncontrolled.
 */
export function FieldSelect({
  id,
  name,
  options,
  value,
  defaultValue = "",
  onValueChange,
  placeholder,
  icon,
  className,
}: {
  id?: string
  name?: string
  options: FieldSelectOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  icon?: React.ReactNode
  className?: string
}) {
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  const change = (v: string) => {
    const next = v === EMPTY ? "" : v
    setInner(next)
    onValueChange?.(next)
  }
  return (
    <>
      {name ? <input type="hidden" name={name} value={current} /> : null}
      <Select value={current === "" ? EMPTY : current} onValueChange={change}>
        <SelectTrigger id={id} className={className}>
          {icon}
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value || EMPTY} value={o.value === "" ? EMPTY : o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  )
}
