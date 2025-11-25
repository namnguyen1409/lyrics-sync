import React, { useState } from "react"
import type { ProjectData } from "@/types/types"
import { useStore } from "@/hooks/useStore"
import { saveProject } from "@/services/db"
import { parseLyrics } from "@/services/lyricsParser"
import { useNavigate } from "react-router-dom"

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

const NewProjectPage: React.FC = () => {
  const setProject = useStore((state) => state.setProject)

  const [songTitle, setSongTitle] = useState("")
  const [artist, setArtist] = useState("")
  const [rawLyrics, setRawLyrics] = useState("")
  const [audioFile, setAudioFile] = useState<File | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const navigate = useNavigate()

  const handleCreate = async () => {
    if (!songTitle || !rawLyrics) {
      alert("Please fill in Song Title and Lyrics")
      return
    }

    setIsProcessing(true)

    try {
      const parsedLyrics = parseLyrics(rawLyrics)

      const newProject: ProjectData = {
        songTitle,
        artist,
        lyrics: parsedLyrics,
        audioFile: audioFile || undefined,
        audioFileName: audioFile?.name,
        audioFileType: audioFile?.type,
        createdAt: new Date().toISOString(),
      }

      const id = await saveProject(newProject)
      const savedProject = { ...newProject, id }

      setProject(savedProject)
      navigate(`sync/${id}`)
    } catch (e) {
      console.error(e)
      alert("Error creating project")
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-primary">
        Create New Project
      </h1>

      <Card className="border border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl">Project Information</CardTitle>
          <CardDescription className="text-muted-foreground">
            Fill in the details below to start syncing your lyrics.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">

          {/* Song Title & Artist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label className="text-sm">Song Title</Label>
              <Input
                value={songTitle}
                onChange={(e) => setSongTitle(e.target.value)}
                placeholder="e.g. Bohemian Rhapsody"
              />
            </div>

            <div>
              <Label className="text-sm">Artist</Label>
              <Input
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="e.g. Queen"
              />
            </div>
          </div>

          {/* Audio Upload */}
          <div>
            <Label className="text-sm">Audio File</Label>

            <label className="mt-2 flex flex-col items-center justify-center w-full h-32 border border-border border-dashed rounded-md cursor-pointer hover:bg-accent transition-colors">
              <div className="flex flex-col items-center justify-center text-muted-foreground">
                <svg
                  className="w-8 h-8 mb-2"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 20 16"
                >
                  <path
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                  />
                </svg>
                <p className="text-sm">Click to upload or drag and drop</p>
                <p className="text-xs text-muted-foreground">MP3, WAV, OGG (Max 50MB)</p>

                {audioFile && (
                  <p className="mt-2 text-primary font-semibold text-sm">
                    {audioFile.name}
                  </p>
                )}
              </div>

              <input
                type="file"
                className="hidden"
                accept="audio/*"
                onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          {/* Lyrics */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label className="text-sm">Lyrics</Label>

              <button
                type="button"
                className="text-xs text-primary hover:underline"
                onClick={() => {
                  setRawLyrics(`Hello World
(hə-ˈlō ˈwərld)
[Xin chào thế giới]

Next line...`)
                }}
              >
                Insert Example
              </button>
            </div>

            <Textarea
              value={rawLyrics}
              onChange={(e) => setRawLyrics(e.target.value)}
              placeholder="Paste lyrics here..."
              className="h-64 font-mono text-sm"
            />

            <p className="text-xs text-muted-foreground mt-2">
              Format: <code>()</code> for phonetics, <code>[]</code> for translations, <code>#</code> for notes.
            </p>
          </div>

          {/* Create Button */}
          <Button
            onClick={handleCreate}
            disabled={isProcessing}
            className="w-full"
          >
            {isProcessing ? "Creating..." : "Start Syncing Project"}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default NewProjectPage
