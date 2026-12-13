import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type Props = ComponentProps<typeof Input> & { label: string; id: string }

export function Field({ label, id, ...props }: Props) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} required className="h-11" {...props} />
    </div>
  )
}
