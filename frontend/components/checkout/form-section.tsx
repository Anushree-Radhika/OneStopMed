import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

type Props = { icon: LucideIcon; title: string; subtitle: string; children: ReactNode }

export function FormSection({ icon: Icon, title, subtitle, children }: Props) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-full">
          <Icon className="text-primary h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-semibold">{title}</h3>
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  )
}
