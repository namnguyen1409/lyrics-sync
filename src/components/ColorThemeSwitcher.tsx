"use client"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

const colors = ["blue", "emerald", "rose", "violet", "orange"] as const

export function ColorThemeSwitcher() {
  const { colorTheme, setColorTheme } = useTheme()

  return (
    <div className="flex gap-2">
      {colors.map((c) => (
        <Button
          key={c}
          variant={c === colorTheme ? "default" : "outline"}
          onClick={() => setColorTheme(c)}
        >
          {c}
        </Button>
      ))}
    </div>
  )
}
