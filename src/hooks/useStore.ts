import type { LyricLine, ProjectData } from '@/types/types';
import { create } from 'zustand';


interface StoreState {
  project: ProjectData | null;
  syncMode: 'line' | 'word';
  currentLineIndex: number;
  currentWordIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  
  // Actions
  setProject: (project: ProjectData) => void;
  updateLyricLine: (index: number, line: LyricLine) => void;
  setSyncMode: (mode: 'line' | 'word') => void;
  setLineIndex: (index: number) => void;
  setWordIndex: (index: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setPlaybackRate: (rate: number) => void;
  
  // Helpers
  nextLine: () => void;
  prevLine: () => void;
  nextWord: () => void;
  prevWord: () => void;
}

export const useStore = create<StoreState>((set, get) => ({
  project: null,
  syncMode: 'line',
  currentLineIndex: 0,
  currentWordIndex: -1,
  isPlaying: false,
  currentTime: 0,
  duration: 0,
  playbackRate: 1,

  setProject: (project) => set({ project }),
  
  updateLyricLine: (index, updatedLine) => set((state) => {
    if (!state.project) return {};
    const newLyrics = [...state.project.lyrics];
    newLyrics[index] = updatedLine;
    return { project: { ...state.project, lyrics: newLyrics, updatedAt: new Date().toISOString() } };
  }),

  setSyncMode: (mode) => set({ syncMode: mode }),
  setLineIndex: (index) => set({ currentLineIndex: index }),
  setWordIndex: (index) => set({ currentWordIndex: index }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setPlaybackRate: (rate) => set({ playbackRate: rate }),

  nextLine: () => set((state) => {
    if (!state.project) return {};
    const nextIndex = Math.min(state.currentLineIndex + 1, state.project.lyrics.length - 1);
    return { currentLineIndex: nextIndex, currentWordIndex: -1 };
  }),

  prevLine: () => set((state) => {
    const prevIndex = Math.max(state.currentLineIndex - 1, 0);
    return { currentLineIndex: prevIndex, currentWordIndex: -1 };
  }),

  nextWord: () => set((state) => {
    if (!state.project) return {};
    const currentLine = state.project.lyrics[state.currentLineIndex];
    if (!currentLine.words) return {};

    if (state.currentWordIndex < currentLine.words.length - 1) {
      return { currentWordIndex: state.currentWordIndex + 1 };
    } else {
      // Move to next line first word
      const nextLineIdx = Math.min(state.currentLineIndex + 1, state.project.lyrics.length - 1);
      return { currentLineIndex: nextLineIdx, currentWordIndex: 0 };
    }
  }),

  prevWord: () => set((state) => {
    if (state.currentWordIndex > 0) {
      return { currentWordIndex: state.currentWordIndex - 1 };
    } else {
      // Go to previous line last word
      const prevLineIdx = Math.max(state.currentLineIndex - 1, 0);
      const prevLine = state.project?.lyrics[prevLineIdx];
      const lastWordIdx = prevLine?.words ? prevLine.words.length - 1 : -1;
      return { currentLineIndex: prevLineIdx, currentWordIndex: lastWordIdx };
    }
  })

}));