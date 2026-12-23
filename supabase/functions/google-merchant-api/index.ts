const MERCHANT_SCOPE = "https://www.googleapis.com/auth/content";
const MERCHANT_API_BASE = "https://merchantapi.googleapis.com";
const ACCOUNT_ID = Deno.env.get("GOOGLE_MERCHANT_ACCOUNT_ID") || "5847229759";
const MAX_BODY_BYTES = 16_384;
const CONFIRMED_DEVELOPER_EMAIL = "souviksadhu98@gmail.com";
const EXPECTED_GOOGLE_CLOUD_PROJECT_ID = "image-hunter-507413";
const REGISTRATION_CONFIRMATION = "REGISTER_IMAGE_HUNTER_507413_WITH_5847229759";
const ALLOWED_ORIGINS = new Set([
  "https://www.souviks.co.in",
  "https://souviks.co.in",
]);

type ServiceAccount = {
  type: string;
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri?: string;
};

function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
}

function corsHeaders(req: Request): HeadersInit {
  const origin = req.headers.get("origin");
  if (!origin) return { "Vary": "Origin" };
  if (!ALLOWED_ORIGINS.has(origin)) throw new Error("origin_not_allowed");
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function getPublishableKey(): string {
  const direct = Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ||
    Deno.env.get("SUPABASE_ANON_KEY");
  if (direct) return direct;
  try {
    const keys = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}");
    return String(keys.default || Object.values(keys).find(Boolean) || "");
  } catch {
    return "";
  }
}

async function requireOwner(req: Request): Promise<Record<string, unknown>> {
  const auth = req.headers.get("authorization") || "";
  const match = auth.match(/^Bearer\s+(.+)$/i);
  const projectUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getPublishableKey();
  if (!match || !projectUrl || !publishableKey) {
    throw Object.assign(new Error("authentication_required"), { status: 401 });
  }

  const response = await fetch(projectUrl.replace(/\/+$/, "") + "/auth/v1/user", {
    headers: {
      "apikey": publishableKey,
      "Authorization": "Bearer " + match[1].trim(),
    },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw Object.assign(new Error("authentication_required"), { status: 401 });
  }
  const user = await response.json();
  const metadata = user?.app_metadata && typeof user.app_metadata === "object"
    ? user.app_metadata
    : {};
  const roles = Array.isArray(metadata.roles)
    ? metadata.roles
    : metadata.roles && typeof metadata.roles === "object"
    ? Object.keys(metadata.roles)
    : [];
  const allowed = new Set(["admin", "owner"]);
  const isOwner = allowed.has(String(metadata.role || "").toLowerCase()) ||
    roles.some((role: unknown) => allowed.has(String(role || "").toLowerCase())) ||
    metadata.is_admin === true;
  if (!isOwner) {
    throw Object.assign(new Error("owner_access_required"), { status: 403 });
  }
  return { id: String(user.id || ""), email: String(user.email || "") };
}

function serviceAccount(): ServiceAccount {
  const raw = Deno.env.get("GOOGLE_MERCHANT_SERVICE_ACCOUNT_JSON");
  if (!raw) throw new Error("missing_google_merchant_service_account_secret");
  let account: ServiceAccount;
  try {
    account = JSON.parse(raw);
  } catch {
    throw new Error("google_merchant_service_account_json_invalid");
  }
  if (
    account.type !== "service_account" ||
    !account.project_id ||
    !account.client_email ||
    !account.private_key ||
    !account.private_key.includes("BEGIN PRIVATE KEY")
  ) {
    throw new Error("google_merchant_service_account_fields_invalid");
  }
  if (!/^\d{6,20}$/.test(ACCOUNT_ID)) {
    throw new Error("google_merchant_account_id_invalid");
  }
  return account;
}

function base64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemToBytes(pem: string): Uint8Array {
  const body = pem.replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s+/g, "");
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function createAssertion(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(new TextEncoder().encode(JSON.stringify({
    alg: "RS256",
    typ: "JWT",
  })));
  const payload = base64Url(new TextEncoder().encode(JSON.stringify({
    iss: account.client_email,
    scope: MERCHANT_SCOPE,
    aud: account.token_uri || "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })));
  const unsigned = header + "." + payload;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToBytes(account.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = new Uint8Array(await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  ));
  return unsigned + "." + base64Url(signature);
}

async function accessToken(account: ServiceAccount): Promise<string> {
  const assertion = await createAssertion(account);
  const tokenUri = account.token_uri || "https://oauth2.googleapis.com/token";
  const response = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || !body.access_token) {
    throw Object.assign(
      new Error("google_oauth_token_exchange_failed"),
      { status: response.status === 400 ? 400 : 502, upstreamCode: body.error || "oauth_error" },
    );
  }
  return String(body.access_token);
}

async function merchantRequest(
  token: string,
  path: string,
  init: RequestInit = {},
): Promise<any> {
  const response = await fetch(MERCHANT_API_BASE + path, {
    ...init,
    headers: {
      "Authorization": "Bearer " + token,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    signal: AbortSignal.timeout(20000),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = body?.error || {};
    throw Object.assign(
      new Error("merchant_api_request_failed"),
      {
        status: response.status,
        upstreamStatus: response.status,
        upstreamCode: String(error.status || error.code || "merchant_api_error"),
        upstreamMessage: String(error.message || "Merchant API rejected the request").slice(0, 500),
      },
    );
  }
  return body;
}

async function listProcessedProducts(
  token: string,
  pageSizeValue: unknown,
  pageTokenValue: unknown,
): Promise<any> {
  const pageSize = Math.max(1, Math.min(1000, Number(pageSizeValue) || 1000));
  const query = new URLSearchParams({ pageSize: String(pageSize) });
  if (typeof pageTokenValue === "string" && pageTokenValue.length > 0) {
    query.set("pageToken", pageTokenValue);
  }
  const result = await merchantRequest(
    token,
    "/products/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) + "/products?" + query,
  );
  const products = Array.isArray(result.products) ? result.products : [];
  const availabilityCounts: Record<string, number> = {};
  const productsOut = products.map((product: any) => {
    const availability = String(product.productAttributes?.availability || "NOT_SET");
    availabilityCounts[availability] = (availabilityCounts[availability] || 0) + 1;
    return {
      offer_id: product.offerId || null,
      content_language: product.contentLanguage || null,
      feed_label: product.feedLabel || null,
      availability,
      primary_data_source: product.dataSource || null,
      archived: Boolean(product.archived),
      item_level_issue_count: Array.isArray(product.productStatus?.itemLevelIssues)
        ? product.productStatus.itemLevelIssues.length
        : 0,
    };
  });
  return {
    account_id: ACCOUNT_ID,
    page_size: pageSize,
    page_product_count: productsOut.length,
    next_page_available: Boolean(result.nextPageToken),
    next_page_token: result.nextPageToken || null,
    availability_counts: availabilityCounts,
    products: productsOut,
  };
}

async function readDataSources(token: string): Promise<any> {
  const query = new URLSearchParams({ pageSize: "100" });
  const result = await merchantRequest(
    token,
    "/datasources/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) + "/dataSources?" + query,
  );
  const sources = Array.isArray(result.dataSources) ? result.dataSources : [];
  return {
    account_id: ACCOUNT_ID,
    data_source_count: sources.length,
    next_page_available: Boolean(result.nextPageToken),
    data_sources: sources.map((source: any) => ({
      name: source.name || null,
      data_source_id: source.dataSourceId || null,
      display_name: source.displayName || null,
      input: source.input || null,
      primary_product_data_source: source.primaryProductDataSource || null,
      supplemental_product_data_source: source.supplementalProductDataSource || null,
      file_input: source.fileInput
        ? {
          fetch_uri: source.fileInput.fetchSettings?.fetchUri || null,
          file_name: source.fileInput.fileName || null,
        }
        : null,
    })),
  };
}

async function registerCurrentProject(token: string): Promise<any> {
  const path = "/accounts/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) +
    "/developerRegistration:registerGcp";
  return await merchantRequest(token, path, {
    method: "POST",
    body: JSON.stringify({ developerEmail: CONFIRMED_DEVELOPER_EMAIL }),
  });
}

async function verifyProjectRegistration(
  token: string,
): Promise<any> {
  const registrationPath = "/accounts/v1/accounts/" +
    encodeURIComponent(ACCOUNT_ID) + "/developerRegistration";
  const callerProjectPath =
    "/accounts/v1/accounts:getAccountForGcpRegistration";
  const [registration, callerProjectRegistration] = await Promise.all([
    merchantRequest(token, registrationPath),
    merchantRequest(token, callerProjectPath),
  ]);
  const linkedProjectIds = Array.isArray(registration.gcpIds)
    ? registration.gcpIds.map((id: unknown) => String(id))
    : [];
  const accountReference = String(
    callerProjectRegistration.name ||
    (callerProjectRegistration.account && callerProjectRegistration.account.name) ||
    "",
  );
  const callerProjectMatchesAccount =
    accountReference === "accounts/" + ACCOUNT_ID ||
    String(callerProjectRegistration.accountId || "") === ACCOUNT_ID;
  return {
    merchant_center_account_id: ACCOUNT_ID,
    developer_registration: registration,
    linked_google_cloud_project_numbers: linkedProjectIds,
    calling_project_account: callerProjectRegistration,
    calling_project_registered_to_target_account: callerProjectMatchesAccount,
    registration_exists: linkedProjectIds.length > 0,
  };
}

Deno.serve(async (req: Request) => {
  let headers: HeadersInit;
  try {
    headers = corsHeaders(req);
  } catch {
    return json({ ok: false, code: "origin_not_allowed" }, 403);
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers });
  }
  if (req.method !== "POST") {
    return json({ ok: false, code: "method_not_allowed" }, 405, headers);
  }

  try {
    const actor = await requireOwner(req);
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return json({ ok: false, code: "request_too_large" }, 413, headers);
    }
    const bodyText = await req.text();
    if (new TextEncoder().encode(bodyText).length > MAX_BODY_BYTES) {
      return json({ ok: false, code: "request_too_large" }, 413, headers);
    }
    const body = bodyText ? JSON.parse(bodyText) : {};
    const action = String(body.action || "health");

    if (action === "health") {
      const account = serviceAccount();
      const token = await accessToken(account);
      return json({
        ok: true,
        oauth_token_acquired: Boolean(token),
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        merchant_center_account_id: ACCOUNT_ID,
        actor: actor.email,
        writes_enabled: false,
      }, 200, headers);
    }

    const account = serviceAccount();
    const token = await accessToken(account);

    if (action === "registerGcp") {
      if (body.confirm !== REGISTRATION_CONFIRMATION) {
        return json({
          ok: false,
          code: "registration_confirmation_required",
          required_confirmation: REGISTRATION_CONFIRMATION,
          writes_enabled: false,
        }, 400, headers);
      }
      if (account.project_id !== EXPECTED_GOOGLE_CLOUD_PROJECT_ID ||
          ACCOUNT_ID !== "5847229759") {
        return json({
          ok: false,
          code: "registration_target_mismatch",
          expected_project_id: EXPECTED_GOOGLE_CLOUD_PROJECT_ID,
          actual_project_id: account.project_id,
          expected_merchant_center_account_id: "5847229759",
          actual_merchant_center_account_id: ACCOUNT_ID,
          writes_enabled: false,
        }, 409, headers);
      }
      if (String(actor.email || "").toLowerCase() !== CONFIRMED_DEVELOPER_EMAIL) {
        throw Object.assign(new Error("owner_access_required"), { status: 403 });
      }
      const registration = await registerCurrentProject(token);
      return json({
        ok: true,
        registration_submitted: true,
        actor: actor.email,
        developer_contact_email: CONFIRMED_DEVELOPER_EMAIL,
        google_cloud_project_id: account.project_id,
        merchant_center_account_id: ACCOUNT_ID,
        developer_registration: registration,
        next_step: "Wait at least 5 minutes, then run verifyRegistration and inspect again.",
        writes_enabled: false,
      }, 200, headers);
    }

    if (action === "auditProducts") {
      const productAudit = await listProcessedProducts(
        token,
        body.pageSize,
        body.pageToken,
      );
      return json({
        ok: true,
        actor: actor.email,
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        ...productAudit,
        writes_enabled: false,
        next_step: "Reconcile offer_id + feed_label + content_language against the Souviks catalogue before creating availability overlays.",
      }, 200, headers);
    }

    if (action === "inspect") {
      const dataSources = await readDataSources(token);
      return json({
        ok: true,
        actor: actor.email,
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        ...dataSources,
        writes_enabled: false,
        next_step: "Confirm the primary data source and feed rules before enabling any availability writes.",
      }, 200, headers);
    }

    if (action === "verifyRegistration") {
      const registration = await verifyProjectRegistration(token);
      return json({
        ok: true,
        actor: actor.email,
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        ...registration,
        developer_contact_email_on_file: "souviksadhu98@gmail.com",
        contact_email_note: "This is the owner-provided contact email. Google’s lookup response confirms project registration, not the email address stored as a contact.",
        writes_enabled: false,
      }, 200, headers);
    }

    return json({ ok: false, code: "unsupported_action" }, 400, headers);
  } catch (error) {
    const err = error as Error & {
      status?: number;
      upstreamStatus?: number;
      upstreamCode?: string;
      upstreamMessage?: string;
    };
    const status = err.status || 500;
    return json({
      ok: false,
      code: err.message || "merchant_api_setup_failed",
      ...(err.upstreamStatus ? { upstream_status: err.upstreamStatus } : {}),
      ...(err.upstreamCode ? { upstream_code: err.upstreamCode } : {}),
      ...(err.upstreamMessage ? { upstream_message: err.upstreamMessage } : {}),
      writes_enabled: false,
    }, status >= 400 && status < 600 ? status : 500, headers);
  }
});
