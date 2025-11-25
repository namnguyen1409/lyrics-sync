import type { ProjectData } from '@/types/types';
import saveAs from 'file-saver';


const formatTimestamp = (time: number | null): string => {
  if (time === null) return '00:00.00';
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  const milliseconds = Math.floor((time % 1) * 100);
  
  const m = minutes.toString().padStart(2, '0');
  const s = seconds.toString().padStart(2, '0');
  const ms = milliseconds.toString().padStart(2, '0');
  
  return `${m}:${s}.${ms}`;
};

export const exportToLRC = (project: ProjectData) => {
  let content = `[ti:${project.songTitle}]\n[ar:${project.artist}]\n`;
  
  project.lyrics.forEach(line => {
    if (line.timestamp !== null) {
      const timeTag = `[${formatTimestamp(line.timestamp)}]`;
      content += `${timeTag}${line.text}\n`;
    }
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, `${project.songTitle} - ${project.artist}.lrc`);
};

export const exportToEnhancedLRC = (project: ProjectData) => {
  let content = `[ti:${project.songTitle}]\n[ar:${project.artist}]\n`;

  project.lyrics.forEach(line => {
    if (line.timestamp !== null) {
      const lineTime = `[${formatTimestamp(line.timestamp)}]`;
      let lineContent = line.text;
      
      // If words are synced, we construct the karaoke format: [mm:ss.xx]<mm:ss.xx>Word
      // Standard Enhanced LRC typically looks like: [mm:ss.xx] <mm:ss.xx>Word <mm:ss.xx>Word
      // Or sometimes: [mm:ss.xx]<00:00.50>Word<00:00.30>Word (duration based)
      // We will use the timestamp tag per word style: [mm:ss.xx] <mm:ss.xx>Word
      
      if (line.words && line.words.length > 0 && line.words[0].timestamp !== null) {
         lineContent = line.words.map(w => {
           if (w.timestamp !== null) {
             return `<${formatTimestamp(w.timestamp)}>${w.text}`;
           }
           return w.text;
         }).join(' ');
      }

      content += `${lineTime}${lineContent}\n`;
    }
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  saveAs(blob, `${project.songTitle} - ${project.artist}.enhanced.lrc`);
};

export const exportProjectJSON = (project: ProjectData) => {
  // Create a copy without the large file blob to avoid memory issues on stringify if audio is huge
  const { audioFile, ...rest } = project;
  const json = JSON.stringify(rest, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  saveAs(blob, `${project.songTitle}.json`);
};