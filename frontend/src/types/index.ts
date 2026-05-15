export interface Recording {
  id: string;
  gameId: string;
  recorder: string;
  slogan: string;
  filePath: string;
  fileName: string;
  fileType: "audio" | "video";
  fileSize: number;
  createdAt: string;
}

export interface Stats {
  total: number;
  audioCount: number;
  videoCount: number;
}
