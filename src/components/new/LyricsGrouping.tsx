import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Lightbulb, Minus, Rows, SquareSplitVertical } from "lucide-react"

export type GroupingMode = "line" | "paragraph" | "separator"

interface LyricsGroupingProps {
  mode: GroupingMode
  onChange: (v: GroupingMode) => void
  suggestion?: GroupingMode | null
}

const modeDescriptions = {
  line: "Mỗi dòng là một câu hát riêng biệt.",
  paragraph: "Gom các dòng liên tiếp thành 1 câu (ngăn bởi dòng trống).",
  separator: `Tách câu theo dấu phân cách "---" hoặc "===".`,
}

const modeIcons = {
  line: <Rows className="w-4 h-4" />,
  paragraph: <SquareSplitVertical className="w-4 h-4" />,
  separator: <Minus className="w-4 h-4" />,
}

export function LyricsGrouping({ mode, onChange, suggestion }: LyricsGroupingProps) {
  return (
    <Card className="p-4 bg-card border border-border shadow-sm">
      <Label className="text-sm font-medium mb-2 block">
        Cách gom nhóm lời bài hát
      </Label>

      {/* Select */}
      <Select
        value={mode}
        onValueChange={(v: GroupingMode) => onChange(v)}
      >
        <SelectTrigger className="w-full">
          <SelectValue placeholder="Chọn cách gom nhóm" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="line">
            <div className="flex items-center gap-2">
              {modeIcons.line} Mỗi dòng
            </div>
          </SelectItem>

          <SelectItem value="paragraph">
            <div className="flex items-center gap-2">
              {modeIcons.paragraph} Gom theo đoạn văn
            </div>
          </SelectItem>

          <SelectItem value="separator">
            <div className="flex items-center gap-2">
              {modeIcons.separator} Dấu phân cách (--- / ===)
            </div>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Description */}
      <p className="text-xs text-muted-foreground mt-2">
        {modeDescriptions[mode]}
      </p>

      {/* AI Suggestion */}
      {suggestion && suggestion !== mode && (
        <div className="mt-4 p-3 rounded-md border border-accent/30 bg-accent/10">
          <div className="flex items-center gap-2 text-accent-foreground text-sm">
            <Lightbulb className="w-4 h-4" />
            <span>Hệ thống gợi ý chuyển sang: </span>
            <span className="font-semibold capitalize">{suggestion}</span>
          </div>

          <Button
            size="sm"
            variant="ghost"
            className="mt-2 text-accent-foreground hover:text-accent-foreground/80"
            onClick={() => onChange(suggestion)}
          >
            Áp dụng gợi ý
          </Button>
        </div>
      )}
    </Card>
  )
}
