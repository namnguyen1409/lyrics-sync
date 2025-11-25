import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { UploadCloud, Music2, Video, Trash } from "lucide-react";
import type { ExtractionProgress } from "@/lib/audioExtractor";

interface AudioUploaderProps {
  extracting: boolean;
  extractProgress: ExtractionProgress | null;
  onUploaded: (file: File) => void;
  audioFile: File | null;
  onRemove: () => void;
}

export function AudioUploader({
  extracting,
  extractProgress,
  onUploaded,
  audioFile,
  onRemove,
}: AudioUploaderProps) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length === 0) return;
      onUploaded(accepted[0]);
    },
    [onUploaded]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
    accept: {
      "audio/*": [],
      "video/*": [],
    },
  });

  return (
    <Card className="p-5 border border-border bg-card shadow-sm">
      {extracting ? (
        // Extracting
        <div className="text-center space-y-4 py-10">
          <Video className="w-10 h-10 mx-auto text-primary animate-pulse" />
          <p className="text-sm text-muted-foreground">
            Extracting audio from video…
          </p>

          <Progress value={extractProgress?.progress ?? 0} className="h-2" />

          <div className="text-xs text-muted-foreground">
            {extractProgress?.message}
            {extractProgress?.progress !== undefined && (
              <> — {Math.round(extractProgress.progress)}%</>
            )}
          </div>
        </div>
      ) : !audioFile ? (
        // Dropzone
        <div
          {...getRootProps()}
          className={cn(
            "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition",
            "border-border hover:border-primary",
            isDragActive && "border-primary bg-primary/10"
          )}
        >
          <input {...getInputProps()} />

          <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground mb-3" />

          <h3 className="font-semibold text-lg">Upload Audio or Video</h3>

          <p className="text-sm text-muted-foreground mt-1">
            MP3, WAV, OGG, MP4, WebM — Max 50MB
          </p>
        </div>
      ) : (
        // Selected file
        <div className="p-4 flex items-center justify-between bg-muted/40 rounded-xl">
          <div className="flex items-center gap-3">
            {audioFile.type.startsWith("video/") ? (
              <Video className="text-primary w-6 h-6" />
            ) : (
              <Music2 className="text-primary w-6 h-6" />
            )}

            <div>
              <p className="font-medium">{audioFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(audioFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            </div>
          </div>

          <Button
            variant="destructive"
            size="icon"
            onClick={onRemove}
          >
            <Trash className="w-4 h-4" />
          </Button>
        </div>
      )}
    </Card>
  );
}
