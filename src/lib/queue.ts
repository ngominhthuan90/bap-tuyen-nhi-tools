const endpoint = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, "");
const publicKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export type QueueEntry = {
  id: string;
  display_name: string;
  status: "waiting" | "serving" | "done";
  created_at: string;
};

export type QueueResponse = {
  entries?: QueueEntry[];
  entry?: QueueEntry;
  message?: string;
};

export function isQueueConfigured() {
  return Boolean(endpoint && publicKey);
}

export async function queueRequest<T extends QueueResponse>(
  action: string,
  payload: Record<string, string>,
): Promise<T> {
  if (!isQueueConfigured()) {
    throw new Error("Hàng đợi trực tuyến chưa được kết nối. Quản trị viên cần cấu hình Supabase.");
  }
  const response = await fetch(`${endpoint}/functions/v1/family-queue`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: publicKey!,
      Authorization: `Bearer ${publicKey!}`,
    },
    body: JSON.stringify({ action, ...payload }),
  });
  const result = await response.json() as T;
  if (!response.ok) throw new Error(result.message || "Không thể kết nối hàng đợi. Vui lòng thử lại.");
  return result;
}
