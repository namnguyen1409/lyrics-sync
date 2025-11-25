import React, { useRef } from "react"
import { Textarea } from "@/components/ui/textarea"

interface LyricsTextareaProps {
  value: string
  onChange: (value: string) => void
  onContextMenu?: (e: React.MouseEvent<HTMLDivElement>) => void
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void
}

export const LyricsTextarea: React.FC<LyricsTextareaProps> = ({
  value,
  onChange,
  onContextMenu,
  onKeyDown,
}) => {
  const ref = useRef<HTMLTextAreaElement | null>(null)

  return (
    <div onContextMenu={onContextMenu}>
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Nhập lời bài hát, mỗi dòng một câu hát..."
        className="
          min-h-60 font-mono resize-none p-4 
          bg-muted text-foreground placeholder:text-muted-foreground 
          border border-border rounded-lg shadow-sm
        "
      />
    </div>
  )
}
