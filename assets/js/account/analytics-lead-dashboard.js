(() => {
  "use strict";

  const root = document.getElementById("lead-dashboard");
  if (!root) return;

  const $ = selector => root.querySelector(selector);
  const statusNode = $("#dashboard-status");
  const leadsBody = $("#leads-body");
  const funnelBody = $("#funnel-body");
  const contactIntentMetrics = $("#contact-intent-metrics");
  const contactIntentBody = $("#contact-intent-body");
  const outcomePanel = $("#outcome-panel");
  const manualForm = $("#manual-lead-form");
  const freightOrdersBody = $("#freight-orders-body");
  const freightQuoteForm = $("#freight-quote-form");
  const freightQuoteStatus = $("#freight-quote-status");
  const freightQuoteLinks = $("#freight-quote-links");
  const trackingBody = $("#order-tracking-body");
  const shipmentForm = $("#shipment-form");
  const trackingSearch = $("#order-tracking-search");
  const shipmentDocumentStatus = $("#shipment-document-status");
  let selectedLead = null;
  let selectedFreightOrder = null;
  let selectedTrackingOrder = null;
  let trackingOrders = [];
  let nativeGstInvoiceIssuanceEnabled = false;
  let tesseractPromise = null;
  let lastLoadedLeads = [];

  function status(message, kind = "") {
    statusNode.textContent = message || "";
    statusNode.className = "notice" + (kind ? " " + kind : "");
  }

  function el(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (className) node.className = className;
    return node;
  }

  function button(text, className, onClick) {
    const node = el("button", text, className || "button");
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function formatINR(value) {
    const amount = Number(value);
    return Number.isFinite(amount)
      ? new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount)
      : "—";
  }

  function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? "—"
      : new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function pretty(value) {
    const source = String(value || "unknown").replace(/_/g, " ");
    return source.charAt(0).toUpperCase() + source.slice(1);
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  async function rpc(name, args) {
    if (typeof supabaseClient === "undefined" || !supabaseClient?.rpc) {
      throw new Error("The Supabase client is unavailable.");
    }
    const { data, error } = await supabaseClient.rpc(name, args);
    if (error) throw error;
    return data;
  }

  function selectedFilters() {
    return {
      p_from: $("#filter-from").value || null,
      p_to: $("#filter-to").value || null,
      p_status: $("#filter-status").value || null,
      p_channel: $("#filter-channel").value || null,
      p_query: $("#filter-query").value.trim() || null
    };
  }

  function total(rows, key) {
    return (rows || []).reduce((sum, row) => sum + (Number(row[key]) || 0), 0);
  }

  function renderMetrics(rows) {
    const enquiries = total(rows, "enquiries_received");
    const quotations = total(rows, "quotations_sent");
    const accepted = total(rows, "quotations_accepted");
    const won = total(rows, "orders_won");
    const percent = (numerator, denominator) => denominator ? (100 * numerator / denominator).toFixed(2) + "%" : "—";
    const values = [
      ["Enquiries received", enquiries],
      ["Quotations sent", quotations],
      ["Quotations accepted", accepted],
      ["Orders won", won],
      ["Enquiry → order", percent(won, enquiries)],
      ["Won order value", formatINR(total(rows, "won_order_value_inr"))]
    ];
    const container = $("#metric-grid");
    clear(container);
    for (const [label, value] of values) {
      const card = el("div", undefined, "metric");
      card.append(el("span", label, "metric-label"), el("strong", value, "metric-value"));
      container.appendChild(card);
    }
  }

  function renderContactIntentAnalytics(summaryRows, events, loadError) {
    const summary = Array.isArray(summaryRows) ? summaryRows[0] : null;
    clear(contactIntentMetrics);
    const metrics = [
      ["Email link clicks", Number(summary?.email_clicks) || 0],
      ["Phone link clicks", Number(summary?.phone_clicks) || 0],
      ["Unique visitors", Number(summary?.unique_visitors) || 0],
      ["Linked enquiries", Number(summary?.linked_leads) || 0]
    ];
    for (const [label, value] of metrics) {
      const card = el("div", undefined, "metric");
      card.append(el("span", label, "metric-label"), el("strong", value, "metric-value"));
      contactIntentMetrics.appendChild(card);
    }

    clear(contactIntentBody);
    if (loadError) {
      const tr = el("tr");
      const td = el("td", "Contact intent analytics are temporarily unavailable. Refresh after the analytics service is restored.", "empty-cell");
      td.colSpan = 6;
      tr.appendChild(td);
      contactIntentBody.appendChild(tr);
      return;
    }
    if (!Array.isArray(events) || !events.length) {
      const tr = el("tr");
      const td = el("td", "No email or phone link clicks recorded in this date range.", "empty-cell");
      td.colSpan = 6;
      tr.appendChild(td);
      contactIntentBody.appendChild(tr);
      return;
    }

    for (const event of events) {
      const tr = el("tr");
      const contactLabel = event.contact_type === "email" ? "Email link clicked" : "Phone link clicked";
      tr.appendChild(el("td", formatDate(event.clicked_at)));
      tr.appendChild(el("td", contactLabel));
      tr.appendChild(el("td", event.page_path || "—", "reference-cell"));
      tr.appendChild(el("td", [event.source, event.medium].filter(Boolean).join(" / ") || pretty(event.first_touch_channel)));
      tr.appendChild(el("td", event.campaign || "—"));
      const leadText = event.lead_reference
        ? event.lead_reference + (event.lead_status ? " · " + pretty(event.lead_status) : "")
        : "No enquiry linked";
      tr.appendChild(el("td", leadText));
      contactIntentBody.appendChild(tr);
    }
  }

  function renderFunnel(rows) {
    clear(funnelBody);
    if (!rows?.length) {
      const tr = el("tr");
      const td = el("td", "No enquiries in the selected date range.", "empty-cell");
      td.colSpan = 10;
      tr.appendChild(td);
      funnelBody.appendChild(tr);
      return;
    }
    for (const row of rows) {
      const tr = document.createElement("tr");
      const sent = Number(row.quotations_sent) || 0;
      const accepted = Number(row.quotations_accepted) || 0;
      const won = Number(row.orders_won) || 0;
      const percent = (numerator, denominator) => denominator ? (100 * numerator / denominator).toFixed(2) + "%" : "—";
      const values = [
        pretty(row.first_touch_channel),
        [row.first_touch_source, row.first_touch_medium].filter(Boolean).join(" / ") || "—",
        row.first_touch_campaign || "—",
        pretty(row.last_touch_channel),
        Number(row.enquiries_received) || 0,
        sent,
        accepted,
        won,
        Number(row.leads_lost) || 0,
        Number(row.awaiting_quote) || 0,
        percent(accepted, sent),
        (Number(row.enquiry_to_order_rate_percent || 0)).toFixed(2) + "%",
        formatINR(row.won_order_value_inr)
      ];
      for (const value of values) tr.appendChild(el("td", value));
      funnelBody.appendChild(tr);
    }
  }

  function renderLeads(rows) {
    lastLoadedLeads = Array.isArray(rows) ? rows : [];
    clear(leadsBody);
    if (!lastLoadedLeads.length) {
      const tr = el("tr");
      const td = el("td", "No leads match these filters.", "empty-cell");
      td.colSpan = 7;
      tr.appendChild(td);
      leadsBody.appendChild(tr);
      return;
    }

    for (const lead of lastLoadedLeads) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", lead.lead_reference || "—", "reference-cell"));
      tr.appendChild(el("td", lead.customer_name || "—"));
      tr.appendChild(el("td", lead.customer_phone || lead.customer_email || "—"));
      tr.appendChild(el("td", pretty(lead.first_touch_channel || lead.source_channel)));
      tr.appendChild(el("td", pretty(lead.status), "status-cell status-" + String(lead.status || "received")));
      tr.appendChild(el("td", formatDate(lead.created_at)));
      const actionCell = el("td");
      actionCell.appendChild(button(selectedLead?.lead_id === lead.lead_id ? "Selected" : "Manage", "button small", () => selectLead(lead)));
      tr.appendChild(actionCell);
      leadsBody.appendChild(tr);
    }

    if (selectedLead) {
      const current = lastLoadedLeads.find(lead => lead.lead_id === selectedLead.lead_id);
      if (current) selectLead(current, false);
      else closeOutcome();
    }
  }

  function selectLead(lead, scroll = true) {
    selectedLead = lead;
    outcomePanel.hidden = false;
    $("#selected-reference").textContent = lead.lead_reference + " · " + (lead.customer_name || "Customer name not recorded");
    $("#selected-details").textContent = [
      lead.customer_phone ? "Phone: " + lead.customer_phone : "",
      lead.customer_email ? "Email: " + lead.customer_email : "",
      lead.company ? "Company: " + lead.company : "",
      "Source: " + [pretty(lead.first_touch_channel), lead.first_touch_source, lead.first_touch_medium, lead.first_touch_campaign].filter(Boolean).join(" / "),
      lead.lead_details || ""
    ].filter(Boolean).join("\n");

    $("#outcome-status").value = lead.status || "received";
    $("#quote-reference").value = lead.quote_reference || "";
    $("#order-reference").value = lead.order_reference || "";
    $("#order-value").value = lead.order_value === null || lead.order_value === undefined ? "" : String(lead.order_value);
    $("#internal-note").value = lead.internal_note || "";
    $("#order-reference").required = $("#outcome-status").value === "won";
    $("#order-value").required = $("#outcome-status").value === "won";
    if (scroll) outcomePanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function closeOutcome() {
    selectedLead = null;
    outcomePanel.hidden = true;
  }

  function renderFreightOrders(orders) {
    if (!freightOrdersBody) return;
    clear(freightOrdersBody);
    if (!Array.isArray(orders) || !orders.length) {
      const tr = el("tr");
      const td = el("td", "No delivery orders are currently waiting for a freight quotation.", "empty-cell");
      td.colSpan = 6;
      tr.appendChild(td);
      freightOrdersBody.appendChild(tr);
      return;
    }
    for (const order of orders) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", order.order_number || "—", "reference-cell"));
      tr.appendChild(el("td", [order.customer_name, order.customer_phone].filter(Boolean).join(" · ") || "—"));
      tr.appendChild(el("td", [order.postal_code, order.city, order.state].filter(Boolean).join(", ") || "—"));
      tr.appendChild(el("td", formatINR(order.subtotal)));
      tr.appendChild(el("td", pretty(order.order_status)));
      const action = el("td");
      const paymentSessionActive = order.quote?.status === "payment_pending" &&
        Date.parse(String(order.quote.payment_session_expires_at || "")) > Date.now();
      const choose = button(
        paymentSessionActive ? "Payment session active" : order.quote ? "Revise quotation" : "Prepare quotation",
        "button small",
        () => selectFreightOrder(order)
      );
      choose.disabled = paymentSessionActive;
      action.appendChild(choose);
      tr.appendChild(action);
      freightOrdersBody.appendChild(tr);
    }
  }

  function selectFreightOrder(order) {
    selectedFreightOrder = order;
    if (!freightQuoteForm) return;
    freightQuoteForm.hidden = false;
    $("#freight-selected-order").textContent =
      "Delivery quotation · " + String(order.order_number || "Order");
    freightQuoteForm.dataset.orderId = String(order.order_id || "");
    freightQuoteForm.dataset.estimatePath = String(order.estimate_storage_path || "");
    const existing = order.quote || {};
    $("#freight-amount").value = existing.amount ? String(existing.amount) :
      (order.estimate_detected_amount ? String(order.estimate_detected_amount) : "");
    $("#freight-weight").value = existing.chargeable_weight_g ? String(existing.chargeable_weight_g) : "";
    $("#freight-length").value = existing.package_length_cm ? String(existing.package_length_cm) : "";
    $("#freight-width").value = existing.package_width_cm ? String(existing.package_width_cm) : "";
    $("#freight-height").value = existing.package_height_cm ? String(existing.package_height_cm) : "";
    $("#freight-carrier").value = existing.carrier || "";
    $("#freight-service").value = existing.service_level || "";
    $("#freight-estimate").value = existing.delivery_estimate || "";
    $("#freight-notes").value = existing.quote_notes || "";
    $("#freight-amount-confirmed").checked = false;
    $("#freight-estimate-file").value = "";
    $("#freight-estimate-ocr-status").textContent = freightQuoteForm.dataset.estimatePath
      ? "An estimate screenshot is already attached to this order. Verify the amount before creating a new payment link."
      : "Upload the courier estimate screenshot first. The detected amount must be checked before creating a payment link.";
    if (freightQuoteStatus) {
      freightQuoteStatus.hidden = true;
      freightQuoteStatus.textContent = "";
      freightQuoteStatus.className = "notice";
    }
    if (freightQuoteLinks) {
      freightQuoteLinks.hidden = true;
      clear(freightQuoteLinks);
    }
    freightQuoteForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function loadFreightOrders() {
    if (!freightOrdersBody || typeof supabaseClient === "undefined") return;
    try {
      const { data, error } = await supabaseClient.functions.invoke("freight-quote", {
        body: { action: "list_orders" }
      });
      if (error || !data?.ok || !Array.isArray(data.orders)) {
        throw error || new Error(data?.message || "Delivery quotation queue is unavailable.");
      }
      renderFreightOrders(data.orders);
    } catch (error) {
      const tr = el("tr");
      const td = el("td", "Delivery quotation queue is unavailable. Refresh after confirming staff permissions.", "empty-cell");
      td.colSpan = 6;
      tr.appendChild(td);
      clear(freightOrdersBody);
      freightOrdersBody.appendChild(tr);
      SouviksErrors?.log("[Souviks Freight Dashboard] Could not load delivery orders.", error, "warn");
    }
  }

  async function handleFreightQuote(event) {
    event.preventDefault();
    if (!selectedFreightOrder || !freightQuoteForm) return;
    const submit = $("#freight-create-quote");
    submit.disabled = true;
    if (freightQuoteStatus) {
      freightQuoteStatus.hidden = false;
      freightQuoteStatus.className = "notice";
      freightQuoteStatus.textContent = "Creating secure freight quotation…";
    }
    if (freightQuoteLinks) {
      freightQuoteLinks.hidden = true;
      clear(freightQuoteLinks);
    }
    if (!freightQuoteForm.dataset.estimatePath) {
      if (freightQuoteStatus) {
        freightQuoteStatus.hidden = false;
        freightQuoteStatus.className = "notice error";
        freightQuoteStatus.textContent = "Upload the courier estimate screenshot before creating the payment link.";
      }
      submit.disabled = false;
      return;
    }
    if (!$("#freight-amount-confirmed").checked) {
      if (freightQuoteStatus) {
        freightQuoteStatus.hidden = false;
        freightQuoteStatus.className = "notice error";
        freightQuoteStatus.textContent = "Confirm that the amount matches the uploaded estimate screenshot.";
      }
      submit.disabled = false;
      return;
    }
    const body = {
      action: "create_quote",
      order_id: freightQuoteForm.dataset.orderId,
      amount_confirmed: true,
      amount: Number($("#freight-amount").value),
      chargeable_weight_g: Number($("#freight-weight").value),
      length_cm: $("#freight-length").value || null,
      width_cm: $("#freight-width").value || null,
      height_cm: $("#freight-height").value || null,
      carrier: $("#freight-carrier").value.trim(),
      service_level: $("#freight-service").value.trim() || null,
      delivery_estimate: $("#freight-estimate").value.trim() || null,
      quote_notes: $("#freight-notes").value.trim() || null
    };
    try {
      const { data, error } = await supabaseClient.functions.invoke("freight-quote", { body });
      if (error || !data?.ok || !data.payment_url) {
        throw error || new Error(data?.message || "Freight quotation could not be created.");
      }
      if (freightQuoteStatus) {
        freightQuoteStatus.className = "notice success";
        freightQuoteStatus.textContent =
          "Quotation " + data.quote_number + " created for " + formatINR(data.amount) +
          ". It is valid until " + formatDate(data.valid_until) + ".";
      }
      const addLink = (label, href) => {
        if (!href) return;
        const link = el("a", label, "button secondary");
        link.href = href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        freightQuoteLinks.appendChild(link);
      };
      addLink("Open WhatsApp message", data.whatsapp_url);
      addLink("Open email draft", data.email_url);
      addLink("Open customer payment link", data.payment_url);
      freightQuoteLinks.hidden = false;
      await loadFreightOrders();
    } catch (error) {
      if (freightQuoteStatus) {
        freightQuoteStatus.className = "notice error";
        freightQuoteStatus.textContent = "Quotation failed: " + String(error?.message || error).slice(0, 240);
      }
    } finally {
      submit.disabled = false;
    }
  }


  async function loadTesseract() {
    if (window.Tesseract) return window.Tesseract;
    if (!tesseractPromise) {
      tesseractPromise = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
        script.async = true;
        script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error("OCR library did not initialize."));
        script.onerror = () => reject(new Error("OCR library could not be loaded. Check the connection and retry."));
        document.head.appendChild(script);
      });
    }
    return await tesseractPromise;
  }

  function parseEstimateAmount(ocrText) {
    const lines = String(ocrText || "").split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const ranked = [];
    const amountPattern = /(?:₹|INR\s*|Rs\.?\s*)?((?:\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})*,\d{3}|\d+)(?:\.\d{1,2})?)/gi;
    lines.forEach((line, index) => {
      if (!/(grand\s*total|total\s*payable|amount\s*payable|net\s*payable|total\s*charges|estimated\s*total|total\s*amount|total)/i.test(line)) return;
      const matches = [...line.matchAll(amountPattern)];
      const raw = matches.length ? matches[matches.length - 1][1] : "";
      const amount = Number(String(raw).replace(/,/g, ""));
      if (Number.isFinite(amount) && amount > 0 && amount <= 1000000) {
        const lower = line.toLowerCase();
        const score = /grand\s*total|total\s*payable|amount\s*payable|net\s*payable/.test(lower) ? 5 :
          /total\s*charges|estimated\s*total|total\s*amount/.test(lower) ? 4 : 2;
        ranked.push({ amount: Math.round(amount * 100) / 100, line, score, index });
      }
      if (!matches.length && lines[index + 1]) {
        const next = [...lines[index + 1].matchAll(amountPattern)];
        const rawNext = next.length ? next[next.length - 1][1] : "";
        const nextAmount = Number(String(rawNext).replace(/,/g, ""));
        if (Number.isFinite(nextAmount) && nextAmount > 0 && nextAmount <= 1000000) {
          ranked.push({ amount: Math.round(nextAmount * 100) / 100, line: line + " " + lines[index + 1], score: 1, index });
        }
      }
    });
    ranked.sort((a, b) => b.score - a.score || b.index - a.index);
    return ranked[0] || null;
  }

  async function uploadPrivateOrderDocument(orderId, documentType, file, extra = {}) {
    const { data: upload, error: uploadError } = await supabaseClient.functions.invoke("freight-quote", {
      body: {
        action: "create_document_upload",
        order_id: orderId,
        document_type: documentType,
        content_type: file.type,
        file_size: file.size,
      }
    });
    if (uploadError || !upload?.ok || !upload.path || !upload.token) {
      throw uploadError || new Error(upload?.message || "A private upload URL could not be created.");
    }
    const { error: storageError } = await supabaseClient.storage
      .from(upload.bucket)
      .uploadToSignedUrl(upload.path, upload.token, file, {
        contentType: file.type,
        cacheControl: "3600",
      });
    if (storageError) throw storageError;
    const { data: attached, error: attachError } = await supabaseClient.functions.invoke("freight-quote", {
      body: {
        action: "attach_document",
        order_id: orderId,
        document_type: documentType,
        path: upload.path,
        ...extra,
      }
    });
    if (attachError || !attached?.ok) {
      throw attachError || new Error(attached?.message || "The uploaded document could not be attached to the order.");
    }
    return upload.path;
  }

  async function handleEstimateScreenshot() {
    if (!selectedFreightOrder || !freightQuoteForm) return;
    const file = $("#freight-estimate-file").files?.[0];
    const state = $("#freight-estimate-ocr-status");
    const buttonNode = $("#freight-read-estimate");
    if (!file) {
      state.textContent = "Select a JPG, PNG or WebP estimate screenshot first.";
      return;
    }
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10 * 1024 * 1024) {
      state.textContent = "Choose a JPG, PNG or WebP image no larger than 10 MB.";
      return;
    }
    buttonNode.disabled = true;
    state.textContent = "Reading the screenshot locally…";
    let ocrText = "";
    let candidate = null;
    let worker = null;
    try {
      const tesseract = await loadTesseract();
      worker = await tesseract.createWorker("eng", 1, {
        logger: event => {
          if (event.status === "recognizing text" && Number.isFinite(event.progress)) {
            state.textContent = "Reading screenshot: " + Math.round(event.progress * 100) + "%";
          }
        },
      });
      const result = await worker.recognize(file);
      ocrText = String(result?.data?.text || "").slice(0, 4000);
      candidate = parseEstimateAmount(ocrText);
    } catch (error) {
      SouviksErrors?.log("[Souviks Freight Dashboard] Estimate OCR unavailable.", error, "warn");
      state.textContent = "OCR could not read the screenshot. The image will still be uploaded; enter and verify the amount manually.";
    } finally {
      if (worker) {
        try { await worker.terminate(); } catch { /* worker cleanup only */ }
      }
    }

    try {
      state.textContent = "Uploading the estimate screenshot to private order storage…";
      const path = await uploadPrivateOrderDocument(
        String(selectedFreightOrder.order_id),
        "estimate",
        file,
        { ocr_text: ocrText, detected_amount: candidate?.amount ?? null }
      );
      freightQuoteForm.dataset.estimatePath = path;
      if (candidate) {
        $("#freight-amount").value = String(candidate.amount);
        state.textContent = "OCR detected " + formatINR(candidate.amount) + " from: “" + candidate.line.slice(0, 220) +
          "”. Check the original screenshot and tick the confirmation box before creating the Cashfree payment link.";
      } else {
        state.textContent = "Screenshot uploaded. No reliable total was detected; enter the exact amount manually and verify it against the original estimate.";
      }
      $("#freight-amount-confirmed").checked = false;
      await loadTrackingOrders();
    } catch (error) {
      state.textContent = "Estimate upload failed: " + String(error?.message || error).slice(0, 220);
    } finally {
      buttonNode.disabled = false;
    }
  }

  function renderTrackingOrders(rows) {
    if (!trackingBody) return;
    clear(trackingBody);
    const query = String(trackingSearch?.value || "").trim().toLowerCase();
    const filtered = (rows || []).filter(order => !query ||
      [order.order_number, order.customer_name, order.customer_phone, order.awb_number, order.city, order.state, order.postal_code]
        .some(value => String(value || "").toLowerCase().includes(query)));
    if (!filtered.length) {
      const tr = el("tr");
      const td = el("td", "No orders match this search.", "empty-cell");
      td.colSpan = 10;
      tr.appendChild(td);
      trackingBody.appendChild(tr);
      return;
    }
    for (const order of filtered) {
      const tr = document.createElement("tr");
      tr.appendChild(el("td", (order.order_number || "—") + " · " + formatDate(order.created_at)));
      tr.appendChild(el("td", [order.customer_name, order.customer_phone].filter(Boolean).join(" · ") || "—"));
      tr.appendChild(el("td", [order.postal_code, order.city, order.state].filter(Boolean).join(", ") || "—"));
      tr.appendChild(el("td", formatINR(order.product_paid_amount) + " · " + pretty(order.payment_status)));
      tr.appendChild(el("td", order.freight_status ? formatINR(order.freight_amount) + " · " + pretty(order.freight_status) : "Not quoted"));
      tr.appendChild(el("td", [order.carrier, order.awb_number].filter(Boolean).join(" · ") || "Not assigned"));
      tr.appendChild(el("td", pretty(order.tracking_status || "pending")));
      tr.appendChild(el("td", order.product_invoice_available
        ? "Uploaded" + (order.product_invoice_number ? " · " + order.product_invoice_number : "")
        : (order.payment_status !== "paid" ? "After product payment" :
          (order.fulfillment_method === "delivery" && order.freight_status !== "paid" ? "After freight payment" : "Awaiting upload"))));
      tr.appendChild(el("td", order.carrier_invoice_available ? "Uploaded" :
        (order.freight_status === "paid" ? "Awaiting upload" : "After freight payment")));
      const action = el("td");
      const edit = button("Manage", "button small", () => selectTrackingOrder(order));
      action.appendChild(edit);
      if (order.tracking_url) {
        const link = el("a", "Track", "button secondary small");
        link.href = order.tracking_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.style.marginLeft = "6px";
        action.appendChild(link);
      }
      tr.appendChild(action);
      trackingBody.appendChild(tr);
    }
  }

  async function loadTrackingOrders() {
    if (!trackingBody || typeof supabaseClient === "undefined") return;
    try {
      const { data, error } = await supabaseClient.functions.invoke("freight-quote", {
        body: { action: "list_tracking_orders" }
      });
      if (error || !data?.ok || !Array.isArray(data.orders)) {
        throw error || new Error(data?.message || "The master order register is unavailable.");
      }
      nativeGstInvoiceIssuanceEnabled = data.native_gst_invoice_issuance_enabled === true;
      trackingOrders = data.orders;
      renderTrackingOrders(trackingOrders);
    } catch (error) {
      const tr = el("tr");
      const td = el("td", "The master order register could not be loaded. Refresh after confirming staff permissions.", "empty-cell");
      td.colSpan = 10;
      tr.appendChild(td);
      clear(trackingBody);
      trackingBody.appendChild(tr);
      SouviksErrors?.log("[Souviks Order Tracking] Master register could not be loaded.", error, "warn");
    }
  }

  function selectTrackingOrder(order) {
    selectedTrackingOrder = order;
    if (!shipmentForm) return;
    shipmentForm.hidden = false;
    shipmentForm.dataset.orderId = String(order.order_id || "");
    $("#shipment-selected-order").textContent = "Order documents & shipment · " + String(order.order_number || "Order");
    const isDelivery = order.fulfillment_method === "delivery";
    for (const selector of ["#shipment-carrier", "#shipment-awb", "#shipment-tracking-url", "#shipment-status", "#shipment-eta", "#shipment-notes"]) {
      const input = $(selector);
      if (input?.parentElement) input.parentElement.hidden = !isDelivery;
    }
    $("#shipment-save").hidden = !isDelivery;
    if ($("#shipment-carrier-invoice")?.parentElement) $("#shipment-carrier-invoice").parentElement.hidden = !isDelivery;
    if ($("#shipment-upload-invoice")) $("#shipment-upload-invoice").hidden = !isDelivery;
    $("#shipment-carrier").value = order.carrier || "";
    $("#shipment-awb").value = order.awb_number || "";
    $("#shipment-tracking-url").value = order.tracking_url || "";
    $("#shipment-status").value = order.tracking_status || "pending";
    $("#shipment-eta").value = order.estimated_delivery_date || "";
    $("#shipment-notes").value = "";
    $("#shipment-carrier-invoice").value = "";
    $("#shipment-upload-invoice").disabled = order.freight_status !== "paid";
    $("#shipment-product-invoice-number").value = order.product_invoice_number || "";
    $("#shipment-product-invoice").value = "";
    const productInvoiceEligible = !nativeGstInvoiceIssuanceEnabled && order.payment_status === "paid" &&
      (order.fulfillment_method !== "delivery" || order.freight_status === "paid");
    $("#shipment-upload-product-invoice").disabled = !productInvoiceEligible;
    const productInvoiceStatus = $("#shipment-product-invoice-status");
    if (productInvoiceStatus) {
      productInvoiceStatus.textContent = order.product_invoice_available
        ? "An Odoo GST invoice is already attached (" + (order.product_invoice_number || "number not recorded") + "). Uploading a replacement will update the customer-facing file."
        : nativeGstInvoiceIssuanceEnabled
          ? "Native app GST invoice issuance is enabled. Disable GST_INVOICE_ISSUANCE_ENABLED in Supabase before uploading an Odoo invoice to prevent duplicate tax invoices."
          : productInvoiceEligible
            ? "Payments are settled. You can upload the Odoo-issued Souviks product GST invoice PDF."
            : order.payment_status !== "paid"
              ? "Product payment is not yet confirmed."
              : "Wait until Cashfree verifies the separate freight payment before uploading the final order invoice.";
    }
    if (shipmentDocumentStatus) {
      shipmentDocumentStatus.textContent = order.freight_status === "paid"
        ? (order.carrier_invoice_available ? "A carrier invoice is already attached. Uploading another will replace the customer-visible document only after this file succeeds." :
          "Freight payment is verified. You may upload the carrier shipping invoice/document.")
        : "Carrier invoice upload is locked until Cashfree confirms the separate freight payment. The product GST invoice is not affected.";
    }
    shipmentForm.hidden = false;
    shipmentForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleShipmentSave(event) {
    event.preventDefault();
    if (!selectedTrackingOrder || !shipmentForm) return;
    const submit = $("#shipment-save");
    submit.disabled = true;
    try {
      const { data, error } = await supabaseClient.functions.invoke("freight-quote", {
        body: {
          action: "update_shipment",
          order_id: shipmentForm.dataset.orderId,
          carrier: $("#shipment-carrier").value.trim(),
          awb_number: $("#shipment-awb").value.trim(),
          tracking_url: $("#shipment-tracking-url").value.trim(),
          tracking_status: $("#shipment-status").value,
          estimated_delivery_date: $("#shipment-eta").value || null,
          tracking_notes: $("#shipment-notes").value.trim() || null,
        }
      });
      if (error || !data?.ok) throw error || new Error(data?.message || "Shipment tracking could not be saved.");
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent = "Shipment tracking saved.";
      await loadTrackingOrders();
    } catch (error) {
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent =
        "Tracking update failed: " + String(error?.message || error).slice(0, 220);
    } finally {
      submit.disabled = false;
    }
  }

  async function handleProductInvoiceUpload() {
    if (!selectedTrackingOrder) return;
    const order = selectedTrackingOrder;
    const productInvoiceEligible = !nativeGstInvoiceIssuanceEnabled && order.payment_status === "paid" &&
      (order.fulfillment_method !== "delivery" || order.freight_status === "paid");
    const state = $("#shipment-product-invoice-status");
    if (!productInvoiceEligible) {
      if (state) state.textContent = "Invoice upload is locked until the product payment and (for delivery orders) freight payment are confirmed.";
      return;
    }
    const invoiceNumber = $("#shipment-product-invoice-number").value.trim();
    if (!invoiceNumber) {
      if (state) state.textContent = "Enter the GST invoice number exactly as issued in Odoo.";
      return;
    }
    const file = $("#shipment-product-invoice").files?.[0];
    if (!file || file.type !== "application/pdf" || file.size < 1 || file.size > 15 * 1024 * 1024) {
      if (state) state.textContent = "Choose the Odoo-issued GST invoice as a PDF no larger than 15 MB.";
      return;
    }
    const uploadButton = $("#shipment-upload-product-invoice");
    uploadButton.disabled = true;
    try {
      await uploadPrivateOrderDocument(
        String(order.order_id),
        "product_invoice",
        file,
        { invoice_number: invoiceNumber }
      );
      if (state) state.textContent = "Odoo GST invoice uploaded and attached. Customers can download it from Orders & Payments.";
      await loadTrackingOrders();
    } catch (error) {
      if (state) state.textContent = "Souviks GST invoice upload failed: " + String(error?.message || error).slice(0, 220);
    } finally {
      uploadButton.disabled = !productInvoiceEligible;
    }
  }

  async function handleCarrierInvoiceUpload() {
    if (!selectedTrackingOrder) return;
    if (selectedTrackingOrder.freight_status !== "paid") {
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent = "Freight payment has not been verified; invoice upload is locked.";
      return;
    }
    const file = $("#shipment-carrier-invoice").files?.[0];
    if (!file) {
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent = "Select the carrier invoice document first.";
      return;
    }
    if (!["application/pdf", "image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 15 * 1024 * 1024) {
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent = "Choose a PDF, JPG, PNG or WebP file no larger than 15 MB.";
      return;
    }
    const uploadButton = $("#shipment-upload-invoice");
    uploadButton.disabled = true;
    try {
      await uploadPrivateOrderDocument(
        String(selectedTrackingOrder.order_id),
        "carrier_invoice",
        file
      );
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent = "Carrier invoice uploaded and attached to the order. The customer can now download it from Orders & Payments.";
      await loadTrackingOrders();
    } catch (error) {
      if (shipmentDocumentStatus) shipmentDocumentStatus.textContent =
        "Carrier invoice upload failed: " + String(error?.message || error).slice(0, 220);
    } finally {
      uploadButton.disabled = selectedTrackingOrder?.freight_status !== "paid";
    }
  }

  function exportTrackingOrders() {
    const headers = [
      "Order number", "Order date", "Customer", "Email", "Phone", "Destination",
      "Fulfilment", "Product payment status", "Product amount", "Freight status",
      "Freight amount", "Souviks GST invoice number", "Souviks GST invoice uploaded",
      "Carrier", "AWB", "Tracking status", "Tracking URL",
      "Estimated delivery date", "Carrier invoice available",
    ];
    const csvValue = value => {
      let text = String(value ?? "");
      if (/^[=+@-]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const rows = trackingOrders.map(order => [
      order.order_number, order.created_at, order.customer_name, order.customer_email,
      order.customer_phone, [order.postal_code, order.city, order.state].filter(Boolean).join(", "),
      order.fulfillment_method, order.payment_status, order.product_paid_amount,
      order.freight_status, order.freight_amount, order.product_invoice_number,
      order.product_invoice_available ? "Yes" : "No", order.carrier, order.awb_number,
      order.tracking_status, order.tracking_url, order.estimated_delivery_date,
      order.carrier_invoice_available ? "Yes" : "No",
    ]);
    const csv = [headers, ...rows].map(row => row.map(csvValue).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "souviks-order-tracking-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  async function loadDashboard() {
    status("Loading funnel and lead records…");
    const filters = selectedFilters();
    const [funnel, leads, intentSummaryResult, intentEventsResult] = await Promise.all([
      rpc("staff_channel_funnel_report", { p_from: filters.p_from, p_to: filters.p_to }),
      rpc("staff_list_sales_leads", {
        p_limit: 100,
        p_offset: 0,
        p_status: filters.p_status,
        p_channel: filters.p_channel,
        p_query: filters.p_query,
        p_from: filters.p_from,
        p_to: filters.p_to
      }),
      rpc("staff_contact_intent_summary", { p_from: filters.p_from, p_to: filters.p_to })
        .then(data => ({ data }))
        .catch(error => ({ error })),
      rpc("staff_list_contact_intents", {
        p_from: filters.p_from,
        p_to: filters.p_to,
        p_contact_type: null,
        p_limit: 50
      })
        .then(data => ({ data }))
        .catch(error => ({ error }))
    ]);
    renderMetrics(funnel);
    renderFunnel(funnel);
    renderLeads(leads);
    const intentError = intentSummaryResult.error || intentEventsResult.error || null;
    if (intentError) {
      SouviksErrors?.log("[Souviks Sales Dashboard] Contact-intent report unavailable.", intentError, "warn");
    }
    renderContactIntentAnalytics(intentSummaryResult.data || [], intentEventsResult.data || [], Boolean(intentError));
    await Promise.all([loadFreightOrders(), loadTrackingOrders()]);
    status("Loaded " + leads.length + " most recent leads and refreshed the delivery quotation queue and all-order tracking register.", "success");
  }

  function setDefaultDates() {
    const today = new Date();
    const from = new Date(today);
    from.setDate(from.getDate() - 29);
    const iso = date => date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
    $("#filter-from").value = iso(from);
    $("#filter-to").value = iso(today);
  }

  function displayError(error) {
    const text = String(error?.message || error || "");
    if (/Sales staff access required|42501|permission denied|not authorized/i.test(text)) {
      status(
        "Your session is signed in but has no sales-staff permission. A Supabase administrator must set trusted app_metadata role to admin or sales (or add that value to app_metadata.roles), then refresh your session. Do not set this in user_metadata.",
        "error"
      );
    } else if (/JWT|session|auth/i.test(text)) {
      status("Your session has expired. Sign in again, then reopen this staff dashboard.", "error");
    } else {
      status("The dashboard request failed. Please retry. " + text.slice(0, 240), "error");
    }
  }

  async function handleManualLead(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const type = String(formData.get("lead_type") || "phone");
    const channel = type === "manual" ? "offline" : type;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    try {
      const result = await rpc("staff_create_manual_lead", {
        p_lead_type: type,
        p_source_channel: channel,
        p_customer_name: String(formData.get("customer_name") || "").trim(),
        p_customer_phone: String(formData.get("customer_phone") || "").trim(),
        p_customer_email: String(formData.get("customer_email") || "").trim() || null,
        p_company: String(formData.get("company") || "").trim() || null,
        p_lead_details: String(formData.get("lead_details") || "").trim() || null,
        p_source: type === "phone" ? "phone_call" : type === "whatsapp" ? "whatsapp_chat" : type === "email" ? "email_enquiry" : "walk_in_or_offline",
        p_medium: "offline",
        p_campaign: String(formData.get("campaign") || "").trim() || null,
        p_internal_note: String(formData.get("internal_note") || "").trim() || null
      });
      form.reset();
      status("Manual enquiry recorded: " + (result?.lead_reference || "reference unavailable"), "success");
      await loadDashboard();
    } catch (error) {
      displayError(error);
    } finally {
      submit.disabled = false;
    }
  }

  async function handleOutcome(event) {
    event.preventDefault();
    if (!selectedLead) {
      status("Select a lead before saving an outcome.", "error");
      return;
    }
    const submit = $("#save-outcome");
    submit.disabled = true;
    const rawValue = $("#order-value").value.trim();
    const amount = rawValue === "" ? null : Number(rawValue);
    if (rawValue !== "" && (!Number.isFinite(amount) || amount < 0)) {
      status("Enter a valid non-negative order value.", "error");
      submit.disabled = false;
      return;
    }

    try {
      await rpc("staff_update_sales_lead", {
        p_lead_id: selectedLead.lead_id,
        p_status: $("#outcome-status").value,
        p_quote_reference: $("#quote-reference").value.trim() || null,
        p_order_reference: $("#order-reference").value.trim() || null,
        p_order_value: amount,
        p_internal_note: $("#internal-note").value
      });
      status("Saved outcome for " + selectedLead.lead_reference + ".", "success");
      await loadDashboard();
    } catch (error) {
      displayError(error);
    } finally {
      submit.disabled = false;
    }
  }

  async function withTimeout(operation, timeoutMs, message) {
    let timeoutId;
    try {
      return await Promise.race([
        Promise.resolve().then(operation),
        new Promise((_, reject) => {
          timeoutId = window.setTimeout(() => reject(new Error(message)), timeoutMs);
        })
      ]);
    } finally {
      if (timeoutId) window.clearTimeout(timeoutId);
    }
  }

  let initializationInFlight = false;
  let handlersBound = false;

  function addRetryButton() {
    if (statusNode.querySelector("[data-dashboard-retry]")) return;

    statusNode.appendChild(document.createTextNode(" "));
    const retryButton = el("button", "Retry sign-in check", "button small");
    retryButton.type = "button";
    retryButton.dataset.dashboardRetry = "true";
    retryButton.addEventListener("click", () => {
      retryButton.disabled = true;
      initialize();
    });
    statusNode.appendChild(retryButton);
  }

  function bindDashboardHandlers() {
    if (handlersBound) return;

    $("#apply-filters").addEventListener("click", () => loadDashboard().catch(displayError));
    $("#refresh-dashboard").addEventListener("click", () => loadDashboard().catch(displayError));
    $("#clear-outcome").addEventListener("click", closeOutcome);
    manualForm.addEventListener("submit", handleManualLead);
    $("#outcome-form").addEventListener("submit", handleOutcome);
    freightQuoteForm?.addEventListener("submit", handleFreightQuote);
    $("#freight-read-estimate")?.addEventListener("click", handleEstimateScreenshot);
    $("#freight-estimate-file")?.addEventListener("change", () => {
      $("#freight-amount-confirmed").checked = false;
    });
    $("#freight-amount")?.addEventListener("input", () => {
      $("#freight-amount-confirmed").checked = false;
    });
    $("#freight-quote-cancel")?.addEventListener("click", () => {
      selectedFreightOrder = null;
      freightQuoteForm.hidden = true;
      freightQuoteForm.dataset.estimatePath = "";
    });
    $("#shipment-save")?.addEventListener("click", handleShipmentSave);
    $("#shipment-product-invoice-number")?.addEventListener("keydown", event => {
      if (event.key === "Enter") event.preventDefault();
    });
    $("#shipment-cancel")?.addEventListener("click", () => {
      selectedTrackingOrder = null;
      shipmentForm.hidden = true;
    });
    $("#shipment-upload-invoice")?.addEventListener("click", handleCarrierInvoiceUpload);
    $("#shipment-upload-product-invoice")?.addEventListener("click", handleProductInvoiceUpload);
    $("#order-tracking-refresh")?.addEventListener("click", loadTrackingOrders);
    $("#order-tracking-search")?.addEventListener("input", () => renderTrackingOrders(trackingOrders));
    $("#order-tracking-export")?.addEventListener("click", exportTrackingOrders);
    $("#outcome-status").addEventListener("change", event => {
      const won = event.target.value === "won";
      $("#order-reference").required = won;
      $("#order-value").required = won;
    });

    handlersBound = true;
  }

  async function initialize() {
    if (initializationInFlight) return;
    initializationInFlight = true;

    try {
      status("Checking sign-in and staff permissions…");

      if (typeof supabaseClient === "undefined" || !supabaseClient?.auth) {
        status("The authentication client is unavailable. Check the connection, then retry.", "error");
        addRetryButton();
        return;
      }

      // Supabase normally returns { data, error }, but browser storage/lock
      // failures can also reject or leave the session promise pending.
      // Bound the wait and handle both paths so the dashboard never stays
      // indefinitely on the initial permission-check message.
      const { data, error } = await withTimeout(
        () => supabaseClient.auth.getSession(),
        12000,
        "Session check timed out. Please retry; if this continues, sign in again and reopen the dashboard."
      );

      if (error) {
        displayError(error);
        addRetryButton();
        return;
      }

      if (!data?.session) {
        status("Sign in with your Souviks account, then reopen this staff dashboard.", "error");
        return;
      }

      if (!handlersBound) {
        setDefaultDates();
        bindDashboardHandlers();
      }

      await loadDashboard();
    } catch (error) {
      // Do not leak an unhandled rejection to site-core's generic global error
      // banner. Preserve a useful, sanitized failure message in the dashboard.
      SouviksErrors?.log("[Souviks Sales Dashboard] Initialization failed:", error, "error");
      displayError(error);
      addRetryButton();
    } finally {
      initializationInFlight = false;
    }
  }

  document.addEventListener("DOMContentLoaded", initialize, { once: true });
})();
