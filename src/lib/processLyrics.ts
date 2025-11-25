import type { LyricLine, LyricWord } from "@/types/types"
import { v4 as uuidv4 } from "uuid"

// ---- WORD SPLITTER ----
const splitIntoWords = (text: string): LyricWord[] => {
  return text
    .trim()
    .split(/\s+/)
    .map((word) => ({
      id: uuidv4(),
      text: word,
      timestamp: null,
      isActive: false,
    }))
}

// ---- SMART PARSER ----
export const processLyrics = (
  text: string,
  mode: "line" | "paragraph" | "separator"
): LyricLine[] => {
  if (!text?.trim()) return []

  // PRE-SPLIT SECTIONS BASED ON MODE
  let sections: string[] = []

  switch (mode) {
    case "line":
      sections = text
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean)
      break

    case "paragraph":
      sections = text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
      break

    case "separator":
      sections = text
        .split(/\n\s*(?:---|===)\s*\n/)
        .map((s) => s.trim())
        .filter(Boolean)
      break

    default:
      return []
  }

  const final: LyricLine[] = []

  const isPhonetic = (s: string) => /^\([^)]+\)$/.test(s)
  const isTranslation = (s: string) => /^\[[^\]]+\]$/.test(s)
  const isNote = (s: string) =>
    /^(#|\/\/|Note:|Ghi chú:)/i.test(s)

  for (let block of sections) {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)

    let current = {
      main: "",
      phonetic: "",
      translation: "",
      notes: "",
      additional: [] as any[],
    }

    const flush = () => {
      if (!current.main) return

      final.push({
        id: uuidv4(),
        text: current.main,
        timestamp: null,
        endTime: null,
        isActive: false,
        phonetic: current.phonetic || undefined,
        translation: current.translation || undefined,
        notes: current.notes || undefined,
        additionalLines:
          current.additional.length > 0 ? current.additional : undefined,
        words: splitIntoWords(current.main),
      })

      // reset
      current = {
        main: "",
        phonetic: "",
        translation: "",
        notes: "",
        additional: [],
      }
    }

    let hasMeta = false

    for (const line of lines) {
      const p = isPhonetic(line)
      const t = isTranslation(line)
      const n = isNote(line)
      const isMeta = p || t || n

      // CASE 1: MAIN LINE
      const isNormal = !isMeta

      if (isNormal) {
        // nếu đã có main + meta → group mới
        if (current.main && hasMeta) {
          flush()
        }

        // nếu đã có main nhưng không meta → group mới (tách câu)
        else if (current.main && !hasMeta) {
          flush()
        }

        current.main = line
        continue
      }

      // CASE 2: PHONETIC
      if (p) {
        const txt = line.slice(1, -1)
        current.phonetic = txt
        current.additional.push({ type: "phonetic", text: txt })
        hasMeta = true
        continue
      }

      // CASE 3: TRANSLATION
      if (t) {
        const txt = line.slice(1, -1)
        current.translation = txt
        current.additional.push({ type: "translation", text: txt })
        hasMeta = true
        continue
      }

      // CASE 4: NOTES
      if (n) {
        const txt = line.replace(/^(#|\/\/|Note:|Ghi chú:)\s*/i, "")
        current.notes = txt
        current.additional.push({ type: "note", text: txt })
        hasMeta = true
        continue
      }
    }

    flush()
  }

  return final
}
