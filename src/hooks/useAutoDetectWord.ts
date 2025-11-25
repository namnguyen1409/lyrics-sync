import type { ProjectData } from "@/types/types";
import { useEffect, useMemo, useRef } from "react";

export interface UseAutoDetectWordParams {
  project: ProjectData | null;
  syncMode: "line" | "word";
  isManualSync: boolean;
  currentLineIndex: number;
  currentWordIndex: number;
  currentTime: number;
  setWordIndex: (index: number) => void;
  setLineIndex: (index: number) => void;
}

export const useAutoDetectWord = ({
  project,
  syncMode,
  isManualSync,
  currentLineIndex,
  currentWordIndex,
  currentTime,
  setWordIndex,
  setLineIndex,
}: UseAutoDetectWordParams) => {

  // --- AUTO DETECT WHICH LINE CURRENTTIME BELONGS TO ---
  if (project && syncMode === "word" && !isManualSync) {
    const allLines = project.lyrics;

    for (let i = 0; i < allLines.length; i++) {
      const start = allLines[i].timestamp ?? -Infinity;
      const end = allLines[i].endTime ?? allLines[i + 1]?.timestamp ?? Infinity;

      if (currentTime >= start && currentTime < end) {
        if (i !== currentLineIndex) {
          setLineIndex(i);
          setWordIndex(-1);
        }
        break;
      }
    }
  }


  // cache data cho line hiện tại
  const line = useMemo(() => {
    if (!project) return null;
    return project.lyrics[currentLineIndex] || null;
  }, [project, currentLineIndex]);

  const words = useMemo(() => line?.words ?? [], [line]);

  // nhớ lần highlight cuối để tránh gọi scroll lặp
  const lastWordRef = useRef<number>(-1);

  useEffect(() => {
    if (!line || syncMode !== "word" || isManualSync) return;
    if (words.length === 0) return;

    // ---- DETECT WORD ----
    let newWordIndex = -1;

    for (let i = 0; i < words.length; i++) {
      const start = words[i].timestamp ?? Infinity;
      const end = words[i + 1]?.timestamp ?? Infinity;

      if (currentTime >= start && currentTime < end) {
        newWordIndex = i;
        break;
      }
    }

    // Nếu từ mới và khác từ hiện tại -> update + scroll
    if (newWordIndex !== -1 && newWordIndex !== currentWordIndex) {
      setWordIndex(newWordIndex);

      if (lastWordRef.current !== newWordIndex) {
        lastWordRef.current = newWordIndex;
        document
          .getElementById(`word-${currentLineIndex}-${newWordIndex}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }

    // ---- CHECK LINE END ----
    const endTime =
      line.endTime ?? words[words.length - 1]?.timestamp ?? null;

    if (endTime && currentTime > endTime + 0.05) {
      const next = project!.lyrics[currentLineIndex + 1];
      if (!next) return;

      setLineIndex(currentLineIndex + 1);
      setWordIndex(-1);
      lastWordRef.current = -1;

      setTimeout(() => {
        document
          .getElementById(`line-${currentLineIndex + 1}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 0);
    }
  }, [
    syncMode,
    isManualSync,
    currentTime,
    line,
    words,
    currentLineIndex,
    currentWordIndex,
    project,
    setWordIndex,
    setLineIndex,
  ]);
};
