"use client"

import { useState } from "react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type DropdownOption = {
  label: string
  value?: string
  icon?: ReactNode
}

type DropdownWithFilterByPriorityProps = {
  buttonLabel?: string
  options: DropdownOption[]
  defaultValue?: string
  onChange?: (value: string) => void
  align?: "start" | "center" | "end"
  className?: string
}

export default function DropdownWithFilterByPriority({
  buttonLabel,
  options,
  defaultValue,
  onChange,
  align = "start",
  className,
}: DropdownWithFilterByPriorityProps) {
  const [selected, setSelected] = useState(
    defaultValue ?? options[0]?.value ?? options[0]?.label ?? ""
  )

  const selectedLabel =
    options.find((option) => (option.value ?? option.label) === selected)?.label ??
    selected

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button>{buttonLabel ?? selectedLabel}</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-52 p-2">
          {options.map((option) => {
            const value = option.value ?? option.label

            return (
              <DropdownMenuItem
                key={value}
                className="flex cursor-pointer items-center gap-2 p-2"
                onClick={() => {
                  setSelected(value)
                  onChange?.(value)
                }}
              >
                {option.icon}
                {option.label}
              </DropdownMenuItem>
            )
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
