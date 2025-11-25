import type { ProjectData } from "@/types/types";
import { useEffect } from "react";

export const useAutoDetectLine = (project: ProjectData, currentTime: number, currentLineIndex: number, setLineIndex: (index: number) => void, syncMode: "line" | "word") => {
  useEffect(() => {
    if (!project) return;
    if (syncMode !== "line") return;

    let idx = project.lyrics.findIndex((line, i) => {
      const next = project.lyrics[i + 1];
      const start = line.timestamp ?? -1;
      const end = next?.timestamp ?? Infinity;
      return currentTime >= start && currentTime < end;
    });

    if (idx !== -1 && idx !== currentLineIndex) {
      setLineIndex(idx);
    }
  }, [currentTime, project]);
};
