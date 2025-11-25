"use client"

import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"

const colorPresets = ["blue", "emerald", "rose", "violet", "orange"] as const

export function Header() {
  const { theme, setTheme, colorTheme, setColorTheme } = useTheme()

  return (
    <header className="w-full border-b bg-background/50 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto flex items-center justify-between py-4 px-4">
        <h1 className="text-xl font-semibold">My App</h1>

        <div className="flex items-center gap-4">
          {/* Light / Dark / System */}
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={theme === "light" ? "default" : "outline"}
              onClick={() => setTheme("light")}
            >
              Light
            </Button>

            <Button
              size="sm"
              variant={theme === "dark" ? "default" : "outline"}
              onClick={() => setTheme("dark")}
            >
              Dark
            </Button>

            <Button
              size="sm"
              variant={theme === "system" ? "default" : "outline"}
              onClick={() => setTheme("system")}
            >
              System
            </Button>
          </div>

          {/* Color Theme */}
          <div className="flex gap-2">
            {colorPresets.map((c) => (
              <Button
                key={c}
                size="sm"
                variant={c === colorTheme ? "default" : "outline"}
                onClick={() => setColorTheme(c)}
              >
                {c}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}
