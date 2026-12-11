const PROJECT_ORIGINS = new Set([
  "https://www.souviks.co.in",
  "https://souviks.co.in",
]);
const LOCAL_ORIGINS = new Set([
  "http://localhost:4173",
  "http://localhost:5173",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:5173",
]);
const BUCKET = "global-sourcing-media";
const MAX_FILES = 5;
const MAX_FILE_BYTES = 20 * 1024 * 1024;
const MAX_TOTAL_BYTES = 50 * 1024 * 1024;
const DOWNLOAD_TTL_SECONDS = 7 * 24 * 60 * 60;

const MIME_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": ["jpg", "jpeg"],
  "image/png": ["png"],
  "image/webp": ["webp"],
  "image/gif": ["gif"],
  "image/avif": ["avif"],
  "image/heic": ["heic"],
  "image/heif": ["heif"],
  "video/mp4": ["mp4"],
  "video/quicktime": ["mov"],
  "video/webm": ["webm"],
  "video/3gpp": ["3gp"],
  "application/pdf": ["pdf"],
  "text/csv": ["csv"],
  "application/vnd.ms-excel": ["xls", "csv"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
};
const ALLOWED_EXTENSIONS = Object.values(MIME_EXTENSIONS).flat().join("|");

class MediaError extends Error {
  code: string;
  status: number;
  constructor(code: string, status = 400) {
    super(code);
    this.name = "MediaError";
    this.code = code;
    this.status = status;
  }
}

function allowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (PROJECT_ORIGINS.has(origin)) return true;
  return (Deno.env.get("CASHFREE_MODE") || "sandbox").trim().toLowerCase() !== "production" &&
    LOCAL_ORIGINS.has(origin);
}

function corsHeaders(origin: string | null): Headers {
  const headers = new Headers({
    Vary: "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
  });
  if (origin && (PROJECT_ORIGINS.has(origin) || LOCAL_ORIGINS.has(origin))) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  return headers;
}

function jsonResponse(req: Request, payload: Record<string, unknown>, status = 200): Response {
  const headers = corsHeaders(req.headers.get("origin"));
  headers.set("Content-Type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(payload), { status, headers });
}

function getSupabaseServiceKey(): string {
  const keysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (keysRaw) {
    try {
      const keys = JSON.parse(keysRaw) as Record<string, string>;
      if (typeof keys.default === "string" && keys.default.startsWith("sb_secret_")) return keys.default;
      const firstSecret = Object.values(keys).find((value) =>
        typeof value === "string" && value.startsWith("sb_secret_")
      );
      if (firstSecret) return firstSecret;
    } catch {
      // Fall through to direct and legacy secret names.
    }
  }
  const direct = Deno.env.get("SUPABASE_SECRET_KEY")?.trim() || "";
  if (direct) return direct;
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")?.trim() || "";
  if (legacy) return legacy;
  throw new MediaError("media_backend_not_configured", 503);
}

function getSupabaseUrl(): string {
  const value = (Deno.env.get("SUPABASE_URL") || "").trim().replace(/\/+$/, "");
  if (!value || !/^https:\/\//i.test(value)) {
    throw new MediaError("media_backend_not_configured", 503);
  }
  return value;
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function supabaseRest(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<any> {
  const key = getSupabaseServiceKey();
  const headers: Record<string, string> = {
    apikey: key,
    Accept: "application/json",
  };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(getSupabaseUrl() + "/rest/v1/" + path.replace(/^\/+/, ""), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(7000),
    });
  } catch {
    throw new MediaError("media_rate_limit_unavailable", 503);
  }
  const raw = await response.text();
  let result: any = null;
  try {
    result = raw ? JSON.parse(raw) : null;
  } catch {
    result = null;
  }
  if (!response.ok) throw new MediaError("media_rate_limit_unavailable", 503);
  return result;
}

async function storageRequest(
  path: string,
  method: string,
  body?: Record<string, unknown>,
): Promise<any> {
  const key = getSupabaseServiceKey();
  const headers: Record<string, string> = {
    apikey: key,
    Accept: "application/json",
  };
  if (!key.startsWith("sb_secret_")) headers.Authorization = "Bearer " + key;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response: Response;
  try {
    response = await fetch(getSupabaseUrl() + "/storage/v1/" + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new MediaError("media_storage_unavailable", 503);
  }

  const raw = await response.text();
  let parsed: any = null;
  try {
    parsed = raw ? JSON.parse(raw) : null;
  } catch {
    parsed = null;
  }
  if (!response.ok) {
    console.error("[Global sourcing media] Storage request failed", method, response.status);
    throw new MediaError(
      response.status === 404 ? "media_object_not_found" : "media_storage_unavailable",
      response.status === 404 ? 404 : 503,
    );
  }
  return parsed;
}

function clean(value: unknown, max = 180): string {
  return String(value ?? "")
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, max);
}

function validEnquiryId(value: unknown): string {
  const id = clean(value, 24);
  if (!/^SRC-[0-9]{10,16}$/.test(id)) {
    throw new MediaError("invalid_enquiry_reference", 400);
  }
  return id;
}

function safeFileName(value: unknown): string {
  const name = clean(value, 180)
    .replace(/[\\/]/g, "-")
    .replace(/\.\.+/g, ".")
    .replace(/[^\p{L}\p{N} ._()\-]/gu, "_")
    .trim();
  return name || "sourcing-attachment";
}

function extensionFor(name: string): string {
  const match = name.toLowerCase().match(/\.([a-z0-9]{1,10})$/);
  return match?.[1] || "";
}

function validateMedia(mimeValue: unknown, nameValue: unknown, sizeValue: unknown) {
  const mime = clean(mimeValue, 80).toLowerCase();
  const name = safeFileName(nameValue);
  const size = Number(sizeValue);
  const extension = extensionFor(name);
  const allowedExtensions = MIME_EXTENSIONS[mime];

  if (!allowedExtensions || !allowedExtensions.includes(extension)) {
    throw new MediaError("unsupported_media_type", 415);
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_FILE_BYTES) {
    throw new MediaError("media_file_size_invalid", 413);
  }
  return { mime, name, size, extension };
}

function validateObjectPath(enquiryId: string, value: unknown): string {
  const path = clean(value, 220);
  const parts = path.split("/");
  if (
    parts.length !== 2 ||
    parts[0] !== enquiryId ||
    !new RegExp("^[0-9a-f-]{36}\\.(" + ALLOWED_EXTENSIONS + ")$", "i").test(parts[1])
  ) {
    throw new MediaError("invalid_media_path", 400);
  }
  return path;
}

function encodePath(path: string): string {
  return path.split("/").map((part) => encodeURIComponent(part)).join("/");
}

async function enforceRateLimit(req: Request): Promise<void> {
  const serviceKey = getSupabaseServiceKey();
  const ip = (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0] ||
    "unknown"
  ).trim().slice(0, 100);

  async function claim(hash: string, limit: number, seconds: number): Promise<void> {
    const allowed = await supabaseRest("rpc/cashfree_checkout_rate_limit", "POST", {
      p_key_hash: hash,
      p_limit: limit,
      p_window_seconds: seconds,
    });
    if (allowed !== true) throw new MediaError("media_rate_limited", 429);
  }

  // Only keyed SHA-256 hashes are persisted; raw IP addresses are not stored.
  await claim(await sha256Hex("global-sourcing-media|global|" + serviceKey), 18, 60);
  await claim(await sha256Hex("global-sourcing-media|ip|" + ip + "|" + serviceKey), 18, 600);
}

async function createUploadTicket(
  enquiryId: string,
  file: { mime: string; name: string; size: number; extension: string },
) {
  const path = enquiryId + "/" + crypto.randomUUID() + "." + file.extension;
  const result = await storageRequest(
    "object/upload/sign/" + BUCKET + "/" + encodePath(path),
    "POST",
    {},
  );

  let token = clean(result?.token, 2048);
  const returnedUrl = clean(result?.url ?? result?.signedUrl ?? result?.signedURL, 4096);
  if (!token && returnedUrl) {
    try {
      token = new URL(returnedUrl, getSupabaseUrl() + "/storage/v1").searchParams.get("token") || "";
    } catch {
      token = "";
    }
  }
  if (!token) throw new MediaError("media_upload_ticket_unavailable", 503);

  return {
    path,
    token,
    name: file.name,
    mime_type: file.mime,
    size_bytes: file.size,
    expires_in: 2 * 60 * 60,
  };
}

async function createDownloadLinks(enquiryId: string, inputFiles: unknown[]) {
  if (!Array.isArray(inputFiles) || inputFiles.length < 1 || inputFiles.length > MAX_FILES) {
    throw new MediaError("media_file_count_invalid", 400);
  }
  let total = 0;
  const output: Array<{
    name: string;
    mime_type: string;
    size_bytes: number;
    signed_url: string;
    expires_at: string;
  }> = [];

  for (const item of inputFiles) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new MediaError("invalid_media_metadata", 400);
    }
    const record = item as Record<string, unknown>;
    const file = validateMedia(record.mime_type, record.name, record.size_bytes);
    const path = validateObjectPath(enquiryId, record.path);
    total += file.size;
    if (total > MAX_TOTAL_BYTES) throw new MediaError("media_total_size_invalid", 413);

    const signed = await storageRequest(
      "object/sign/" + BUCKET + "/" + encodePath(path),
      "POST",
      {
        expiresIn: DOWNLOAD_TTL_SECONDS,
        download: file.name,
      },
    );
    let signedUrl = clean(signed?.signedURL ?? signed?.signedUrl, 4096);
    if (!signedUrl) throw new MediaError("media_download_link_unavailable", 503);
    if (signedUrl.startsWith("/")) {
      signedUrl = getSupabaseUrl() + "/storage/v1" + signedUrl;
    }
    const parsedUrl = new URL(signedUrl, getSupabaseUrl());
    const projectHost = new URL(getSupabaseUrl()).hostname;
    const directStorageHost = projectHost.replace(".supabase.co", ".storage.supabase.co");
    if (
      parsedUrl.protocol !== "https:" ||
      ![projectHost, directStorageHost].includes(parsedUrl.hostname)
    ) {
      throw new MediaError("media_download_link_invalid", 503);
    }
    output.push({
      name: file.name,
      mime_type: file.mime,
      size_bytes: file.size,
      signed_url: parsedUrl.toString(),
      expires_at: new Date(Date.now() + DOWNLOAD_TTL_SECONDS * 1000).toISOString(),
    });
  }
  return output;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") {
    if (!allowedOrigin(origin)) return new Response("Origin not allowed", { status: 403 });
    return new Response("ok", { status: 200, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return jsonResponse(req, { ok: false, error: "method_not_allowed" }, 405);
  }
  if (!allowedOrigin(origin)) {
    return jsonResponse(req, { ok: false, error: "origin_not_allowed" }, 403);
  }

  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).byteLength > 128 * 1024) {
      throw new MediaError("request_too_large", 413);
    }
    await enforceRateLimit(req);

    let body: any;
    try {
      body = JSON.parse(raw);
    } catch {
      throw new MediaError("invalid_json", 400);
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new MediaError("invalid_request", 400);
    }
    const action = clean(body.action, 40);
    const enquiryId = validEnquiryId(body.enquiry_id);

    if (action === "create_upload") {
      const file = validateMedia(body.mime_type, body.file_name, body.file_size);
      const ticket = await createUploadTicket(enquiryId, file);
      return jsonResponse(req, { ok: true, ...ticket });
    }

    if (action === "create_download_links") {
      const files = await createDownloadLinks(enquiryId, body.files);
      return jsonResponse(req, {
        ok: true,
        files,
        expires_in: DOWNLOAD_TTL_SECONDS,
      });
    }

    if (action === "delete_uploads") {
      if (!Array.isArray(body.paths) || body.paths.length > MAX_FILES) {
        throw new MediaError("invalid_media_paths", 400);
      }
      const paths = body.paths.map((path: unknown) => validateObjectPath(enquiryId, path));
      if (paths.length) {
        await storageRequest("object/" + BUCKET, "DELETE", { prefixes: paths });
      }
      return jsonResponse(req, { ok: true, deleted: paths.length });
    }

    throw new MediaError("unsupported_action", 400);
  } catch (error) {
    const status = error instanceof MediaError ? error.status : 500;
    const code = error instanceof MediaError ? error.code : "media_request_failed";
    if (!(error instanceof MediaError)) {
      console.error("[Global sourcing media] Request failed", error instanceof Error ? error.name : "Error");
    }
    return jsonResponse(req, { ok: false, error: code }, status);
  }
});
