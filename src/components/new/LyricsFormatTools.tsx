import { Card } from "@/components/ui/card"
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Paintbrush } from "lucide-react"

export type TextFormat =
  | "original"
  | "lowercase"
  | "uppercase"
  | "sentence"
  | "title"

interface LyricsFormatToolsProps {
  value: TextFormat
  onChange: (v: TextFormat) => void
  onApply: () => void
}

export function LyricsFormatTools({ value, onChange, onApply }: LyricsFormatToolsProps) {
  return (
    <Card className="p-4 bg-card border border-border shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <Paintbrush className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          Định dạng văn bản
        </span>
      </div>

      {/* Select + Button */}
      <div className="flex items-center gap-3">
        <Select
          value={value}
          onValueChange={(v: TextFormat) => onChange(v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn định dạng" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="original">Giữ nguyên</SelectItem>
            <SelectItem value="lowercase">viết thường toàn bộ</SelectItem>
            <SelectItem value="uppercase">VIẾT HOA TOÀN BỘ</SelectItem>
            <SelectItem value="sentence">Viết hoa đầu câu</SelectItem>
            <SelectItem value="title">Viết Hoa Đầu Từ</SelectItem>
          </SelectContent>
        </Select>

        <Button
          disabled={value === "original"}
          onClick={onApply}
          variant="secondary"
        >
          Áp dụng
        </Button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Chọn định dạng → bấm “Áp dụng” để format toàn bộ lyrics.
      </p>
    </Card>
  )
}
