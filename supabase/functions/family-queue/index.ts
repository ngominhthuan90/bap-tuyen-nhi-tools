import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL");
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const memberCode = Deno.env.get("FAMILY_MEMBER_CODE");
const managerCode = Deno.env.get("FAMILY_MANAGER_CODE");
const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
);

const headers = {
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
  "Vary": "Origin",
};

function jsonResponse(body: Record<string, unknown>, status: number, origin: string | null) {
  const corsHeaders: Record<string, string> = { ...headers };
  if (origin && allowedOrigins.has(origin)) corsHeaders["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function equalsSecret(value: unknown, secret: string | undefined) {
  if (typeof value !== "string" || !secret) return false;
  const left = new TextEncoder().encode(value);
  const right = new TextEncoder().encode(secret);
  let difference = left.length ^ right.length;
  const length = Math.max(left.length, right.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (left[index] ?? 0) ^ (right[index] ?? 0);
  }
  return difference === 0;
}

function isValidCode(secret: string | undefined) {
  return Boolean(secret && secret.length >= 16);
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin");
  if (origin && !allowedOrigins.has(origin)) {
    return jsonResponse({ message: "Nguồn truy cập không được phép." }, 403, null);
  }
  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: origin && allowedOrigins.has(origin)
        ? { ...headers, "Access-Control-Allow-Origin": origin }
        : headers,
    });
  }
  if (request.method !== "POST") return jsonResponse({ message: "Phương thức không được hỗ trợ." }, 405, origin);
  if (!supabaseUrl || !serviceRoleKey || !allowedOrigins.size || !isValidCode(memberCode) || !isValidCode(managerCode)) {
    return jsonResponse({ message: "Dịch vụ chưa được quản trị viên cấu hình đầy đủ." }, 503, origin);
  }
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 8192) return jsonResponse({ message: "Yêu cầu vượt quá giới hạn cho phép." }, 413, origin);

  let body: Record<string, unknown>;
  try {
    const rawBody = await request.text();
    if (new TextEncoder().encode(rawBody).byteLength > 8192) {
      return jsonResponse({ message: "Yêu cầu vượt quá giới hạn cho phép." }, 413, origin);
    }
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return jsonResponse({ message: "Dữ liệu gửi lên không hợp lệ." }, 400, origin);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse({ message: "Dữ liệu gửi lên không hợp lệ." }, 400, origin);
  }

  const action = body.action;
  const client = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    if (action === "join" || action === "list") {
      const authorized = action === "join"
        ? equalsSecret(body.code, memberCode)
        : equalsSecret(body.code, memberCode) || equalsSecret(body.owner_code, managerCode);
      if (!authorized) {
        return jsonResponse({ message: "Mã thành viên không chính xác." }, 403, origin);
      }
      if (action === "join") {
        if (typeof body.display_name !== "string") {
          return jsonResponse({ message: "Vui lòng nhập tên hiển thị." }, 400, origin);
        }
        const { data, error } = await client.rpc("family_queue_join", { p_display_name: body.display_name });
        if (error) return jsonResponse({ message: "Không thể thêm lượt vào hàng đợi." }, 400, origin);
        return jsonResponse({ entry: data }, 200, origin);
      }
      const { data, error } = await client
        .from("family_queue_entries")
        .select("id, display_name, status, created_at")
        .in("status", ["waiting", "serving"])
        .order("created_at", { ascending: true })
        .order("id", { ascending: true });
      if (error) return jsonResponse({ message: "Không thể tải hàng đợi." }, 500, origin);
      return jsonResponse({ entries: data }, 200, origin);
    }

    if (action === "call_next" || action === "complete") {
      if (!equalsSecret(body.owner_code, managerCode)) {
        return jsonResponse({ message: "Mã quản lý không chính xác." }, 403, origin);
      }
      if (action === "call_next") {
        const { data, error } = await client.rpc("family_queue_call_next");
        if (error) {
          const knownMessages = ["Hãy hoàn thành lượt đang phục vụ trước", "Hàng đợi đang trống"];
          return jsonResponse({
            message: knownMessages.includes(error.message) ? error.message : "Không thể gọi lượt tiếp theo.",
          }, 409, origin);
        }
        return jsonResponse({ entry: data }, 200, origin);
      }
      if (typeof body.entry_id !== "string" || !/^[0-9a-f-]{36}$/i.test(body.entry_id)) {
        return jsonResponse({ message: "Mã lượt không hợp lệ." }, 400, origin);
      }
      const { data, error } = await client.rpc("family_queue_complete", { p_entry_id: body.entry_id });
      if (error) return jsonResponse({ message: "Không thể hoàn thành lượt này." }, 409, origin);
      return jsonResponse({ entry: data }, 200, origin);
    }
    return jsonResponse({ message: "Thao tác không được hỗ trợ." }, 400, origin);
  } catch {
    return jsonResponse({ message: "Không thể hoàn tất yêu cầu. Vui lòng thử lại." }, 500, origin);
  }
});
