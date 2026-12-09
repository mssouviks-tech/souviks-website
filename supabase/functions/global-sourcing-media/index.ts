import {
  CheckoutError,
  allowedOrigin,
  corsHeaders,
  getSupabaseServiceKey,
  getSupabaseUrl,
  jsonResponse,
  sha256Hex,
  supabaseRest,
} from "../_shared/cashfree.ts";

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
};
const ALLOWED_EXTENSIONS = Object.values(MIME_EXTENSIONS).flat().join("|");

function clean(value: unknown, max = 180): string {
  return String(value ?? "")
    .trim()
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .slice(0, max);
}

function validEnquiryId(value: unknown): string {
  const id = clean(value, 24);
  if (!/^SRC-[0-9]{10,16}$/.test(id)) {
    throw new CheckoutError("invalid_enquiry_reference", 400);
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
    throw new CheckoutError("unsupported_media_type", 415);
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > MAX_FILE_BYTES) {
    throw new CheckoutError("media_file_size_invalid", 413);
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
    throw new CheckoutError("invalid_media_path", 400);
  }
  return path;
}

function encodePath(path: string): string {
  return path.split("/").map((part) => encodeURIComponent(part)).join("/");
}

async function storageRequest(
  path: string,
  method: string,
  body?: Record<string, unknown>,
): Promise<any> {
  const base = getSupabaseUrl() + "/storage/v1/";
  const key = getSupabaseServiceKey();
  const headers: Record<string, string> = {
    apikey: key,
    Accept: "application/json",
  };
  if (!key.startsWith("sb_secret_")) {
    headers.Authorization = "Bearer " + key;
  }
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  let response: Response;
  try {
    response = await fetch(base + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new CheckoutError("media_storage_unavailable", 503);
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
    throw new CheckoutError(
      response.status === 404 ? "media_object_not_found" : "media_storage_unavailable",
      response.status === 404 ? 404 : 503,
    );
  }
  return parsed;
}

async function enforceRateLimit(req: Request): Promise<void> {
  const key = getSupabaseServiceKey();
  const ip = (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0] ||
    "unknown"
  ).trim().slice(0, 100);

  async function claim(hash: string, limit: number, seconds: number): Promise<void> {
    const allowed = await supabaseRest("rpc/cashfree_checkout_rate_limit", "POST", {}, {
      p_key_hash: hash,
      p_limit: limit,
      p_window_seconds: seconds,
    });
    if (allowed !== true) throw new CheckoutError("media_rate_limited", 429);
  }

  // Only keyed hashes are stored. The raw client IP is never written to the database.
  await claim(await sha256Hex("global-sourcing-media|global|" + key), 18, 60);
  await claim(await sha256Hex("global-sourcing-media|ip|" + ip + "|" + key), 10, 600);
}

async function createUploadTicket(enquiryId: string, file: { mime: string; name: string; size: number; extension: string }) {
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
  if (!token) throw new CheckoutError("media_upload_ticket_unavailable", 503);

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
    throw new CheckoutError("media_file_count_invalid", 400);
  }
  let total = 0;
  const output = [];
  for (const item of inputFiles) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new CheckoutError("invalid_media_metadata", 400);
    }
    const record = item as Record<string, unknown>;
    const file = validateMedia(record.mime_type, record.name, record.size_bytes);
    const path = validateObjectPath(enquiryId, record.path);
    total += file.size;
    if (total > MAX_TOTAL_BYTES) throw new CheckoutError("media_total_size_invalid", 413);

    const signed = await storageRequest(
      "object/sign/" + BUCKET + "/" + encodePath(path),
      "POST",
      {
        expiresIn: DOWNLOAD_TTL_SECONDS,
        download: file.name,
      },
    );
    let signedUrl = clean(signed?.signedURL ?? signed?.signedUrl, 4096);
    if (!signedUrl) throw new CheckoutError("media_download_link_unavailable", 503);
    if (signedUrl.startsWith("/")) {
      signedUrl = getSupabaseUrl() + "/storage/v1" + signedUrl;
    } else {
      const url = new URL(signedUrl);
      if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) {
        throw new CheckoutError("media_download_link_invalid", 503);
      }
    }
    output.push({
      name: file.name,
      mime_type: file.mime,
      size_bytes: file.size,
      signed_url: signedUrl,
      expires_at: new Date(Date.now() + DOWNLOAD_TTL_SECONDS * 1000).toISOString(),
    });
  }
  return output;
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  const mode = (Deno.env.get("CASHFREE_MODE") || "sandbox").trim().toLowerCase() === "production"
    ? "production"
    : "sandbox";

  if (req.method === "OPTIONS") {
    if (!allowedOrigin(origin, mode)) return new Response("Origin not allowed", { status: 403 });
    return new Response("ok", { status: 200, headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return jsonResponse(req, { ok: false, error: "method_not_allowed" }, 405);
  }
  if (!allowedOrigin(origin, mode)) {
    return jsonResponse(req, { ok: false, error: "origin_not_allowed" }, 403);
  }

  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 128 * 1024) throw new CheckoutError("request_too_large", 413);
    await enforceRateLimit(req);

    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new CheckoutError("invalid_request", 400);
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
        throw new CheckoutError("invalid_media_paths", 400);
      }
      const paths = body.paths.map((path: unknown) => validateObjectPath(enquiryId, path));
      if (paths.length) {
        await storageRequest("object/" + BUCKET, "DELETE", { prefixes: paths });
      }
      return jsonResponse(req, { ok: true, deleted: paths.length });
    }

    throw new CheckoutError("unsupported_action", 400);
  } catch (error) {
    const status = error instanceof CheckoutError ? error.status : 500;
    const code = error instanceof CheckoutError ? error.code : "media_request_failed";
    if (!(error instanceof CheckoutError)) {
      console.error("[Global sourcing media] Request failed", error instanceof Error ? error.name : "Error");
    }
    return jsonResponse(req, { ok: false, error: code }, status);
  }
});
