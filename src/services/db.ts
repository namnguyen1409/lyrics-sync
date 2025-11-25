import type { ProjectData } from '@/types/types';
import Dexie, { type Table } from 'dexie';

class LyricalSyncDB extends Dexie {
  projects!: Table<ProjectData, string>;

  constructor() {
    super('LyricalSyncDB');
    this.version(1).stores({
      projects: '++id, songTitle, artist, createdAt, updatedAt'
    });
  }
}

export const db = new LyricalSyncDB();

export const saveProject = async (project: ProjectData): Promise<string> => {
  const now = new Date().toISOString();
  const dataToSave = {
    ...project,
    updatedAt: now,
    createdAt: project.createdAt || now,
  };
  
  if (project.id) {
    await db.projects.put(dataToSave);
    return project.id;
  } else {
    // Let Dexie generate the ID if not provided, but we prefer strings usually.
    // However, if we pass without ID, Dexie ++id generates a number.
    // For simplicity with URL params, we cast key to string.
    const id = await db.projects.add(dataToSave);
    return id.toString();
  }
};

export const getProject = async (id: string): Promise<ProjectData | undefined> => {
  // Dexie auto-increment keys are numbers, but URL params are strings.
  // We try parsing to number if the schema uses ++id
  const numericId = parseInt(id, 10);
  if (!isNaN(numericId)) {
    return await db.projects.get(numericId as any);
  }
  return await db.projects.get(id);
};

export const getAllProjects = async (): Promise<ProjectData[]> => {
  return await db.projects.orderBy('updatedAt').reverse().toArray();
};

export const deleteProject = async (id: string): Promise<void> => {
  const numericId = parseInt(id, 10);
  if (!isNaN(numericId)) {
    await db.projects.delete(numericId as any);
  } else {
    await db.projects.delete(id);
  }
};