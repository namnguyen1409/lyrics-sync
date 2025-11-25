import type { LyricLine, LyricWord } from '@/types/types';
import { v4 as uuidv4 } from 'uuid';


const splitIntoWords = (text: string): LyricWord[] => {
  // Simple splitting by space, preserving punctuation attached to words could be complex.
  // This is a basic implementation.
  return text.trim().split(/\s+/).map((word) => ({
    id: uuidv4(),
    text: word,
    timestamp: null,
    isActive: false,
  }));
};

export const parseLyrics = (rawText: string): LyricLine[] => {
  const lines = rawText.split(/\r?\n/);
  const result: LyricLine[] = [];
  
  let currentGroup: {
    main?: string;
    phonetic?: string;
    translation?: string;
    notes?: string;
  } = {};

  const flushGroup = () => {
    if (currentGroup.main) {
      result.push({
        id: uuidv4(),
        text: currentGroup.main,
        timestamp: null,
        endTime: null,
        phonetic: currentGroup.phonetic,
        translation: currentGroup.translation,
        notes: currentGroup.notes,
        words: splitIntoWords(currentGroup.main),
        isActive: false
      });
    }
    currentGroup = {};
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      // Empty line usually means end of a block
      flushGroup();
      continue;
    }

    if (trimmed.startsWith('---') || trimmed.startsWith('===')) {
      flushGroup();
      continue;
    }

    // Heuristic detection
    const isPhonetic = /^\(.*\)$|^（.*）$/.test(trimmed);
    const isTranslation = /^\[.*\]$|^【.*】$/.test(trimmed);
    const isNote = trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.toLowerCase().startsWith('note:') || trimmed.toLowerCase().startsWith('ghi chú:');

    if (isNote) {
      const content = trimmed.replace(/^#|\/\/|note:|ghi chú:/i, '').trim();
      currentGroup.notes = currentGroup.notes ? `${currentGroup.notes}\n${content}` : content;
    } else if (isPhonetic) {
      const content = trimmed.replace(/^\(|^（|\)$|）$/g, '').trim();
      currentGroup.phonetic = content;
    } else if (isTranslation) {
      const content = trimmed.replace(/^\[|^【|\]$|】$/g, '').trim();
      currentGroup.translation = content;
    } else {
      // Assume main text if it's not one of the special types
      // If we already have main text, flush the previous group and start a new one (assuming single line grouping mode for simplicity if no newlines used)
      if (currentGroup.main) {
        flushGroup();
      }
      currentGroup.main = trimmed;
    }
  }

  // Final flush
  flushGroup();

  return result;
};