export interface LyricWord {
  id: string;
  text: string;
  timestamp: number | null;
  endTime?: number | null;
  isActive?: boolean;
}

export interface LyricLine {
  id: string;
  text: string;
  timestamp: number | null;
  endTime: number | null;
  isActive?: boolean;

  words?: LyricWord[];

  phonetic?: string;
  translation?: string;
  notes?: string;

  additionalLines?: {
    type: 'phonetic' | 'translation' | 'note' | 'custom';
    text: string;
    label?: string;
  }[];
}

export interface ProjectData {
  id?: string; // Dexie auto-incrementing ID usually, but we define as string/number
  songTitle: string;
  artist: string;
  lyrics: LyricLine[];

  audioFile?: File; // Not stored directly in JSON exports, but in IndexedDB
  audioDataUrl?: string | null; // For export or small usage
  audioFileName?: string;
  audioFileType?: string;

  isEditing?: boolean;
  createdAt?: string;
  updatedAt?: string;

  tempAudioId?: string;
}

export interface KaraokeSettings {
  displayConfig: {
    showPhonetic: boolean;
    showTranslation: boolean;
    showNotes: boolean;
    showAdditionalLines: boolean;
  };
  emphasisEffect: {
    mode: 'character' | 'word' | 'line';
    style: {
      color?: string;
      backgroundColor?: string;
      glow?: boolean;
      animation?: 'pulse' | 'fade' | 'bounce';
    };
  };
  timingConfig?: {
    previewMode: boolean;
    smoothTransition: boolean;
    transitionDuration: number;
  };
  wordSyncEnabled?: boolean;
}