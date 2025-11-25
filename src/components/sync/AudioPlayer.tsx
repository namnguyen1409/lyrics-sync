import React, { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { useStore } from "@/hooks/useStore";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";

interface AudioPlayerProps {
  audioFile?: File;
  className?: string;
  setIsManualSync?: (isManual: boolean) => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({
  audioFile,
  className,
  setIsManualSync,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wavesurferRef = useRef<WaveSurfer | null>(null);

  const {
    isPlaying,
    setIsPlaying,
    setCurrentTime,
    currentTime,
    setDuration,
    playbackRate,
    setPlaybackRate,
  } = useStore();

  const [volume, setVolume] = useState(1);

  // Initialize WaveSurfer
  useEffect(() => {
    if (!containerRef.current || !audioFile) return;

    const url = URL.createObjectURL(audioFile);

    wavesurferRef.current = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#8884", // theme-aware colors will apply bg only
      progressColor: "#6d28d9",
      cursorColor: "#facc15",
      height: 70,
      barWidth: 2,
      barGap: 1,
      barRadius: 2,
      normalize: true,
    });

    wavesurferRef.current.load(url);

    wavesurferRef.current.on("ready", () => {
      setDuration(wavesurferRef.current?.getDuration() || 0);
    });

    wavesurferRef.current.on("audioprocess", (time) => {
      setCurrentTime(time);
    });

    wavesurferRef.current.on("finish", () => setIsPlaying(false));
    wavesurferRef.current.on("play", () => setIsPlaying(true));
    wavesurferRef.current.on("pause", () => setIsPlaying(false));

    wavesurferRef.current.on("interaction", (t) => {
      setCurrentTime(t);
      setIsManualSync?.(false);
    });

    return () => {
      wavesurferRef.current?.destroy();
      URL.revokeObjectURL(url);
    };
  }, [audioFile]);

  // Sync play/pause
  useEffect(() => {
    if (!wavesurferRef.current) return;
    const isWSPlaying = wavesurferRef.current.isPlaying();
    if (isPlaying && !isWSPlaying) wavesurferRef.current.play();
    if (!isPlaying && isWSPlaying) wavesurferRef.current.pause();
  }, [isPlaying]);

  // Sync speed
  useEffect(() => {
    wavesurferRef.current?.setPlaybackRate(playbackRate);
  }, [playbackRate]);

  // External seek sync
  useEffect(() => {
    if (!wavesurferRef.current) return;
    const diff = Math.abs(
      currentTime - wavesurferRef.current.getCurrentTime()
    );
    if (diff > 0.1) wavesurferRef.current.setTime(currentTime);
  }, [currentTime]);

  // Sync volume
  useEffect(() => {
    wavesurferRef.current?.setVolume(volume);
  }, [volume]);

  return (
    <Card
      className={`w-full p-4 border border-border bg-card text-foreground ${className}`}
    >
      {/* WAVEFORM */}
      <div ref={containerRef} className="w-full" />

      {/* Time + Rate */}
      <div className="flex justify-between items-center mt-2 text-xs text-muted-foreground font-mono">
        <span>{formatTime(currentTime)}</span>
        <span>{playbackRate.toFixed(2)}x</span>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mt-4 flex-wrap">
        {/* Play / Pause */}
        <Button
          size="sm"
          onClick={() => setIsPlaying(!isPlaying)}
        >
          {isPlaying ? "Pause" : "Play"}
        </Button>

        {/* Seek Controls */}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const t = Math.max(0, currentTime - 5);
            wavesurferRef.current?.setTime(t);
            setCurrentTime(t);
          }}
        >
          -5s
        </Button>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            const t = currentTime + 5;
            wavesurferRef.current?.setTime(t);
            setCurrentTime(t);
          }}
        >
          +5s
        </Button>

        {/* SPEED */}
        <div className="flex items-center gap-2 ml-4">
          <Label className="text-xs text-muted-foreground">Speed</Label>

          <Slider
            value={[playbackRate]}
            min={0.5}
            max={2}
            step={0.05}
            onValueChange={(v) => setPlaybackRate(v[0])}
            className="w-28"
          />
        </div>

        {/* VOLUME */}
        <div className="flex items-center gap-2 ml-4">
          <Label className="text-xs text-muted-foreground">Vol</Label>

          <Slider
            value={[volume]}
            min={0}
            max={1}
            step={0.02}
            onValueChange={(v) => setVolume(v[0])}
            className="w-24"
          />
        </div>

        {/* RESET SPEED */}
        <Button
          variant="outline"
          size="sm"
          className="ml-2"
          onClick={() => setPlaybackRate(1)}
        >
          Reset
        </Button>
      </div>
    </Card>
  );
};

const formatTime = (seconds: number) => {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${min}:${sec.toString().padStart(2, "0")}.${ms}`;
};

export default AudioPlayer;
