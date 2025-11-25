import { Card } from "@/components/ui/card"
import { Lightbulb } from "lucide-react"

export function LyricsGuide() {
  return (
    <Card className="p-4 bg-card border border-border shadow-sm">
      {/* Header */}
      <div className="flex items-center gap-2 mb-2">
        <Lightbulb className="w-4 h-4 text-primary" />
        <span className="text-sm font-medium text-primary">
          Hướng dẫn nhập lyrics đa dòng
        </span>
      </div>

      <div className="text-sm text-muted-foreground space-y-4">
        {/* Simple */}
        <div>
          <p className="font-medium text-foreground">1. Mỗi dòng là 1 câu:</p>
          <pre className="bg-muted p-2 rounded text-xs whitespace-pre-wrap">
Lời đầu tiên<br />

Lời thứ hai<br />

Lời thứ ba
          </pre>
        </div>

        {/* Phonetic */}
        <div>
          <p className="font-medium text-foreground">2. Phiên âm (ngoặc đơn):</p>
          <pre className="bg-muted p-2 rounded text-xs whitespace-pre-wrap">
Hello world<br />
(he-lo world)
          </pre>
        </div>

        {/* Translation */}
        <div>
          <p className="font-medium text-foreground">3. Dịch nghĩa (ngoặc vuông):</p>
          <pre className="bg-muted p-2 rounded text-xs whitespace-pre-wrap">
            <code>
春天来了<br />
[Mùa xuân đến rồi]
            </code>
          </pre>
        </div>

        {/* Notes */}
        <div>
          <p className="font-medium text-foreground">4. Ghi chú (# hoặc //):</p>
          <pre className="bg-muted p-2 rounded text-xs whitespace-pre-wrap">
Hello world<br />
// lời chào thế giới
          </pre>
        </div>

        {/* Separator */}
        <div>
          <p className="font-medium text-foreground">5. Dấu phân cách (--- hoặc ===):</p>
          <pre className="bg-muted p-2 rounded text-xs whitespace-pre-wrap">
Câu 1<br />
---<br />
Câu 2
          </pre>
        </div>

        {/* Auto detect */}
        <p className="text-xs text-primary">
          Hệ thống tự động phát hiện: ( ) → phiên âm, [ ] → dịch, # hoặc // → ghi chú, --- → tách câu.
        </p>
      </div>
    </Card>
  )
}
