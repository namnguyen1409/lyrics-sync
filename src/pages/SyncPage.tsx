import React, { useEffect, useRef, useState } from "react";
import { getProject, saveProject } from "../services/db";
import { exportToLRC, exportToEnhancedLRC } from "../services/exportService";
import { useStore } from "@/hooks/useStore";
import AudioPlayer from "@/components/sync/AudioPlayer";
import { useNavigate, useParams } from "react-router-dom";
import { useAutoDetectLine } from "@/hooks/useAutoDetectLine";
import { useAutoDetectWord } from "@/hooks/useAutoDetectWord";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { useKeyboardSync } from "@/hooks/useKeyboardSync";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const SyncPage: React.FC = () => {
  const {
    project,
    setProject,
    syncMode,
    setSyncMode,
    currentLineIndex,
    currentWordIndex,
    updateLyricLine,
    nextLine,
    prevLine,
    nextWord,
    prevWord,
    currentTime,
    setCurrentTime,
    isPlaying,
    setIsPlaying,
    setLineIndex,
    setWordIndex,
  } = useStore();

  const [isManualSync, setIsManualSync] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const { projectId } = useParams();
  const navigate = useNavigate();
  // Load project
  useEffect(() => {
    (async () => {
      if (!projectId) return navigate("/projects");

      const res = await getProject(projectId);
      if (!res) return navigate("/projects");

      setProject(res);
      setIsLoading(false);
    })();
  }, [projectId]);

  useAutoDetectLine(
    project!,
    currentTime,
    currentLineIndex,
    setLineIndex,
    syncMode
  );
  useAutoDetectWord({
    project,
    syncMode,
    isManualSync,
    currentLineIndex,
    currentWordIndex,
    currentTime,
    setWordIndex,
    setLineIndex,
  });

  useAutoScroll(scrollRef, currentLineIndex);

  useKeyboardSync({
    project,
    syncMode,
    isPlaying,
    currentTime,
    currentLineIndex,
    currentWordIndex,
    updateLyricLine,
    prevLine,
    nextLine,
    nextWord,
    prevWord,
    setIsPlaying,
    setLineIndex,
    setWordIndex,
    setCurrentTime,
    setIsManualSync,
  });
  // Auto-Save periodically
  useEffect(() => {
    if (project) {
      const timer = setTimeout(() => {
        saveProject(project);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [project]);

  if (isLoading || !project)
    return (
      <div className="flex h-screen items-center justify-center text-slate-400">
        Loading Studio...
      </div>
    );

  return (
    <div className="flex flex-col overflow-hidden bg-background text-foreground h-full">
      {/* Header */}
      <header className="flex-none border-b border-border p-4 flex items-center justify-between bg-card">
        <div>
          <h2 className="text-lg font-bold">{project.songTitle}</h2>
          <p className="text-xs text-muted-foreground">{project.artist}</p>
        </div>

        <div className="flex items-center gap-4">
          {/* Sync Mode Switch */}
          <ToggleGroup
            type="single"
            value={syncMode}
            onValueChange={(v) => v && setSyncMode(v as any)}
            className="bg-muted rounded-lg p-1"
          >
            <ToggleGroupItem value="line" className="px-3 py-1 text-sm">
              Line Sync
            </ToggleGroupItem>

            <ToggleGroupItem value="word" className="px-3 py-1 text-sm">
              Word Sync
            </ToggleGroupItem>
          </ToggleGroup>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportToLRC(project)}
          >
            Export LRC
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportToEnhancedLRC(project)}
          >
            Export ELRC
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate("/projects")}
          >
            Exit
          </Button>
        </div>
      </header>

      {/* Main */}
      <div className="flex-1 flex overflow-hidden">
        {/* Lyrics List */}
        <div className="flex-1 relative flex flex-col overflow-hidden">
          <ScrollArea ref={scrollRef} className="flex-1 p-8 pr-6 h-full">
            <div className="space-y-6 p-4">
              {project.lyrics.map((line, idx) => (
                <Card
                  key={line.id}
                  id={`line-${idx}`}
                  onClick={() => {
                    setLineIndex(idx);
                    setWordIndex(-1);
                    if (line.timestamp !== null) setCurrentTime(line.timestamp);
                  }}
                  className={`
                  p-4 cursor-pointer transition-all border-2
                  ${
                    idx === currentLineIndex
                      ? "border-primary shadow-md scale-[1.01]"
                      : "border-transparent hover:bg-muted/40"
                  }
                  ${line.timestamp ? "opacity-100" : "opacity-60"}
                `}
                >
                  {/* Timestamp Row */}
                  <div className="flex justify-between mb-2">
                    <Badge variant="outline" className="font-mono text-xs">
                      {line.timestamp !== null
                        ? formatTime(line.timestamp)
                        : "--:--.--"}
                      <span className="mx-1">-</span>
                      {line.endTime !== null
                        ? formatTime(line.endTime)
                        : "--:--.--"}
                    </Badge>
                  </div>

                  {/* Phonetic */}
                  {line.phonetic && (
                    <p className="text-xs text-muted-foreground mb-1">
                      {line.phonetic}
                    </p>
                  )}

                  {/* Main Text */}
                  <div className="text-xl font-medium leading-relaxed">
                    {syncMode === "word" && line.words ? (
                      <div className="flex flex-wrap gap-1">
                        {line.words.map((word, wIdx) => (
                          <span
                            id={`word-${idx}-${wIdx}`}
                            key={word.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsManualSync(false);
                              setLineIndex(idx);
                              setWordIndex(wIdx);
                              if (word.timestamp)
                                setCurrentTime(word.timestamp);
                            }}
                            className={`
                            px-1 rounded select-none transition-colors
                            ${
                              word.timestamp
                                ? "text-green-500"
                                : "text-foreground"
                            }
                            ${
                              idx === currentLineIndex &&
                              wIdx === currentWordIndex
                                ? "bg-primary/20 ring-1 ring-primary"
                                : "hover:bg-muted/50"
                            }
                          `}
                          >
                            <span className="inline-flex flex-col items-center">
                              {word.text}

                              {word.timestamp !== null && (
                                <span className="text-[10px] text-primary px-1 rounded mt-0.5 bg-primary/10 leading-none">
                                  {formatTime(word.timestamp)}
                                </span>
                              )}

                              {word.endTime && (
                                <span className="text-[10px] text-pink-400 px-1 rounded mt-0.5 bg-pink-500/10 leading-none">
                                  {formatTime(word.endTime)}
                                </span>
                              )}
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      line.text
                    )}
                  </div>

                  {/* Translation */}
                  {line.translation && (
                    <p className="text-sm text-muted-foreground italic mt-1">
                      {line.translation}
                    </p>
                  )}
                </Card>
              ))}

              {/* Padding bottom */}
              <div className="h-40" />
            </div>
          </ScrollArea>

          {/* Floating Keyboard Hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-card border border-border rounded-full px-6 py-2 flex items-center gap-4 text-xs shadow-lg">
            <span>Space: Sync Line</span>
            <Separator orientation="vertical" className="h-4" />
            <span>Right Arrow: Sync Word</span>
            <Separator orientation="vertical" className="h-4" />
            <span>Down: Skip</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="flex-none border-t border-border p-4 bg-card">
        <AudioPlayer
          audioFile={project.audioFile}
          setIsManualSync={setIsManualSync}
        />
      </footer>
    </div>
  );
};

const formatTime = (seconds: number) => {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${min.toString().padStart(2, "0")}:${sec
    .toString()
    .padStart(2, "0")}.${ms.toString().padStart(2, "0")}`;
};

export default SyncPage;
