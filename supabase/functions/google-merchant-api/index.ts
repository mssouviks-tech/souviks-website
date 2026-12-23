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

const WEBSITE_PRODUCTS_URL = "https://www.souviks.co.in/assets/data/products.json";
const MISSING_PRODUCTS_SOURCE_NAME = "Souviks Website Products - India English";
const MISSING_PRODUCTS_FEED_LABEL = "IN";
const MISSING_PRODUCTS_LANGUAGE = "en";
const MISSING_PRODUCTS_CONFIRMATION = "SYNC_WEBSITE_MISSING_PRODUCTS_TO_MERCHANT_5847229759";

function normal(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

function cleanMerchantText(value: unknown, maxLength = 5000): string {
  return String(value ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

function absoluteWebsiteUrl(value: unknown): string {
  const raw = String(value ?? "").trim();
  if (/^https:\/\//i.test(raw)) return raw;
  if (raw.startsWith("/")) return "https://www.souviks.co.in" + raw;
  return "";
}

function productMpn(product: any): string {
  const candidates = [
    product.manufacturer_part_number,
    ...(Array.isArray(product.manufacturer_part_numbers)
      ? product.manufacturer_part_numbers
      : []),
    ...(Array.isArray(product.oem_numbers) ? product.oem_numbers : []),
  ];
  return String(candidates.find((value: unknown) => String(value ?? "").trim()) || "").trim();
}

function productDisplayReference(product: any): string {
  return productMpn(product) ||
    String(product.part_number || product.partNumber || "").trim();
}

async function fetchWebsiteProducts(): Promise<any[]> {
  const response = await fetch(WEBSITE_PRODUCTS_URL, {
    headers: { "Accept": "application/json" },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) {
    throw Object.assign(new Error("website_catalogue_fetch_failed"), {
      status: 502,
      upstreamStatus: response.status,
    });
  }
  const body = await response.json().catch(() => null);
  if (!Array.isArray(body) || body.length === 0) {
    throw new Error("website_catalogue_invalid");
  }
  const active = body.filter((product: any) =>
    product && typeof product === "object" && product.active !== false && product.id
  );
  const notInStock = active.filter((product: any) =>
    normal(product.availability) !== "in stock" ||
    normal(product.availability_status) !== "in stock" ||
    normal(product.stock_status) !== "in stock"
  );
  if (notInStock.length) {
    throw Object.assign(new Error("website_catalogue_stock_policy_not_ready"), {
      status: 409,
      upstreamMessage: String(notInStock.length) +
        " active website products do not yet carry all three In Stock fields.",
    });
  }
  return active;
}

async function listAllMerchantProducts(token: string): Promise<any[]> {
  const all: any[] = [];
  let pageToken = "";
  let pageCount = 0;
  do {
    const query = new URLSearchParams({ pageSize: "1000" });
    if (pageToken) query.set("pageToken", pageToken);
    const result = await merchantRequest(
      token,
      "/products/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) + "/products?" + query,
    );
    const products = Array.isArray(result.products) ? result.products : [];
    all.push(...products);
    pageToken = String(result.nextPageToken || "");
    pageCount++;
    if (pageCount > 50) throw new Error("merchant_products_pagination_limit_exceeded");
  } while (pageToken);
  return all;
}

function merchantProductInput(product: any): any | null {
  const offerId = String(product.id ?? "").trim();
  const slug = String(product.slug ?? "").trim();
  const brand = cleanMerchantText(product.brand_name || product.brand, 100);
  const name = cleanMerchantText(product.product_name || product.name, 150);
  const description = cleanMerchantText(product.description, 5000);
  const imageLink = absoluteWebsiteUrl(product.image_url || product.primary_image || product.card_image_url);
  const link = slug
    ? "https://www.souviks.co.in/en/products/" + encodeURIComponent(slug)
    : "";
  const price = Number(product.selling_price);
  if (
    !offerId ||
    !brand ||
    !name ||
    !description ||
    !link ||
    !imageLink ||
    !/\.(webp|png|jpe?g)(?:[?#].*)?$/i.test(imageLink) ||
    !Number.isFinite(price) ||
    price <= 0
  ) return null;

  const mpn = productMpn(product);
  const reference = productDisplayReference(product);
  const title = cleanMerchantText(
    brand + " - " + name + (reference ? " (" + reference + ")" : ""),
    70,
  );
  if (!title) return null;

  const productAttributes: Record<string, unknown> = {
    title,
    description,
    link,
    canonicalLink: link,
    imageLink,
    availability: "IN_STOCK",
    price: {
      amountMicros: String(Math.round(Number(price.toFixed(2)) * 1_000_000)),
      currencyCode: "INR",
    },
    brand,
    identifierExists: Boolean(mpn),
  };
  if (mpn) productAttributes.mpn = mpn;

  const productType = [
    cleanMerchantText(product.category_name || product.category, 100),
    cleanMerchantText(product.subcategory_name || product.subcategory, 100),
  ].filter(Boolean).join(" > ");
  if (productType) productAttributes.productTypes = [productType];

  return {
    offerId,
    contentLanguage: MISSING_PRODUCTS_LANGUAGE,
    feedLabel: MISSING_PRODUCTS_FEED_LABEL,
    productAttributes,
  };
}

async function getOrCreateIndiaPrimarySource(token: string): Promise<any> {
  const path = "/datasources/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) +
    "/dataSources?pageSize=100";
  const listed = await merchantRequest(token, path);
  const sources = Array.isArray(listed.dataSources) ? listed.dataSources : [];
  const existing = sources.find((source: any) => {
    const primary = source.primaryProductDataSource || {};
    const countries = Array.isArray(primary.countries) ? primary.countries : [];
    return source.input === "API" &&
      normal(primary.feedLabel) === "in" &&
      normal(primary.contentLanguage) === "en" &&
      countries.includes("IN");
  });
  if (existing?.name) return { source: existing, created: false };

  const supplementalName = "accounts/" + ACCOUNT_ID + "/dataSources/10806746732";
  const created = await merchantRequest(
    token,
    "/datasources/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) + "/dataSources",
    {
      method: "POST",
      body: JSON.stringify({
        displayName: MISSING_PRODUCTS_SOURCE_NAME,
        primaryProductDataSource: {
          feedLabel: MISSING_PRODUCTS_FEED_LABEL,
          contentLanguage: MISSING_PRODUCTS_LANGUAGE,
          countries: ["IN"],
          defaultRule: {
            takeFromDataSources: [
              { supplementalDataSourceName: supplementalName },
              { self: true },
            ],
          },
        },
      }),
    },
  );
  if (!created?.name || created.input !== "API") {
    throw new Error("merchant_primary_data_source_creation_unconfirmed");
  }
  return { source: created, created: true };
}

async function insertWebsiteProduct(
  token: string,
  dataSourceName: string,
  input: any,
): Promise<void> {
  const query = new URLSearchParams({ dataSource: dataSourceName });
  let lastError: any = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await merchantRequest(
        token,
        "/products/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) +
          "/productInputs:insert?" + query,
        {
          method: "POST",
          body: JSON.stringify(input),
        },
      );
      return;
    } catch (error) {
      lastError = error;
      const status = Number((error as any)?.upstreamStatus || (error as any)?.status || 0);
      if (attempt >= 3 || (status !== 429 && status < 500)) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError || new Error("merchant_product_insert_failed");
}

async function prepareMissingWebsiteProducts(token: string): Promise<any> {
  const [websiteProducts, merchantProducts] = await Promise.all([
    fetchWebsiteProducts(),
    listAllMerchantProducts(token),
  ]);
  const existingIds = new Set(
    merchantProducts.map((product: any) => normal(product.offerId)).filter(Boolean),
  );
  const missing = websiteProducts.filter((product: any) => !existingIds.has(normal(product.id)));
  const unpriced = missing.filter((product: any) =>
    !Number.isFinite(Number(product.selling_price)) || Number(product.selling_price) <= 0
  );
  const unsupportedImage = missing.filter((product: any) => {
    const url = absoluteWebsiteUrl(product.image_url || product.primary_image || product.card_image_url);
    return !url || !/\.(webp|png|jpe?g)(?:[?#].*)?$/i.test(url);
  });
  const incomplete = missing.filter((product: any) => {
    const name = cleanMerchantText(product.product_name || product.name, 150);
    const brand = cleanMerchantText(product.brand_name || product.brand, 100);
    const description = cleanMerchantText(product.description, 5000);
    const slug = String(product.slug || "").trim();
    return !name || !brand || !description || !slug;
  });
  const ready = missing.map((product: any) => merchantProductInput(product)).filter(Boolean);
  return {
    website_product_count: websiteProducts.length,
    merchant_processed_product_rows: merchantProducts.length,
    merchant_unique_offer_ids: existingIds.size,
    missing_product_count: missing.length,
    ready_to_insert_count: ready.length,
    excluded_unpriced_count: unpriced.length,
    excluded_unsupported_image_count: unsupportedImage.length,
    excluded_incomplete_product_data_count: incomplete.length,
    ready_products: ready,
    sample_ready_offer_ids: ready.slice(0, 12).map((input: any) => input.offerId),
  };
}

const EXISTING_AVAILABILITY_CONFIRMATION = "MARK_ALL_EXISTING_MERCHANT_PRODUCTS_IN_STOCK_5847229759";
const EXISTING_SUPPLEMENTAL_SOURCE =
  "accounts/5847229759/dataSources/10806746732";

async function prepareExistingAvailabilityOverlay(token: string): Promise<any> {
  const [products, sources] = await Promise.all([
    listAllMerchantProducts(token),
    readDataSources(token),
  ]);
  const supplemental = (sources.data_sources || []).find((source: any) =>
    String(source.name || "") === EXISTING_SUPPLEMENTAL_SOURCE &&
    source.input === "API" &&
    source.supplemental_product_data_source
  );
  if (!supplemental) {
    throw Object.assign(new Error("existing_availability_supplemental_source_unavailable"), {
      status: 409,
    });
  }

  const unique = new Map<string, any>();
  for (const product of products) {
    const offerId = String(product.offerId || "").trim();
    const contentLanguage = String(product.contentLanguage || "").trim();
    const feedLabel = String(product.feedLabel || "").trim();
    if (!offerId || !contentLanguage || !feedLabel) continue;
    const key = JSON.stringify([offerId, contentLanguage, feedLabel]);
    if (!unique.has(key)) unique.set(key, product);
  }

  const variants = [...unique.values()];
  const active = variants.filter((product: any) => product.archived !== true);
  const archived = variants.filter((product: any) => product.archived === true);
  const statusCounts: Record<string, number> = {};
  for (const product of active) {
    const status = String(product.productAttributes?.availability || "NOT_SET");
    statusCounts[status] = (statusCounts[status] || 0) + 1;
  }
  const byFeedLanguage: Record<string, number> = {};
  for (const product of active) {
    const key = String(product.feedLabel) + "|" + String(product.contentLanguage);
    byFeedLanguage[key] = (byFeedLanguage[key] || 0) + 1;
  }

  return {
    products,
    variants: active.map((product: any) => ({
      offerId: String(product.offerId),
      contentLanguage: String(product.contentLanguage),
      feedLabel: String(product.feedLabel),
    })),
    supplemental_source: EXISTING_SUPPLEMENTAL_SOURCE,
    processed_product_rows: products.length,
    unique_feed_language_offer_variants: variants.length,
    active_variant_count: active.length,
    archived_variant_count: archived.length,
    current_availability_counts: statusCounts,
    variants_by_feed_language: byFeedLanguage,
  };
}

async function insertAvailabilityOverlay(token: string, variant: any): Promise<void> {
  const query = new URLSearchParams({ dataSource: EXISTING_SUPPLEMENTAL_SOURCE });
  let lastError: any = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await merchantRequest(
        token,
        "/products/v1/accounts/" + encodeURIComponent(ACCOUNT_ID) +
          "/productInputs:insert?" + query,
        {
          method: "POST",
          body: JSON.stringify({
            offerId: variant.offerId,
            contentLanguage: variant.contentLanguage,
            feedLabel: variant.feedLabel,
            productAttributes: {
              availability: "IN_STOCK",
            },
          }),
        },
      );
      return;
    } catch (error) {
      lastError = error;
      const status = Number((error as any)?.upstreamStatus || (error as any)?.status || 0);
      if (attempt >= 3 || (status !== 429 && status < 500)) break;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
  throw lastError || new Error("merchant_availability_overlay_failed");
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

    if (action === "previewExistingAvailability") {
      const plan = await prepareExistingAvailabilityOverlay(token);
      const { products: _products, variants: _variants, ...summary } = plan;
      return json({
        ok: true,
        actor: actor.email,
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        ...summary,
        target_availability: "IN_STOCK",
        writes_enabled: false,
        next_step: "Review the active variant count and feed/language breakdown before running syncExistingAvailability.",
      }, 200, headers);
    }

    if (action === "syncExistingAvailability") {
      if (String(actor.email || "").toLowerCase() !== "souviksadhu98@gmail.com" ||
          body.confirm !== EXISTING_AVAILABILITY_CONFIRMATION) {
        return json({
          ok: false,
          code: "explicit_availability_sync_confirmation_required",
          required_confirmation: EXISTING_AVAILABILITY_CONFIRMATION,
          writes_enabled: false,
        }, 403, headers);
      }
      const plan = await prepareExistingAvailabilityOverlay(token);
      let cursor = 0;
      let inserted = 0;
      const errors: Array<{ offer_id: string; content_language: string; feed_label: string; message: string; upstream_status?: number }> = [];
      const concurrency = 10;
      const workers = Array.from(
        { length: Math.min(concurrency, plan.variants.length) },
        async () => {
          while (true) {
            const index = cursor++;
            if (index >= plan.variants.length) return;
            const variant = plan.variants[index];
            try {
              await insertAvailabilityOverlay(token, variant);
              inserted++;
            } catch (error) {
              const err = error as Error & { upstreamStatus?: number };
              errors.push({
                offer_id: variant.offerId,
                content_language: variant.contentLanguage,
                feed_label: variant.feedLabel,
                message: String(err.message || "merchant_availability_overlay_failed").slice(0, 300),
                ...(err.upstreamStatus ? { upstream_status: err.upstreamStatus } : {}),
              });
            }
          }
        },
      );
      await Promise.all(workers);
      return json({
        ok: errors.length === 0,
        actor: actor.email,
        supplemental_source: EXISTING_SUPPLEMENTAL_SOURCE,
        target_availability: "IN_STOCK",
        processed_product_rows: plan.processed_product_rows,
        unique_feed_language_offer_variants: plan.unique_feed_language_offer_variants,
        active_variant_count: plan.active_variant_count,
        archived_variant_count: plan.archived_variant_count,
        inserted_count: inserted,
        failed_count: errors.length,
        failed_sample: errors.slice(0, 20),
        writes_enabled: true,
        next_step: errors.length
          ? "Review failed_sample and rerun; inserts replace only this variant's supplemental input."
          : "Allow Google several minutes to process the supplemental availability inputs, then run auditProducts to verify availability.",
      }, errors.length ? 207 : 200, headers);
    }

    if (action === "previewMissingProducts") {
      const preview = await prepareMissingWebsiteProducts(token);
      const { ready_products: _omitted, ...summary } = preview;
      return json({
        ok: true,
        actor: actor.email,
        google_cloud_project_id: account.project_id,
        service_account_email: account.client_email,
        ...summary,
        feed_label: MISSING_PRODUCTS_FEED_LABEL,
        content_language: MISSING_PRODUCTS_LANGUAGE,
        target_country: "IN",
        writes_enabled: false,
        next_step: "Run syncMissingProducts only after reviewing the eligible count and exclusions.",
      }, 200, headers);
    }

    if (action === "syncMissingProducts") {
      if (String(actor.email || "").toLowerCase() !== "souviksadhu98@gmail.com" ||
          body.confirm !== MISSING_PRODUCTS_CONFIRMATION) {
        return json({
          ok: false,
          code: "explicit_sync_confirmation_required",
          required_confirmation: MISSING_PRODUCTS_CONFIRMATION,
          writes_enabled: false,
        }, 403, headers);
      }
      const prepared = await prepareMissingWebsiteProducts(token);
      if (prepared.ready_to_insert_count === 0) {
        return json({
          ok: true,
          source_created: false,
          inserted_count: 0,
          failed_count: 0,
          website_product_count: prepared.website_product_count,
          merchant_unique_offer_ids: prepared.merchant_unique_offer_ids,
          missing_product_count: prepared.missing_product_count,
          excluded_unpriced_count: prepared.excluded_unpriced_count,
          excluded_unsupported_image_count: prepared.excluded_unsupported_image_count,
          excluded_incomplete_product_data_count: prepared.excluded_incomplete_product_data_count,
          writes_enabled: false,
          next_step: "No eligible missing products were found.",
        }, 200, headers);
      }

      const primary = await getOrCreateIndiaPrimarySource(token);
      const dataSourceName = String(primary.source.name);
      let cursor = 0;
      let inserted = 0;
      const errors: Array<{ offer_id: string; message: string; upstream_status?: number }> = [];
      const concurrency = 10;
      const workers = Array.from(
        { length: Math.min(concurrency, prepared.ready_products.length) },
        async () => {
          while (true) {
            const index = cursor++;
            if (index >= prepared.ready_products.length) return;
            const input = prepared.ready_products[index];
            try {
              await insertWebsiteProduct(token, dataSourceName, input);
              inserted++;
            } catch (error) {
              const err = error as Error & { upstreamStatus?: number };
              errors.push({
                offer_id: String(input.offerId),
                message: String(err.message || "merchant_product_insert_failed").slice(0, 300),
                ...(err.upstreamStatus ? { upstream_status: err.upstreamStatus } : {}),
              });
            }
          }
        },
      );
      await Promise.all(workers);

      return json({
        ok: errors.length === 0,
        actor: actor.email,
        primary_data_source: dataSourceName,
        source_created: primary.created,
        target_country: "IN",
        feed_label: MISSING_PRODUCTS_FEED_LABEL,
        content_language: MISSING_PRODUCTS_LANGUAGE,
        website_product_count: prepared.website_product_count,
        merchant_unique_offer_ids_before_sync: prepared.merchant_unique_offer_ids,
        missing_product_count_before_sync: prepared.missing_product_count,
        eligible_product_count: prepared.ready_to_insert_count,
        inserted_count: inserted,
        failed_count: errors.length,
        failed_sample: errors.slice(0, 20),
        excluded_unpriced_count: prepared.excluded_unpriced_count,
        excluded_unsupported_image_count: prepared.excluded_unsupported_image_count,
        excluded_incomplete_product_data_count: prepared.excluded_incomplete_product_data_count,
        writes_enabled: true,
        next_step: errors.length
          ? "Review failed_sample. Rerunning is safe: productInputs.insert replaces the same offer/language/source entry."
          : "Allow Google several minutes to process the new inputs, then run auditProducts to verify the new products.",
      }, errors.length ? 207 : 200, headers);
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
