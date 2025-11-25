import type { ProjectData } from "@/types/types"

export interface SyncProgress {
    totalLines: number
    syncedLines: number
    totalWords: number
    syncedWords: number
    percentage: number
    isComplete: boolean
}

export function useSyncProgress(project: ProjectData): SyncProgress {

    const totalLines = project.lyrics.length

    const syncedLines = project.lyrics.filter(
        line => line.timestamp !== null
    ).length

    const totalWords = project.lyrics.reduce(
        (acc, line) => acc + (line.words?.length ?? 0),
        0
    )

    const syncedWords = project.lyrics.reduce((acc, line) => {
        const count = line.words?.filter(w => w.timestamp !== null).length ?? 0
        return acc + count
    }, 0)

    const totalUnits = totalLines + totalWords
    const doneUnits = syncedLines + syncedWords

    const percentage = totalUnits === 0
        ? 0
        : Math.round((doneUnits / totalUnits) * 100)

    const isComplete = totalUnits > 0 && doneUnits === totalUnits

    return {
        totalLines,
        syncedLines,
        totalWords,
        syncedWords,
        percentage,
        isComplete,
    }
}
