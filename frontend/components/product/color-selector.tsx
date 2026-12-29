export type Color = { name: string; value: string }

type Props = { colors: Color[]; value: string; onChange: (name: string) => void }

export function ColorSelector({ colors, value, onChange }: Props) {
  return (
    <div>
      <h4 className="mb-3 text-lg font-semibold">Color</h4>
      <div className="flex gap-3">
        {colors.map((color) => (
          <button
            key={color.name}
            type="button"
            aria-label={color.name}
            aria-pressed={value === color.name}
            onClick={() => onChange(color.name)}
            style={{ backgroundColor: color.value }}
            className={`h-8 w-8 rounded-full border-2 border-gray-300 transition-transform hover:scale-110 ${
              value === color.name ? "ring-primary ring-2 ring-offset-2" : ""
            }`}
          />
        ))}
      </div>
    </div>
  )
}
