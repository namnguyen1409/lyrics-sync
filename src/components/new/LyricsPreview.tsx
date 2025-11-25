import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { FileText, Volume2, Languages, StickyNote } from "lucide-react"

export interface ParsedLyric {
  id: string | number
  text: string
  phonetic?: string | null
  translation?: string | null
  notes?: string | null
  additionalLines?: string[]
}

interface LyricsPreviewProps {
  items: ParsedLyric[]
  showAll: boolean
  onToggleShowAll: () => void
}

export function LyricsPreview({ items, showAll, onToggleShowAll }: LyricsPreviewProps) {
  if (!items || items.length === 0) return null

  const visibleCount = showAll ? items.length : 5

  return (
    <Card className="p-4 bg-card border border-border shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <FileText className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          Xem trước: {items.length} câu
        </span>
      </div>

      <ScrollArea className="h-48 pr-2">
        <div className="space-y-3">
          {items.slice(0, visibleCount).map((line, idx) => (
            <div
              key={line.id}
              className="p-3 bg-muted/40 border border-border rounded-md"
            >
              <div className="flex items-start gap-2">
                {/* Index */}
                <span className="text-primary font-mono text-xs w-6 text-right">
                  [{idx + 1}]
                </span>

                <div className="flex-1 space-y-1">
                  {/* Main text */}
                  <div className="text-foreground font-medium">{line.text}</div>

                  {/* Phonetic */}
                  {line.phonetic && (
                    <div className="text-muted-foreground text-xs flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-primary" />
                      ({line.phonetic})
                    </div>
                  )}

                  {/* Translation */}
                  {line.translation && (
                    <div className="text-muted-foreground text-xs flex items-center gap-1">
                      <Languages className="w-3 h-3 text-primary" />
                      [{line.translation}]
                    </div>
                  )}

                  {/* Notes */}
                  {line.notes && (
                    <div className="text-muted-foreground text-xs flex items-center gap-1">
                      <StickyNote className="w-3 h-3 text-primary" />
                      {line.notes}
                    </div>
                  )}

                  {/* Additional lines */}
                  {!!line.additionalLines?.length && (
                    <div className="text-muted-foreground text-xs">
                      +{line.additionalLines.length} dòng bổ sung
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Toggle */}
      {items.length > 5 && (
        <div className="flex justify-center mt-3">
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80"
            onClick={onToggleShowAll}
          >
            {showAll ? "Thu gọn" : `Xem thêm ${items.length - 5} câu`}
          </Button>
        </div>
      )}
    </Card>
  )
}
