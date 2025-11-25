import React, { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { Button } from "@/components/ui/button";
import { Play, Pause } from "lucide-react";
import { Card } from "@/components/ui/card";

interface AudioPreviewPlayerProps {
  src?: string | File;
  className?: string;
  playbackRate?: number;
}

const AudioPreviewPlayer: React.FC<AudioPreviewPlayerProps> = ({
  src,
  className,
  playbackRate = 1,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Convert File → URL
  const audioUrl =
    typeof src === "string"
      ? src
      : src instanceof File
      ? URL.createObjectURL(src)
      : null;

  // Init wavesurfer
  useEffect(() => {
    if (!containerRef.current || !audioUrl) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#8884",
      progressColor: "#6d28d9",
      cursorColor: "#facc15",
      height: 70,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      normalize: true,
    });

    wavesurferRef.current = ws;
    ws.load(audioUrl);

    ws.on("ready", () => setDuration(ws.getDuration() || 0));
    ws.on("audioprocess", (t) => setCurrentTime(t));
    ws.on("finish", () => setIsPlaying(false));
    ws.on("play", () => setIsPlaying(true));
    ws.on("pause", () => setIsPlaying(false));
    ws.on("interaction", (t) => setCurrentTime(t));

    return () => {
      ws.destroy();
      if (src instanceof File) URL.revokeObjectURL(audioUrl);
    };
  }, [audioUrl]);

  // Sync playbackRate
  useEffect(() => {
    wavesurferRef.current?.setPlaybackRate(playbackRate);
  }, [playbackRate]);

  const togglePlay = () => wavesurferRef.current?.playPause();

  return (
    <Card className={`w-full p-4 border border-border bg-card ${className}`}>
      <div ref={containerRef} className="w-full" />

      <div className="flex justify-between items-center mt-3">
        <Button variant="outline" size="sm" onClick={togglePlay}>
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4 mr-1" /> Stop
            </>
          ) : (
            <>
              <Play className="w-4 h-4 mr-1" /> Start
            </>
          )}
        </Button>

        <span className="text-xs text-muted-foreground font-mono">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>
      </div>
    </Card>
  );
};

const formatTime = (seconds: number) => {
  if (!seconds) return "0:00.0";
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${min}:${sec.toString().padStart(2, "0")}.${ms}`;
};

export default AudioPreviewPlayer;
