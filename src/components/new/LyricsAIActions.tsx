import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Wand2, Languages, PenLine, Sparkles } from "lucide-react"
import { useState } from "react"

interface LyricsAIActionsProps {
  apiKey: string
  onChangeApiKey: (v: string) => void
  onRun: (type: "improve" | "phonetic" | "translate" | "custom", prompt?: string) => void
  loading: boolean
}

export function LyricsAIActions({
  apiKey,
  onChangeApiKey,
  onRun,
  loading,
}: LyricsAIActionsProps) {
  const [showCustom, setShowCustom] = useState(false)
  const [customPrompt, setCustomPrompt] = useState("")

  return (
    <Card className="p-4 bg-card border border-border shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-primary">Hỗ trợ AI (Gemini)</span>
      </div>

      <div className="space-y-4">
        {/* API KEY FIELD */}
        <div>
          <p className="text-sm text-muted-foreground mb-1">
            Gemini API Key:
          </p>

          <Input
            type="password"
            value={apiKey}
            onChange={(e) => onChangeApiKey(e.target.value)}
            placeholder="Nhập API key từ Google AI Studio"
          />

          <p className="text-xs text-muted-foreground mt-1">
            Lấy key tại{" "}
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              className="text-primary underline-offset-2 hover:underline"
            >
              Google AI Studio
            </a>
          </p>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!apiKey || loading}
            onClick={() => onRun("improve")}
            variant="secondary"
          >
            <Wand2 className="w-4 h-4 mr-1" /> Cải thiện lời
          </Button>

          <Button
            disabled={!apiKey || loading}
            onClick={() => onRun("phonetic")}
            variant="secondary"
          >
            <PenLine className="w-4 h-4 mr-1" /> Thêm phiên âm
          </Button>

          <Button
            disabled={!apiKey || loading}
            onClick={() => onRun("translate")}
            variant="secondary"
          >
            <Languages className="w-4 h-4 mr-1" /> Thêm bản dịch
          </Button>

          <Button
            disabled={!apiKey || loading}
            onClick={() => setShowCustom(!showCustom)}
            variant="outline"
          >
            Prompt tùy chỉnh
          </Button>
        </div>

        {/* CUSTOM PROMPT BOX */}
        {showCustom && (
          <div className="p-3 rounded-lg border border-accent/30 bg-accent/10 space-y-3">
            <Textarea
              rows={4}
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Nhập prompt custom…"
            />

            <div className="flex justify-between">
              <Button
                variant="ghost"
                onClick={() => {
                  setShowCustom(false)
                  setCustomPrompt("")
                }}
                className="text-muted-foreground"
              >
                Hủy
              </Button>

              <Button
                disabled={!apiKey || !customPrompt.trim() || loading}
                onClick={() => onRun("custom", customPrompt)}
              >
                Chạy AI
              </Button>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading && (
          <div className="p-2 rounded border border-primary/30 bg-primary/10 text-center text-primary text-sm">
            AI đang xử lý...
          </div>
        )}
      </div>
    </Card>
  )
}
