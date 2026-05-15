import type { Recording, Stats } from "../types";

const API_BASE = "/api";

export async function fetchRecordings(search = ""): Promise<Recording[]> {
  const params = search ? `?search=${encodeURIComponent(search)}` : "";
  const res = await fetch(`${API_BASE}/recordings${params}`);
  if (!res.ok) throw new Error("获取录音列表失败");
  return res.json();
}

export async function fetchRecording(id: string): Promise<Recording> {
  const res = await fetch(`${API_BASE}/recordings/${id}`);
  if (!res.ok) throw new Error("获取录音失败");
  return res.json();
}

export async function createRecording(
  formData: FormData
): Promise<Recording> {
  const res = await fetch(`${API_BASE}/recordings`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || "上传失败");
  }
  return res.json();
}

export async function deleteRecording(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/recordings/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("删除失败");
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${API_BASE}/stats`);
  if (!res.ok) throw new Error("获取统计失败");
  return res.json();
}
