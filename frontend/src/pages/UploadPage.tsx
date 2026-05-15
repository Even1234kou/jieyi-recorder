import { useState, useRef, useCallback } from "react";
import { createRecording } from "../services/api";

interface UploadPageProps {
  onNavigate: (page: string) => void;
  onUploaded: () => void;
}

export default function UploadPage({ onNavigate, onUploaded }: UploadPageProps) {
  const [gameId, setGameId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [success, setSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!gameId.trim()) {
      setError("请输入游戏ID");
      return;
    }
    if (!file) {
      setError("请选择要上传的文件");
      return;
    }

    const allowedAudio = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".wma", ".flac", ".opus", ".amr", ".silk"];
    const allowedVideo = [".mp4", ".webm", ".avi", ".mov", ".mkv", ".flv"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!allowedAudio.includes(ext) && !allowedVideo.includes(ext)) {
      setError("不支持的文件格式，请上传音频或视频文件");
      return;
    }

    try {
      setUploading(true);
      const formData = new FormData();
      formData.append("game_id", gameId.trim());
      formData.append("recorder", "");
      formData.append("slogan", "");
      formData.append("file", file);

      await createRecording(formData);
      setSuccess(true);
      setTimeout(() => {
        onUploaded();
        onNavigate("home");
      }, 800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const size = bytes / Math.pow(1024, i);
    return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0f0f1a]/80 border-b border-[#2a2a4a]">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <button
            onClick={() => onNavigate("home")}
            className="flex items-center gap-1.5 text-sm text-[#8b8ba3] hover:text-[#eaeaea] transition-colors mb-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回列表
          </button>
          <h1 className="text-xl font-bold">
            <span className="text-[#e94560]">上传</span>录音
          </h1>
        </div>
      </header>

      {/* Form */}
      <main className="max-w-3xl mx-auto px-4 pt-6 pb-8">
        {success ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-green-400 font-medium">上传成功！</p>
            <p className="text-sm text-[#8b8ba3] mt-1">正在返回列表...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Error */}
            {error && (
              <div className="p-3 bg-[#e94560]/10 border border-[#e94560]/30 rounded-xl text-[#e94560] text-sm">
                {error}
              </div>
            )}

            {/* Game ID */}
            <div>
              <label className="block text-sm font-medium text-[#8b8ba3] mb-1.5">
                游戏ID <span className="text-[#e94560]">*</span>
              </label>
              <input
                type="text"
                value={gameId}
                onChange={(e) => setGameId(e.target.value)}
                placeholder="输入游戏ID，如：青青"
                autoFocus
                className="w-full px-4 py-2.5 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl text-sm text-[#eaeaea] placeholder-[#8b8ba3]/50 focus:outline-none focus:border-[#e94560] focus:ring-1 focus:ring-[#e94560]/30 transition-all"
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-[#8b8ba3] mb-1.5">
                录音/视频文件 <span className="text-[#e94560]">*</span>
              </label>
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${
                  dragActive
                    ? "drop-zone-active border-[#e94560] bg-[#e94560]/5"
                    : file
                    ? "border-green-500/40 bg-green-500/5"
                    : "border-[#2a2a4a] hover:border-[#8b8ba3] bg-[#1a1a2e]/50"
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                {file ? (
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-green-500/15 flex items-center justify-center mx-auto mb-3">
                      <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <p className="text-sm text-[#eaeaea] font-medium">{file.name}</p>
                    <p className="text-xs text-[#8b8ba3] mt-1">
                      {formatFileSize(file.size)} - 点击重新选择
                    </p>
                  </div>
                ) : (
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-[#16213e] flex items-center justify-center mx-auto mb-3">
                      <svg className="w-6 h-6 text-[#8b8ba3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                    </div>
                    <p className="text-sm text-[#8b8ba3]">
                      点击或拖拽文件到此处上传
                    </p>
                    <p className="text-xs text-[#8b8ba3]/60 mt-1">
                      支持 MP3, WAV, M4A, MP4, WebM 等格式
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={uploading}
              className="w-full py-3 bg-[#e94560] hover:bg-[#ff6b81] disabled:bg-[#e94560]/50 disabled:cursor-not-allowed text-white font-medium rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  上传中...
                </>
              ) : (
                "确认上传"
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
