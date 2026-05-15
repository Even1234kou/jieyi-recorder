import { useState, useEffect, useRef, useCallback } from "react";
import type { Recording } from "../types";
import { fetchRecordings, deleteRecording } from "../services/api";
import { formatDate } from "../utils/format";

interface HomePageProps {
  onNavigate: (page: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const searchTimer = useRef<ReturnType<typeof setTimeout>>();

  const loadRecordings = useCallback(async (keyword = "") => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchRecordings(keyword);
      setRecordings(data);
    } catch {
      setError("加载失败，请检查后端服务是否启动");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecordings();
  }, [loadRecordings]);

  const handleSearch = (value: string) => {
    setSearch(value);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => {
      loadRecordings(value);
    }, 300);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("确定要删除这条录音吗？")) return;
    try {
      setDeletingId(id);
      await deleteRecording(id);
      setRecordings((prev) => prev.filter((r) => r.id !== id));
    } catch {
      alert("删除失败");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#0f0f1a]/80 border-b border-[#2a2a4a]">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                <span className="text-[#e94560]">结义</span>口号录音
              </h1>
              <p className="text-xs text-[#8b8ba3] mt-0.5">
                共 {recordings.length} 条录音
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8b8ba3]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="输入游戏ID搜索录音..."
              className="w-full pl-10 pr-10 py-2.5 bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl text-sm text-[#eaeaea] placeholder-[#8b8ba3] focus:outline-none focus:border-[#e94560] focus:ring-1 focus:ring-[#e94560]/30 transition-all"
            />
            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  loadRecordings();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8b8ba3] hover:text-[#eaeaea] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 pt-4">
        {error && (
          <div className="mb-4 p-4 bg-[#e94560]/10 border border-[#e94560]/30 rounded-xl text-[#e94560] text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-[#2a2a4a] border-t-[#e94560] rounded-full animate-spin"></div>
            <p className="mt-3 text-sm text-[#8b8ba3]">加载中...</p>
          </div>
        ) : recordings.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 rounded-full bg-[#1a1a2e] border border-[#2a2a4a] flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-[#8b8ba3]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            </div>
            <p className="text-[#8b8ba3] text-sm mb-1">
              {search ? "未找到匹配的录音" : "还没有录音"}
            </p>
            <p className="text-[#8b8ba3]/60 text-xs">
              {search ? "试试其他关键词" : "点击右下角按钮上传第一条录音"}
            </p>
            {!search && (
              <button
                onClick={() => onNavigate("upload")}
                className="mt-4 px-5 py-2 bg-[#e94560] hover:bg-[#ff6b81] text-white text-sm rounded-lg transition-colors"
              >
                去上传
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {recordings.map((recording, index) => (
              <RecordingCard
                key={recording.id}
                recording={recording}
                index={index}
                isDeleting={deletingId === recording.id}
                onDelete={handleDelete}
                searchKeyword={search}
              />
            ))}
          </div>
        )}
      </main>

      {/* FAB Upload Button */}
      <button
        onClick={() => onNavigate("upload")}
        className="fab-pulse fixed bottom-6 right-6 w-14 h-14 bg-[#e94560] hover:bg-[#ff6b81] text-white rounded-full shadow-lg shadow-[#e94560]/30 flex items-center justify-center transition-all hover:scale-110 active:scale-95 z-50"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
}

/* 录音卡片 - 简化版：只显示游戏ID + 播放器 */
interface RecordingCardProps {
  recording: Recording;
  index: number;
  isDeleting: boolean;
  onDelete: (id: string) => void;
  searchKeyword: string;
}

function RecordingCard({
  recording,
  index,
  isDeleting,
  onDelete,
  searchKeyword,
}: RecordingCardProps) {
  const highlightText = (text: string) => {
    if (!searchKeyword.trim()) return text;
    const regex = new RegExp(`(${searchKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-[#e94560]/30 text-[#ff6b81] rounded px-0.5">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <div
      className="card-enter bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-4 hover:border-[#e94560]/40 transition-all duration-300"
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Header: 游戏ID + 删除 */}
      <div className="flex items-center justify-between mb-3">
        <span className="px-3 py-1 bg-[#e94560]/15 text-[#e94560] text-sm font-medium rounded-lg">
          {highlightText(recording.gameId)}
        </span>
        <button
          onClick={() => onDelete(recording.id)}
          disabled={isDeleting}
          className="p-1.5 text-[#8b8ba3] hover:text-[#e94560] hover:bg-[#e94560]/10 rounded-lg transition-all disabled:opacity-50"
          title="删除"
        >
          {isDeleting ? (
            <div className="w-4 h-4 border border-[#8b8ba3] border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          )}
        </button>
      </div>

      {/* Player */}
      <div className="bg-[#0f0f1a]/50 rounded-xl p-2">
        {recording.fileType === "audio" ? (
          <audio
            controls
            preload="metadata"
            className="w-full h-10"
            src={`/${recording.filePath}`}
          />
        ) : (
          <video
            controls
            preload="metadata"
            className="w-full rounded-lg max-h-64"
            src={`/${recording.filePath}`}
          />
        )}
      </div>

      {/* Footer: 日期 */}
      <div className="mt-2 px-1">
        <span className="text-xs text-[#8b8ba3]/60">
          {formatDate(recording.createdAt)}
        </span>
      </div>
    </div>
  );
}
