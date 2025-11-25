import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg";

export interface ExtractionProgress {
    progress: number;
    stage: "loading" | "processing" | "complete" | "error";
    message: string;
}

class AudioExtractor {
    private ffmpeg = createFFmpeg({
        log: false,
        corePath: "https://unpkg.com/@ffmpeg/core@0.10.0/dist/ffmpeg-core.js",
    });

    private isLoaded = false;

    async loadFFmpeg(onProgress?: (p: ExtractionProgress) => void) {
        if (this.isLoaded) return;

        onProgress?.({
            progress: 10,
            stage: "loading",
            message: "Đang tải FFmpeg..."
        });

        try {
            await this.ffmpeg.load();

            this.isLoaded = true;

            onProgress?.({
                progress: 50,
                stage: "loading",
                message: "FFmpeg đã sẵn sàng!"
            });
        } catch (err) {
            console.error("FFmpeg load error:", err);
            throw new Error("Không thể tải FFmpeg.");
        }
    }

    async extractAudio(videoFile: File, onProgress?: (p: ExtractionProgress) => void): Promise<File> {
        await this.loadFFmpeg(onProgress);

        onProgress?.({
            progress: 60,
            stage: "processing",
            message: "Đang xử lý video..."
        });

        const input = videoFile.name;
        const output = "output.mp3";

        this.ffmpeg.FS("writeFile", input, await fetchFile(videoFile));

        onProgress?.({
            progress: 75,
            stage: "processing",
            message: "Đang trích xuất âm thanh..."
        });

        await this.ffmpeg.run(
            "-i", input,
            "-vn",
            "-acodec", "mp3",
            "-ab", "192k",
            "-ar", "44100",
            "-ac", "2",
            output
        );

        onProgress?.({
            progress: 90,
            stage: "processing",
            message: "Đang hoàn tất..."
        });

        const data = this.ffmpeg.FS("readFile", output);

        this.ffmpeg.FS("unlink", input);
        this.ffmpeg.FS("unlink", output);
        let safeBuffer: ArrayBuffer;
        if (data instanceof Uint8Array) {
            safeBuffer = data.slice().buffer;
        } else if (data && (data as any).buffer instanceof ArrayBuffer) {
            safeBuffer = (data as any).buffer;
        } else {
            safeBuffer = new Uint8Array(Array.from(data as any)).buffer;
        }
        const blob = new Blob([safeBuffer], { type: "audio/mp3" });

        const file = new File([blob], videoFile.name.replace(/\.[^/.]+$/, ".mp3"), { type: "audio/mp3" });

        onProgress?.({
            progress: 100,
            stage: "complete",
            message: "Trích xuất âm thanh thành công!"
        });

        return file;
    }
}

export const audioExtractor = new AudioExtractor();



// Fallback method using Web Audio API (current implementation)
export async function extractAudioFallback(
    videoFile: File,
    onProgress?: (progress: ExtractionProgress) => void
): Promise<File> {
    return new Promise((resolve, reject) => {
        const videoElement = document.createElement('video')
        const url = URL.createObjectURL(videoFile)
        videoElement.src = url
        videoElement.crossOrigin = 'anonymous'
        videoElement.muted = true

        onProgress?.({
            progress: 20,
            stage: 'loading',
            message: 'Đang tải video...'
        })

        videoElement.addEventListener('loadedmetadata', async () => {
            try {
                onProgress?.({
                    progress: 40,
                    stage: 'processing',
                    message: 'Đang khởi tạo bộ xử lý âm thanh...'
                })

                const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
                const source = audioContext.createMediaElementSource(videoElement)
                const destination = audioContext.createMediaStreamDestination()
                source.connect(destination)

                const mediaRecorder = new MediaRecorder(destination.stream, {
                    mimeType: 'audio/webm;codecs=opus'
                })

                const audioChunks: Blob[] = []
                let startTime = Date.now()
                const duration = videoElement.duration * 1000 // Convert to ms

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data.size > 0) {
                        audioChunks.push(event.data)

                        // Update progress based on elapsed time
                        const elapsed = Date.now() - startTime
                        const progress = Math.min(40 + (elapsed / duration) * 50, 90)

                        onProgress?.({
                            progress,
                            stage: 'processing',
                            message: 'Đang trích xuất âm thanh...'
                        })
                    }
                }

                mediaRecorder.onstop = () => {
                    const audioBlob = new Blob(audioChunks, { type: 'audio/webm' })
                    const audioFile = new File([audioBlob], `${videoFile.name.replace(/\.[^/.]+$/, '')}.webm`, {
                        type: 'audio/webm'
                    })

                    onProgress?.({
                        progress: 100,
                        stage: 'complete',
                        message: 'Trích xuất âm thanh thành công!'
                    })

                    // Clean up
                    URL.revokeObjectURL(url)
                    videoElement.remove()
                    audioContext.close()

                    resolve(audioFile)
                }

                mediaRecorder.onerror = (event) => {
                    console.error('MediaRecorder error:', event)
                    URL.revokeObjectURL(url)
                    videoElement.remove()
                    audioContext.close()
                    reject(new Error('Lỗi khi trích xuất âm thanh từ video'))
                }

                // Start recording and play video at 2x speed for faster extraction
                mediaRecorder.start(1000) // Collect data every second
                videoElement.playbackRate = 2.0 // 2x speed
                videoElement.currentTime = 0
                startTime = Date.now()
                await videoElement.play()

                videoElement.addEventListener('ended', () => {
                    mediaRecorder.stop()
                })

            } catch (audioError) {
                console.error('Web Audio API error:', audioError)
                URL.revokeObjectURL(url)
                videoElement.remove()
                reject(new Error('Trình duyệt không hỗ trợ trích xuất âm thanh từ video'))
            }
        })

        videoElement.addEventListener('error', (error) => {
            console.error('Video loading error:', error)
            URL.revokeObjectURL(url)
            videoElement.remove()
            reject(new Error('Không thể tải file video'))
        })
    })
}
