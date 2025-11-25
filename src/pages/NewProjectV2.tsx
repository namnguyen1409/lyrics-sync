import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { AudioUploader } from "@/components/new/AudioUploader";
import AudioPreviewPlayer from "@/components/new/AudioPreviewPlayer";
import { LyricsGrouping } from "@/components/new/LyricsGrouping";

import { processLyrics } from "@/lib/processLyrics";
import { saveProject } from "@/services/db";
import { useStore } from "@/hooks/useStore";

import {
  audioExtractor,
  extractAudioFallback,
  type ExtractionProgress,
} from "@/lib/audioExtractor";
import {
  LyricsFormatTools,
  type TextFormat,
} from "@/components/new/LyricsFormatTools";
import { LyricsTextarea } from "@/components/new/LyricsTextareaProps";
import { LyricsAIActions } from "@/components/new/LyricsAIActions";
import { LyricsPreview } from "@/components/new/LyricsPreview";
import { LyricsGuide } from "@/components/new/LyricsGuide";

export default function NewProjectPage() {
  const navigate = useNavigate();
  const setProject = useStore((s) => s.setProject);

  // --- State ---
  const [songTitle, setSongTitle] = useState("");
  const [artist, setArtist] = useState("");

  const [lyrics, setLyrics] = useState("");
  const [groupMode, setGroupMode] = useState<
    "line" | "paragraph" | "separator"
  >("line");

  const [textFormat, setTextFormat] = useState<TextFormat>("original");
  const [parsedLyrics, setParsedLyrics] = useState<any[]>([]);
  const [showAllPreview, setShowAllPreview] = useState(false);

  const [apiKey, setApiKey] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractionProgress, setExtractionProgress] =
    useState<ExtractionProgress | null>(null);

  const [suggestedMode, setSuggestedMode] = useState<
    "line" | "paragraph" | "separator"
  >("line");

  // ------------------------------------------
  // AUDIO UPLOAD / EXTRACT
  // ------------------------------------------
  const extractAudioFromVideo = async (videoFile: File) => {
    try {
      setExtractionProgress({
        progress: 0,
        stage: "loading",
        message: "Đang chuẩn bị trích xuất âm thanh...",
      });

      let audio;
      try {
        audio = await audioExtractor.extractAudio(
          videoFile,
          setExtractionProgress
        );
      } catch {
        audio = await extractAudioFallback(videoFile, setExtractionProgress);
      }

      setExtractionProgress({
        progress: 100,
        stage: "complete",
        message: "Trích xuất thành công!",
      });

      return audio;
    } catch (e) {
      setExtractionProgress({
        progress: 100,
        stage: "error",
        message: "Lỗi trích xuất.",
      });
    }
  };

  const handleUpload = async (file: File) => {
    setExtracting(true);

    if (file.type.startsWith("video/")) {
      const result = await extractAudioFromVideo(file);
      if (!result) return setExtracting(false);
      setAudioFile(result);
      setAudioUrl(URL.createObjectURL(result));
    } else {
      setAudioFile(file);
      setAudioUrl(URL.createObjectURL(file));
    }

    setExtracting(false);
  };

  // ------------------------------------------
  // FORMAT APPLY
  // ------------------------------------------
  const applyTextFormat = () => {
    if (!lyrics.trim()) return;

    let newLyrics = lyrics;

    switch (textFormat) {
      case "lowercase":
        newLyrics = lyrics.toLowerCase();
        break;

      case "uppercase":
        newLyrics = lyrics.toUpperCase();
        break;

      case "sentence":
        newLyrics = lyrics
          .toLowerCase()
          .replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
        break;

      case "title":
        newLyrics = lyrics.replace(
          /\w\S*/g,
          (w) => w[0].toUpperCase() + w.slice(1).toLowerCase()
        );
        break;
    }

    setLyrics(newLyrics);
  };

  // ------------------------------------------
  // AI ACTION
  // ------------------------------------------
  const callGeminiAPI = async (prompt: string): Promise<string> => {
    if (!apiKey.trim()) {
      throw new Error("Vui lòng nhập Gemini API Key");
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey.trim(),
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: prompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Lỗi khi gọi Gemini API");
    }

    const data = await response.json();
    const resultText =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Không có phản hồi từ AI";

    console.log("Gemini API Response:", data);
    console.log("Extracted text:", resultText);

    return resultText;
  };

  const generateAIPrompt = (
    lyrics: string,
    taskType: "improve" | "phonetic" | "translate"
  ): string => {
    const baseRules = `
QUY TẮC CƠ BẢN - TUÂN THỦ NGHIÊM NGẶT:
1. CHỈ trả về kết quả cuối cùng, KHÔNG giải thích, KHÔNG mô tả, KHÔNG thêm văn bản phụ
2. KHÔNG thêm tiêu đề, header, footer hay ghi chú gì thêm
`;

    switch (taskType) {
      case "improve":
        return `${baseRules}

NHIỆM VỤ: Cải thiện chất lượng lời bài hát
- TỰ ĐỘNG nhận diện phần phiên âm, dịch nghĩa 
- phần lời bài hát giữ nguyên không thay đổi
- phần phiên âm phải đưa vào nằm trong ngoặc đơn ( )
- phần dịch nghĩa đưa vào nằm trong ngoặc vuông [ ]
- Lời, phiên âm, dịch mỗi thứ một dòng
- Dùng dấu phân cách (--- hoặc ===) để phân tách các nhóm
- không để dòng trống tồn tại

VÍ DỤ:
Input: "Anh yeu em nhieu lam"
Output: "Anh yêu em rất nhiều"

TEXT CẦN CẢI THIỆN:
${lyrics}`;

      case "phonetic":
        return `${baseRules}

NHIỆM VỤ: Thêm phiên âm tiếng Việt
- PHIÊN ÂM là cách đọc từng từ bằng chữ cái Latin đơn giản
- Với mỗi dòng lời bài hát, thêm 1 dòng phiên âm ngay bên dưới
- Phiên âm phải được bao quanh bởi dấu ngoặc đơn: (phiên âm)
- Phiên âm phải dễ đọc, rõ ràng cho người nước ngoài
- TỰ ĐỘNG thêm dấu ngoặc đơn ( ) xung quanh phiên âm

FORMAT BẮT BUỘC:
Dòng lời gốc
(phiên âm của dòng đó)

VÍ DỤ:
Input: 
"Xin chào Việt Nam
Tôi yêu quê hương"

Output:
"Xin chào Việt Nam
(Xin chao Viet Nam)
Tôi yêu quê hương
(Toi yeu que huong)"

TEXT CẦN THÊM PHIÊN ÂM:
${lyrics}`;

      case "translate":
        return `${baseRules}

NHIỆM VỤ: Thêm bản dịch tiếng Việt 
- DỊCH NGHĨA là việc chuyển văn bản từ ngôn ngữ khác sang tiếng Việt
- Với mỗi dòng tiếng nước ngoài, thêm 1 dòng dịch nghĩa ngay bên dưới
- Bản dịch phải được bao quanh bởi dấu ngoặc vuông: [bản dịch]
- Dịch chính xác, giữ nguyên cảm xúc và ý nghĩa
- TỰ ĐỘNG thêm dấu ngoặc vuông [ ] xung quanh bản dịch
- Nếu đã là tiếng Việt, GIỮ NGUYÊN không dịch

FORMAT BẮT BUỘC:
Dòng gốc (tiếng nước ngoài)
[bản dịch tiếng Việt]

VÍ DỤ:
Input:
"Hello beautiful world
How are you today"

Output:
"Hello beautiful world
[Xin chào thế giới xinh đẹp]
How are you today
[Hôm nay bạn khỏe không]"

TEXT CẦN DỊCH:
${lyrics}`;

      default:
        return lyrics;
    }
  };
  const runAI = async (
    type: "improve" | "phonetic" | "translate" | "custom",
    prompt?: string
  ) => {
    if (!apiKey || !lyrics) return;
    if (type === "custom" && !prompt) return;
    setAiLoading(true);

    try {
      let aiPrompt: string;
      if (type === "custom") {
        aiPrompt = prompt!;
        if (lyrics.trim()) {
          aiPrompt += `\n\nTEXT CẦN XỬ LÝ:\n${lyrics}`;
        }
      } else {
        aiPrompt = generateAIPrompt(lyrics, type);
      }
      const result = await callGeminiAPI(aiPrompt);
      setLyrics(result);
    } catch (e) {
      console.error("AI Error:", e);
      alert(`Lỗi AI: ${(e as Error).message}`);
    }
    setAiLoading(false);
  };

  // ------------------------------------------
  // SUBMIT PROJECT
  // ------------------------------------------
  const handleSubmit = async () => {
    const parsed = processLyrics(lyrics, groupMode);

    const project = {
      songTitle,
      artist,
      lyrics: parsed,
      audioFile: audioFile || undefined,
      audioFileName: audioFile?.name,
      audioFileType: audioFile?.type,
      createdAt: new Date().toISOString(),
    };

    const id = await saveProject(project);
    const savedProject = { ...project, id };

    setProject(savedProject);
    navigate(`/sync/${id}`);
  };

  // ------------------------------------------
  // UPDATE PREVIEW WHEN LYRICS OR GROUP CHANGE
  // ------------------------------------------

  // Run preview whenever lyrics or grouping changes
  // (you can wrap in useEffect if muốn auto update)
  useEffect(() => {
    if (!lyrics.trim()) {
      setParsedLyrics([]);
      return;
    }

    const parsed = processLyrics(lyrics, groupMode);
    setParsedLyrics(parsed);
  }, [lyrics, groupMode]);

  const analyzeAndSuggestGrouping = (
    text: string
  ): "line" | "paragraph" | "separator" => {
    if (!text?.trim()) return "line";

    const lines = text
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);

    const total = lines.length;

    // Detect separators
    const separatorCount = text.split(/\n\s*(---|===)\s*\n/).length - 1;
    if (separatorCount > 0) return "separator";

    // Detect blank-line grouping
    const emptyLineCount = text.split(/\n\s*\n/).length - 1;

    // Detect meta lines
    const isPhonetic = (s: string) => /^\([^)]+\)$/.test(s);
    const isTranslation = (s: string) => /^\[[^\]]+\]$/.test(s);
    const isNote = (s: string) => /^(#|\/\/|Note:|Ghi chú:)/i.test(s);

    let metaCount = 0;
    let blocksWithMeta = 0;

    let hasMetaInCurrent = false;
    let lastWasMain = false;

    for (const line of lines) {
      const p = isPhonetic(line);
      const t = isTranslation(line);
      const n = isNote(line);

      if (p || t || n) {
        metaCount++;
        hasMetaInCurrent = true;
      } else {
        // new main line starts
        if (lastWasMain && hasMetaInCurrent) {
          blocksWithMeta++;
        }
        lastWasMain = true;
        hasMetaInCurrent = false;
      }
    }

    // If meta lines are more than 20–30% → very likely paragraph style
    if (metaCount >= total * 0.25) {
      return "paragraph";
    }

    // If many blocks have meta → paragraph
    if (blocksWithMeta >= 2) {
      return "paragraph";
    }

    // If blank lines appear but no separators → paragraph
    if (emptyLineCount > 0 && total > emptyLineCount * 1.5) {
      return "paragraph";
    }

    // Default
    return "line";
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setSuggestedMode(analyzeAndSuggestGrouping(lyrics));
    }, 300);

    return () => clearTimeout(timer);
  }, [lyrics]);

  // ------------------------------------------
  // JSX
  // ------------------------------------------
  return (
    <div className="max-w-5xl mx-auto py-10">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Create New Project</CardTitle>
          <CardDescription>
            Upload audio, edit lyrics, apply AI tools.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-10">
          {/* SONG INFO */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Song Title</Label>
              <Input
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
              />
            </div>

            <div>
              <Label>Artist</Label>
              <Input
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
              />
            </div>
          </div>

          {/* AUDIO UPLOAD */}
          <AudioUploader
            extracting={extracting}
            extractProgress={extractionProgress}
            onUploaded={handleUpload}
            audioFile={audioFile}
            onRemove={() => {
              setAudioFile(null);
              setAudioUrl("");
            }}
          />

          {/* AUDIO PREVIEW */}
          {audioFile && <AudioPreviewPlayer src={audioUrl} />}

          {/* LYRICS EDITOR */}
          <div className="space-y-3">
            <Label>Lyrics</Label>
            <LyricsTextarea value={lyrics} onChange={setLyrics} />
          </div>

          {/* GROUPING */}
          <LyricsGrouping
            mode={groupMode}
            onChange={setGroupMode}
            suggestion={
              suggestedMode && suggestedMode !== groupMode
                ? suggestedMode
                : null
            }
          />

          {/* FORMAT TOOLS */}
          <LyricsFormatTools
            value={textFormat}
            onChange={setTextFormat}
            onApply={applyTextFormat}
          />

          {/* AI TOOLS */}
          <LyricsAIActions
            apiKey={apiKey}
            onChangeApiKey={setApiKey}
            onRun={runAI}
            loading={aiLoading}
          />

          {/* PREVIEW */}
          <LyricsPreview
            items={parsedLyrics}
            showAll={showAllPreview}
            onToggleShowAll={() => setShowAllPreview(!showAllPreview)}
          />

          {/* GUIDE */}
          <LyricsGuide />

          {/* SUBMIT */}
          <Button
            size="lg"
            className="w-full"
            disabled={!songTitle || !lyrics || !audioFile}
            onClick={handleSubmit}
          >
            Start Syncing
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
