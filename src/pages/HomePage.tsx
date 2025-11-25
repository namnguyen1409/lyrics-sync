import React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useNavigate } from 'react-router-dom';

const HomePage: React.FC = () => {
  const onNavigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-6">

      {/* Background Glow (dùng primary, không hardcode màu) */}
      <div className="absolute top-20 left-20 w-72 h-72 bg-primary/20 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />

      <Card className="relative z-10 w-full max-w-2xl bg-card/70 backdrop-blur-xl border border-border shadow-xl">
        <CardHeader className="text-center space-y-4">
          
          <CardTitle className="text-4xl md:text-6xl font-bold tracking-tight text-primary">
            LyricalSync Pro
          </CardTitle>

          <CardDescription className="text-base text-muted-foreground leading-relaxed">
            A precision lyric synchronization studio with full support for phonetics,
            translations, multi-line structure & word-by-word timing.
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col sm:flex-row gap-4 justify-center mt-6">

          {/* Primary button theo theme */}
          <Button
            size="lg"
            onClick={() => onNavigate("new")}
            className="font-semibold px-8 py-6 rounded-xl text-lg shadow-lg transition-all"
          >
            Create New Project
          </Button>

          {/* Outline button theo theme */}
          <Button
            variant="outline"
            size="lg"
            onClick={() => onNavigate("projects")}
            className="font-semibold px-8 py-6 rounded-xl text-lg transition-all"
          >
            View Projects
          </Button>

        </CardContent>
      </Card>
    </div>
  )
}

export default HomePage
