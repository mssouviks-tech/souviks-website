import {
  allowedOrigin,
  jsonResponse,
  optionalUserId,
  reconcileCashfreeOrder,
  attemptGstInvoiceIssue,
  supabaseRest,
} from "../_shared/cashfree.ts";

function runtimeMode(): "sandbox" | "production" {
  return (Deno.env.get("CASHFREE_MODE") || "sandbox").trim().toLowerCase() === "production"
    ? "production"
    : "sandbox";
}

async function loadOrders(userId: string, includeFailureReason: boolean): Promise<any[]> {
  const fields = [
    "id", "order_number", "gateway_order_id", "created_at", "currency",
    "subtotal", "product_paid_amount", "shipping_amount", "total_amount", "fulfillment_method", "payment_status",
    "order_status", "cashfree_order_status", "fulfillment_method", "paid_at", "updated_at",
  ];
  if (includeFailureReason) fields.push("payment_failure_code", "payment_failure_reason");
  return await supabaseRest("orders", "GET", {
    select: fields.join(","),
    user_id: "eq." + userId,
    order: "created_at.desc",
    limit: "20",
  });
}


function parseDelhiveryTimestamp(value: unknown): string | null {
  const raw = String(value || "").trim();
  if (!raw) return null;
  // Delhivery's B2C tracking timestamps are commonly returned as local IST
  // timestamps without an explicit offset.
  const timestampText = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)
    ? raw
    : raw.replace(" ", "T") + "+05:30";
  const parsed = new Date(timestampText);
  return Number.isFinite(parsed.getTime()) ? parsed.toISOString() : null;
}

function mapDelhiveryStatus(status: unknown, instructions: unknown): string | null {
  const value = (String(status || "") + " " + String(instructions || ""))
    .toLowerCase()
    .replace(/[_-]+/g, " ");
  if (/\b(delivered|delivery successful|delivered to)\b/.test(value)) return "delivered";
  if (/\b(rto|returned|return to origin|returning to origin|dto)\b/.test(value)) return "returned";
  if (/\b(out for delivery|out for dispatch|dispatched for delivery|dispatched|ofd)\b/.test(value)) return "out_for_delivery";
  if (/\b(undelivered|delivery attempt|ndr|delivery exception|consignee unavailable|address issue|refused)\b/.test(value)) return "exception";
  if (/\b(picked up|pickup done|pickup complete|collected|shipment picked)\b/.test(value)) return "picked_up";
  if (/\b(in transit|arrived at|reached|received at|departed|facility|hub|sort center)\b/.test(value)) return "in_transit";
  if (/\b(pending)\b/.test(value)) return "pending";
  if (/\b(not picked|manifest|manifested|booked|shipment created|waybill generated|order placed)\b/.test(value)) return "booked";
  return null;
}

function delhiveryEta(value: unknown): string | null {
  const raw = String(value || "").trim();
  const candidate = raw.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return null;
  const parsed = new Date(candidate + "T00:00:00.000Z");
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === candidate
    ? candidate
    : null;
}

async function saveTrackingSyncState(
  shipment: any,
  state: "not_checked" | "not_configured" | "synced" | "awaiting_scan" | "awb_not_found" | "provider_error",
  message: string,
  syncedAt?: string,
): Promise<void> {
  const patch: Record<string, unknown> = {
    tracking_provider: "delhivery",
    tracking_sync_state: state,
    tracking_sync_message: message || null,
  };
  if (syncedAt) patch.tracking_last_synced_at = syncedAt;
  try {
    await supabaseRest(
      "order_shipments",
      "PATCH",
      { order_id: "eq." + String(shipment.order_id) },
      patch,
      "return=minimal",
    );
    Object.assign(shipment, patch);
  } catch (error) {
    console.warn("[Delhivery tracking] Could not save shipment sync state.", {
      state,
      error: error instanceof Error ? error.name : "unknown",
    });
  }
}

async function syncDelhiveryTracking(shipments: any[], orders: any[]): Promise<void> {
  if (!Array.isArray(shipments) || !shipments.length) return;
  const eligible = shipments.filter(shipment =>
    /delhivery/i.test(String(shipment?.carrier || "")) &&
    /^[0-9]{8,20}$/.test(String(shipment?.awb_number || "").trim()) &&
    !["delivered", "returned"].includes(String(shipment?.tracking_status || "").toLowerCase())
  );
  if (!eligible.length) return;

  const token = (
    Deno.env.get("DELHIVERY_B2C_API_TOKEN") ||
    Deno.env.get("DELHIVERY_API_TOKEN") ||
    ""
  ).trim();
  if (!token) {
    console.warn("[Delhivery tracking] API token is not configured.");
    await Promise.all(eligible.map(shipment =>
      saveTrackingSyncState(shipment, "not_configured", "Delhivery tracking token is not configured.")
    ));
    return;
  }

  const nowMs = Date.now();
  const syncable = eligible.filter(shipment => {
    const lastSync = Date.parse(String(shipment?.tracking_last_synced_at || ""));
    return !Number.isFinite(lastSync) || nowMs - lastSync >= 5 * 60 * 1000;
  });
  if (!syncable.length) return;

  const waybills = [...new Set(syncable.map(row => String(row.awb_number).trim()))].slice(0, 50);
  const url = new URL("https://track.delhivery.com/api/v1/packages/json/");
  url.searchParams.set("waybill", waybills.join(","));
  let payload: any;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: "Token " + token,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      console.warn("[Delhivery tracking] Provider returned a non-success response.", {
        httpStatus: response.status,
      });
      await Promise.all(syncable.map(shipment =>
        saveTrackingSyncState(
          shipment,
          "provider_error",
          response.status === 401 || response.status === 403
            ? "Delhivery rejected the tracking credentials."
            : "Delhivery tracking request failed (HTTP " + response.status + ").",
        )
      ));
      return;
    }
    payload = await response.json();
  } catch (error) {
    console.warn("[Delhivery tracking] Provider request failed.", {
      error: error instanceof Error ? error.name : "unknown",
    });
    await Promise.all(syncable.map(shipment =>
      saveTrackingSyncState(shipment, "provider_error", "Delhivery could not be reached.")
    ));
    return;
  } finally {
    clearTimeout(timeout);
  }

  const providerRows = payload?.ShipmentData ?? payload?.shipmentData ??
    payload?.data?.ShipmentData ?? payload?.data?.shipmentData;
  if (!Array.isArray(providerRows)) {
    console.warn("[Delhivery tracking] Provider response had an unexpected shape.", {
      topLevelKeys: payload && typeof payload === "object" ? Object.keys(payload).slice(0, 12) : [],
    });
    await Promise.all(syncable.map(shipment =>
      saveTrackingSyncState(shipment, "provider_error", "Delhivery returned an unrecognised tracking response.")
    ));
    return;
  }

  const providerByAwb = new Map<string, any>();
  for (const row of providerRows) {
    const shipment = row?.Shipment || row?.shipment || row;
    const awb = String(
      shipment?.AWB || shipment?.Waybill || shipment?.awb || shipment?.waybill ||
      row?.AWB || row?.Waybill || "",
    ).trim();
    if (awb) providerByAwb.set(awb, shipment);
  }

  const orderById = new Map<string, any>(
    orders.map(order => [String(order?.id || ""), order]),
  );
  const syncedAt = new Date().toISOString();

  await Promise.all(syncable.map(async shipmentRow => {
    const awb = String(shipmentRow.awb_number || "").trim();
    const carrierShipment = providerByAwb.get(awb);
    if (!carrierShipment) {
      await saveTrackingSyncState(
        shipmentRow,
        "awb_not_found",
        "Delhivery has not returned this AWB. It may not be registered or scanned yet.",
        syncedAt,
      );
      return;
    }

    const statusValue = carrierShipment?.Status ?? carrierShipment?.status;
    const carrierStatus = statusValue && typeof statusValue === "object" ? statusValue : {};
    const rawStatus = String(
      typeof statusValue === "string"
        ? statusValue
        : carrierStatus.Status || carrierStatus.status || "",
    );
    const instructions = String(
      carrierStatus.Instructions || carrierStatus.instructions ||
      carrierShipment?.Instructions || carrierShipment?.instructions || "",
    );
    const statusText = (rawStatus + " " + instructions).toLowerCase();
    const isUnknownAwb = /not found|invalid (awb|waybill)|unknown waybill|does not exist/.test(statusText);
    const mappedStatus = isUnknownAwb ? null : mapDelhiveryStatus(rawStatus, instructions);
    const statusAt = parseDelhiveryTimestamp(
      carrierStatus.StatusDateTime || carrierStatus.statusDateTime ||
      carrierStatus.status_datetime,
    );
    const scanRows = Array.isArray(carrierShipment?.Scans)
      ? carrierShipment.Scans
      : Array.isArray(carrierShipment?.scans) ? carrierShipment.scans : [];
    const latestScan = scanRows
      .map((scan: any) => scan?.ScanDetail || scan?.scanDetail || scan || {})
      .map((scan: any) => ({
        at: parseDelhiveryTimestamp(
          scan.ScanDateTime || scan["Scan DateTime"] || scan["SL Date"] ||
          scan.ScanDate || scan.scanDateTime || scan.scanDate,
        ),
        description: String(scan.Instructions || scan.Scan || scan.instructions || scan.scan || ""),
        location: String(scan.Location || scan.City || scan.location || scan.city || ""),
      }))
      .filter((scan: any) => scan.at)
      .sort((a: any, b: any) => Date.parse(b.at) - Date.parse(a.at))[0];

    const eventAt = statusAt || latestScan?.at || shipmentRow.tracking_last_event_at || null;
    const eventDescription = instructions || latestScan?.description || rawStatus;
    const eventLocation = String(
      carrierStatus.StatusLocation || carrierStatus.statusLocation ||
      latestScan?.location || "",
    );
    const eta = delhiveryEta(
      carrierShipment?.ExpectedDeliveryDate ||
      carrierShipment?.["Expected Delivery Date"] ||
      carrierShipment?.EDD || carrierShipment?.expectedDeliveryDate,
    );
    const hasCarrierScan = Boolean(rawStatus || instructions || latestScan);
    const nextSyncState = isUnknownAwb
      ? "awb_not_found"
      : hasCarrierScan ? "synced" : "awaiting_scan";
    const patch: Record<string, unknown> = {
      tracking_provider: "delhivery",
      tracking_sync_state: nextSyncState,
      tracking_sync_message: isUnknownAwb
        ? "Delhivery has not registered this AWB."
        : hasCarrierScan ? null : "Delhivery has returned the AWB but no scan event yet.",
      tracking_last_synced_at: syncedAt,
    };
    if (rawStatus) patch.tracking_provider_status = rawStatus.slice(0, 120);
    if (eventAt) patch.tracking_last_event_at = eventAt;
    if (eventDescription) patch.tracking_last_event_description = eventDescription.slice(0, 240);
    if (eventLocation) patch.tracking_last_event_location = eventLocation.slice(0, 120);
    if (eta) patch.estimated_delivery_date = eta;
    if (mappedStatus) {
      patch.tracking_status = mappedStatus;
      patch.tracking_updated_at = eventAt || syncedAt;
    }

    try {
      await supabaseRest(
        "order_shipments",
        "PATCH",
        { order_id: "eq." + String(shipmentRow.order_id) },
        patch,
        "return=minimal",
      );
      Object.assign(shipmentRow, patch);
      if (mappedStatus) {
        const order = orderById.get(String(shipmentRow.order_id));
        const currentOrderStatus = String(order?.order_status || "").toLowerCase();
        if (order && !["cancelled", "refunded"].includes(currentOrderStatus)) {
          const nextOrderStatus = mappedStatus === "delivered"
            ? "delivered"
            : ["picked_up", "in_transit", "out_for_delivery"].includes(mappedStatus)
              ? "dispatched"
              : null;
          if (nextOrderStatus && currentOrderStatus !== nextOrderStatus) {
            await supabaseRest(
              "orders",
              "PATCH",
              { id: "eq." + String(shipmentRow.order_id) },
              { order_status: nextOrderStatus, updated_at: syncedAt },
              "return=minimal",
            );
            order.order_status = nextOrderStatus;
          }
        }
      }
    } catch (error) {
      console.warn("[Delhivery tracking] Could not persist carrier status.", {
        error: error instanceof Error ? error.name : "unknown",
      });
    }
  }));
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (!allowedOrigin(origin, runtimeMode())) return new Response("Origin not allowed", { status: 403 });
    return jsonResponse(req, { ok: true });
  }
  if (req.method !== "POST") return jsonResponse(req, { ok: false, code: "method_not_allowed" }, 405);
  if (!allowedOrigin(origin, runtimeMode())) return jsonResponse(req, { ok: false, code: "origin_not_allowed" }, 403);

  try {
    const userId = await optionalUserId(req);
    if (!userId) return jsonResponse(req, { ok: false, code: "authentication_required" }, 401);

    let orders: any[];
    try {
      orders = await loadOrders(userId, true);
    } catch {
      // This endpoint can be deployed before the optional payment-failure columns;
      // after the migration arrives the richer result is returned automatically.
      orders = await loadOrders(userId, false);
    }
    if (!Array.isArray(orders)) throw new Error("Account orders response was not an array.");
    if (!orders.length) return jsonResponse(req, { ok: true, orders: [] });

    // Refresh only the five most recent pending orders. A failed provider query
    // must not break order history, and only orders already scoped to this
    // authenticated user can be reconciled here.
    const pendingOrders = orders
      .filter(order => String(order?.payment_status || "").toLowerCase() === "pending" && order?.gateway_order_id)
      .slice(0, 5);
    await Promise.all(pendingOrders.map(async order => {
      try {
        await reconcileCashfreeOrder(String(order.gateway_order_id));
      } catch {
        // Keep showing the last stored status if Cashfree or its configuration
        // cannot be reached. The payment verifier/webhook can reconcile later.
      }
    }));

    // Read the changed statuses and optional bank-decline reason back from storage.
    try {
      orders = await loadOrders(userId, true);
    } catch {
      orders = await loadOrders(userId, false);
    }
    if (!Array.isArray(orders)) throw new Error("Account order refresh response was not an array.");

    const orderIds = orders.map(order => String(order?.id || "")).filter(id => /^[0-9a-f-]{36}$/i.test(id));
    const items = orderIds.length
      ? await supabaseRest("order_items", "GET", {
          select: "order_id,part_number,product_name,brand,hsn_code,hsn_description,hsn_classification_status,hsn_confidence,quantity,unit_price,line_total",
          order_id: "in.(" + orderIds.join(",") + ")",
          limit: "1000",
        })
      : [];
    let invoiceRows = orderIds.length
      ? await supabaseRest("gst_invoices", "GET", {
          select: "order_id,invoice_number,invoice_status",
          order_id: "in.(" + orderIds.join(",") + ")",
          limit: "20",
        })
      : [];
    if (Deno.env.get("GST_INVOICE_ISSUANCE_ENABLED") === "true") {
      const issuedOrderIds = new Set(
        (Array.isArray(invoiceRows) ? invoiceRows : [])
          .filter(invoice => invoice.invoice_status === "issued")
          .map(invoice => String(invoice.order_id)),
      );
      const retryOrders = orders
        .filter(order => String(order.payment_status || "") === "paid" &&
          order.gateway_order_id && !issuedOrderIds.has(String(order.id)))
        .slice(0, 5);
      await Promise.all(retryOrders.map(order =>
        attemptGstInvoiceIssue(String(order.gateway_order_id)).catch(() => "pending")
      ));
      if (retryOrders.length) {
        invoiceRows = await supabaseRest("gst_invoices", "GET", {
          select: "order_id,invoice_number,invoice_status",
          order_id: "in.(" + orderIds.join(",") + ")",
          limit: "20",
        });
      }
    }
    const [freightRows, shipmentRows] = orderIds.length
      ? await Promise.all([
          supabaseRest("freight_quotes", "GET", {
            select: "id,order_id,quote_number,status,amount,valid_until,carrier,delivery_estimate",
            order_id: "in.(" + orderIds.join(",") + ")",
            limit: "20",
          }),
          supabaseRest("order_shipments", "GET", {
            select: "order_id,carrier,awb_number,tracking_url,tracking_status,estimated_delivery_date,tracking_updated_at,tracking_provider,tracking_provider_status,tracking_sync_state,tracking_sync_message,tracking_last_synced_at,tracking_last_event_at,tracking_last_event_description,tracking_last_event_location,product_invoice_number,product_invoice_uploaded_at,carrier_invoice_uploaded_at",
            order_id: "in.(" + orderIds.join(",") + ")",
            limit: "20",
          }),
        ])
      : [[], []];
    await syncDelhiveryTracking(Array.isArray(shipmentRows) ? shipmentRows : [], orders);
    const freightByOrder = new Map<string, any>();
    const shipmentByOrder = new Map<string, any>();
    for (const freight of Array.isArray(freightRows) ? freightRows : []) {
      freightByOrder.set(String(freight.order_id), freight);
    }
    for (const shipment of Array.isArray(shipmentRows) ? shipmentRows : []) {
      shipmentByOrder.set(String(shipment.order_id), shipment);
    }
    const invoicesByOrder = new Map<string, any>();
    for (const invoice of Array.isArray(invoiceRows) ? invoiceRows : []) {
      invoicesByOrder.set(String(invoice.order_id), invoice);
    }
    const itemsByOrder = new Map<string, any[]>();
    for (const item of Array.isArray(items) ? items : []) {
      const key = String(item?.order_id || "");
      if (!itemsByOrder.has(key)) itemsByOrder.set(key, []);
      itemsByOrder.get(key)!.push({
        part_number: item.part_number || null,
        product_name: String(item.product_name || ""),
        brand: item.brand || null,
        hsn_code: item.hsn_code || null,
        hsn_description: item.hsn_description || null,
        hsn_classification_status: item.hsn_classification_status || null,
        hsn_confidence: item.hsn_confidence || null,
        quantity: Number(item.quantity) || 0,
        unit_price: Number(item.unit_price) || 0,
        line_total: Number(item.line_total) || 0,
      });
    }

    const result = orders.map(order => ({
      order_id: String(order.id || ""),
      order_number: String(order.order_number || ""),
      gateway_order_id: String(order.gateway_order_id || ""),
      created_at: order.created_at,
      currency: String(order.currency || "INR"),
      subtotal: Number(order.subtotal) || 0,
      product_paid_amount: Number(order.product_paid_amount) || Number(order.subtotal) || 0,
      shipping_amount: Number(order.shipping_amount) || 0,
      total_amount: Number(order.total_amount) || 0,
      fulfillment_method: String(order.fulfillment_method || "delivery"),
      payment_status: String(order.payment_status || "pending"),
      order_status: String(order.order_status || "awaiting_payment"),
      cashfree_order_status: String(order.cashfree_order_status || ""),
      paid_at: order.paid_at || null,
      updated_at: order.updated_at || null,
      payment_failure_code: order.payment_failure_code || null,
      payment_failure_reason: order.payment_failure_reason || null,
      invoice_status: invoicesByOrder.get(String(order.id))?.invoice_status ||
        (Deno.env.get("GST_INVOICE_ISSUANCE_ENABLED") === "true" &&
         String(order.payment_status || "") === "paid" ? "pending" : null),
      invoice_number: invoicesByOrder.get(String(order.id))?.invoice_number || null,
      freight_quote_id: freightByOrder.get(String(order.id))?.id || null,
      freight_quote_number: freightByOrder.get(String(order.id))?.quote_number || null,
      freight_status: freightByOrder.get(String(order.id))?.status || null,
      freight_amount: Number(freightByOrder.get(String(order.id))?.amount) || 0,
      freight_valid_until: freightByOrder.get(String(order.id))?.valid_until || null,
      freight_carrier: freightByOrder.get(String(order.id))?.carrier || null,
      freight_delivery_estimate: freightByOrder.get(String(order.id))?.delivery_estimate || null,
      tracking_carrier: shipmentByOrder.get(String(order.id))?.carrier || null,
      awb_number: shipmentByOrder.get(String(order.id))?.awb_number || null,
      tracking_url: shipmentByOrder.get(String(order.id))?.tracking_url || null,
      tracking_status: shipmentByOrder.get(String(order.id))?.tracking_status || null,
      estimated_delivery_date: shipmentByOrder.get(String(order.id))?.estimated_delivery_date || null,
      tracking_updated_at: shipmentByOrder.get(String(order.id))?.tracking_updated_at || null,
      tracking_provider: shipmentByOrder.get(String(order.id))?.tracking_provider || null,
      tracking_provider_status: shipmentByOrder.get(String(order.id))?.tracking_provider_status || null,
      tracking_sync_state: shipmentByOrder.get(String(order.id))?.tracking_sync_state || "not_checked",
      tracking_sync_message: shipmentByOrder.get(String(order.id))?.tracking_sync_message || null,
      tracking_last_synced_at: shipmentByOrder.get(String(order.id))?.tracking_last_synced_at || null,
      tracking_last_event_at: shipmentByOrder.get(String(order.id))?.tracking_last_event_at || null,
      tracking_last_event_description: shipmentByOrder.get(String(order.id))?.tracking_last_event_description || null,
      tracking_last_event_location: shipmentByOrder.get(String(order.id))?.tracking_last_event_location || null,
      product_invoice_available: Boolean(shipmentByOrder.get(String(order.id))?.product_invoice_uploaded_at),
      product_invoice_number: shipmentByOrder.get(String(order.id))?.product_invoice_number || null,
      carrier_invoice_available: Boolean(shipmentByOrder.get(String(order.id))?.carrier_invoice_uploaded_at),
      items: itemsByOrder.get(String(order.id)) || [],
    }));
    return jsonResponse(req, { ok: true, orders: result });
  } catch {
    console.error("[Account orders] Could not load authenticated order history.");
    return jsonResponse(req, { ok: false, code: "account_orders_unavailable" }, 503);
  }
});
