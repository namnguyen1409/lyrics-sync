import type { ProjectData } from "@/types/types";
import { useEffect } from "react";

export interface UseKeyboardSyncParams {
    project: ProjectData | null;
    syncMode: "line" | "word";
    isPlaying: boolean;
    currentTime: number;
    currentLineIndex: number;
    currentWordIndex: number;
    updateLyricLine: (lineIndex: number, newLineData: any) => void;
    nextLine: () => void;
    prevLine: () => void;
    nextWord: () => void;
    prevWord: () => void;
    setIsPlaying: (playing: boolean) => void;
    setLineIndex: (index: number) => void;
    setWordIndex: (index: number) => void;
    setCurrentTime: (time: number) => void;
    setIsManualSync: (isManual: boolean) => void;
}

export const useKeyboardSync = ({
    project,
    syncMode,
    isPlaying,
    currentTime,
    currentLineIndex,
    currentWordIndex,
    updateLyricLine,
    setIsPlaying,
    setLineIndex,
    setWordIndex,
    setCurrentTime,
    setIsManualSync,
}: UseKeyboardSyncParams) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Avoid triggering when typing in inputs (if any)
            if (
                (e.target as HTMLElement).tagName === "INPUT" ||
                (e.target as HTMLElement).tagName === "TEXTAREA"
            )
                return;

            if (e.code === "Space") {
                e.preventDefault();
                if (!isPlaying) {
                    setIsPlaying(true);
                    return;
                } else {
                    setIsPlaying(false);
                    return;
                }

                // Sync Logic
                // if (project) {
                //     if (syncMode === "line") {
                //         const currentLine = project.lyrics[currentLineIndex];
                //         const updatedLine = { ...currentLine, timestamp: currentTime };
                //         updateLyricLine(currentLineIndex, updatedLine);
                //         nextLine();
                //     } else {
                //         if (syncMode === "word") {
                //             const currentLine = project.lyrics[currentLineIndex];
                //             const updatedLine = { ...currentLine, timestamp: currentTime };
                //             updateLyricLine(currentLineIndex, updatedLine);
                //         }
                //     }
                // }
            }

            if (e.code === "ArrowRight") {
                if (syncMode !== "word" || !project) return;
                e.preventDefault();

                setIsManualSync(true); // <<< CHẶN AUTO-DETECT

                const line = project.lyrics[currentLineIndex];
                const nextLine = project.lyrics[currentLineIndex + 1];

                if (!line.words || line.words.length === 0) return;

                const words = structuredClone(line.words);

                let wIdx = currentWordIndex === -1 ? 0 : currentWordIndex;
                const isLastWord = wIdx === words.length - 1;

                // 1) Start line timestamp nếu là word đầu tiên
                if (wIdx === 0) {
                    line.timestamp = currentTime;
                    words[0].timestamp = currentTime;
                }

                // 2) Timestamp word hiện tại
                if (words[wIdx].timestamp == null) {
                    words[wIdx].timestamp = currentTime;
                }

                // 3) Nếu KHÔNG phải từ cuối → sync word tiếp theo
                if (!isLastWord) {

                    words[wIdx].endTime = currentTime;
                    words[wIdx + 1].timestamp = currentTime;

                    updateLyricLine(currentLineIndex, {
                        ...line,
                        words
                    });

                    setWordIndex(wIdx + 1);
                    return;
                }

                // 4) Nếu LÀ từ cuối
                words[wIdx].endTime = currentTime;

                updateLyricLine(currentLineIndex, {
                    ...line,
                    endTime: currentTime,
                    words
                });

                // 5) Move sang line tiếp theo
                if (nextLine) {
                    const cloneNext = structuredClone(nextLine);
                    cloneNext.timestamp = currentTime;
                    if (cloneNext.words?.length) {
                        cloneNext.words[0].timestamp = currentTime;
                    }

                    updateLyricLine(currentLineIndex + 1, cloneNext);

                    setLineIndex(currentLineIndex + 1);
                    setWordIndex(0);

                    // ❌ KHÔNG nextWord()
                }
            }

            if (e.code === "ArrowLeft") {
                if (syncMode === "word" && project) {
                    e.preventDefault();

                    setIsManualSync(true); // <<< CHẶN AUTO-DETECT
                    let lineIdx = currentLineIndex;
                    let wordIdx = currentWordIndex;

                    const cloneProject = structuredClone(project);

                    const line = cloneProject.lyrics[lineIdx];
                    if (!line.words || line.words.length === 0) return;

                    const words = line.words;

                    // Nếu chưa sync tí nào → ignore
                    if (wordIdx === -1) return;

                    // ❌ 1) Clear timestamp của word hiện tại
                    words[wordIdx].timestamp = null;
                    words[wordIdx].endTime = null;

                    // ❌ 2) Clear endTime của dòng nếu đang ở từ cuối
                    if (line.endTime && wordIdx === words.length - 1) {
                        line.endTime = null;
                    }

                    // Cập nhật line hiện tại vào project clone
                    cloneProject.lyrics[lineIdx] = line;
                    updateLyricLine(lineIdx, line);

                    // ---------------------------------------------
                    // 🔍 3) TÌM NGƯỢC TRÊN TOÀN BỘ BÀI
                    // ---------------------------------------------
                    function findPreviousSyncedWord() {
                        // Bước 1: tìm trong dòng hiện tại trước
                        for (let i = wordIdx - 1; i >= 0; i--) {
                            if (words[i].timestamp != null) {
                                return { lineIdx, wordIdx: i };
                            }
                        }

                        // Bước 2: nếu không có, lùi qua dòng trước
                        for (let prevLine = lineIdx - 1; prevLine >= 0; prevLine--) {
                            const l = cloneProject.lyrics[prevLine];
                            if (!l.words || l.words.length === 0) continue;

                            // tìm từ cuối cùng có timestamp
                            for (let wi = l.words.length - 1; wi >= 0; wi--) {
                                if (l.words[wi].timestamp != null) {
                                    return { lineIdx: prevLine, wordIdx: wi };
                                }
                            }
                        }

                        return null;
                    }

                    const found = findPreviousSyncedWord();

                    if (!found) {
                        // ❌ Không tìm được gì → reset toàn bộ
                        setLineIndex(0);
                        setWordIndex(-1);
                        setCurrentTime(0);
                        return;
                    }

                    // ---------------------------------------------
                    // 4) Highlight + seek về từ vừa tìm được
                    // ---------------------------------------------
                    setLineIndex(found.lineIdx);
                    setWordIndex(found.wordIdx);

                    const foundLine = cloneProject.lyrics[found.lineIdx];
                    const foundWord = foundLine?.words?.[found.wordIdx];
                    const ts = foundWord?.timestamp ?? 0;
                    setCurrentTime(ts);

                    setTimeout(() => {
                        document
                            .getElementById(`word-${found.lineIdx}-${found.wordIdx}`)
                            ?.scrollIntoView({ behavior: "smooth", block: "center" });
                    }, 0);
                }
            }

            if (e.code === "ArrowDown") {
                e.preventDefault();
                if (!project) return;
                setIsManualSync(true); // <<< CHẶN AUTO-DETECT

                // Lấy dòng hiện tại
                const currentLine = project.lyrics[currentLineIndex];
                const nextIndex = currentLineIndex + 1;

                // 1) SET ENDTIME CHO DÒNG TRƯỚC
                const updatedCurrentLine = {
                    ...currentLine,
                    endTime: currentTime, // end = ngay lúc nhấn ArrowDown
                };
                updateLyricLine(currentLineIndex, updatedCurrentLine);

                // 2) CHUYỂN FOCUS SANG DÒNG SAU
                if (nextIndex < project.lyrics.length) {
                    const nextLineData = project.lyrics[nextIndex];

                    // 3) SET STARTTIME CHO DÒNG SAU nếu chưa có
                    const updatedNextLine = {
                        ...nextLineData,
                        timestamp: currentTime,
                    };
                    updateLyricLine(nextIndex, updatedNextLine);

                    setLineIndex(nextIndex);
                    setWordIndex(-1); // reset word sync index
                }
            }
            if (e.code === "ArrowUp") {
                e.preventDefault();
                if (!project) return;
                setIsManualSync(true); // <<< CHẶN AUTO-DETECT

                // Lấy dòng hiện tại
                const curr = project.lyrics[currentLineIndex];

                // 1) XÓA timestamp + endTime của dòng hiện tại
                const clearedCurrent = {
                    ...curr,
                    timestamp: null,
                    endTime: null,
                };
                updateLyricLine(currentLineIndex, clearedCurrent);

                // 2) Nếu đang ở dòng đầu → không cho Up nữa
                if (currentLineIndex === 0) return;

                const prevIndex = currentLineIndex - 1;
                const prevLineData = project.lyrics[prevIndex];

                // 3) Focus lên dòng trước
                setLineIndex(prevIndex);
                setWordIndex(-1);

                // 4) Tua nhạc về timestamp dòng trước (nếu có)
                if (prevLineData.timestamp !== null) {
                    setCurrentTime(prevLineData.timestamp);
                } else {
                    // Nếu dòng trước không có timestamp, dùng fallback
                    setCurrentTime(prevLineData.timestamp ?? 0);
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [project, syncMode, currentLineIndex, currentWordIndex, currentTime, isPlaying]);
};
