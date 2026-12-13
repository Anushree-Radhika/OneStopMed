import { Button } from "@/components/ui/button"

type Props = { sizes: string[]; value: string; onChange: (size: string) => void }

export function SizeSelector({ sizes, value, onChange }: Props) {
  return (
    <div>
      <h4 className="mb-3 text-lg font-semibold">Size</h4>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <Button
            key={size}
            size="sm"
            variant={value === size ? "default" : "outline"}
            className="min-w-12"
            aria-pressed={value === size}
            onClick={() => onChange(size)}
          >
            {size}
          </Button>
        ))}
      </div>
    </div>
  )
}
