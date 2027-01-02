(() => {
    "use strict";

    const LANGUAGE = String(document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    const TEXT = {
        en: {
            loading: "Loading your orders…",
            refresh: "Refresh orders",
            loadFailed: "We couldn't load your orders. Please retry.",
            noOrders: "No orders are linked to this account yet.",
            guestNote: "Orders placed as a guest or while signed into a different account won't appear here.",
            order: "Order",
            placed: "Placed",
            total: "Total",
            items: "Items",
            quantity: "Qty",
            unitPrice: "Unit price",
            hsnCode: "HSN code",
            paymentStates: { paid: "Paid", pending: "Pending", failed: "Failed", cancelled: "Cancelled", refunded: "Refunded" },
            orderStates: { awaiting_payment: "Awaiting payment", confirmed: "Confirmed", freight_pending: "Delivery quotation pending", freight_quoted: "Delivery quotation sent", processing: "Processing", dispatched: "Dispatched", delivered: "Delivered", cancelled: "Cancelled" },
            freightPending: "Delivery charges will be calculated after packing. Souviks will send the quotation by email and WhatsApp.",
            freightQuoted: "Delivery quotation",
            freightPaid: "Delivery charges paid",
            freightPay: "Review & pay delivery charges",
            freightPendingAmount: "Final delivery amount pending calculation",
            freightInvoiceSeparate: "The carrier's shipping invoice is separate from the Souviks product tax invoice and will be shared separately.",
            trackingLabel: "Shipment tracking",
            trackingButton: "Track shipment",
            trackingPending: "Tracking details will appear after dispatch.",
            trackingAutoUpdated: "Last checked with courier",
            trackingAwaitingCarrier: "AWB not yet registered with Delhivery",
            trackingAwaitingScan: "Waiting for the first Delhivery scan",
            trackingNotConfigured: "Courier tracking is not configured",
            trackingCheckFailed: "Courier status could not be refreshed. Try again later.",
            documentsHeading: "Documents",
            trackingLatestEvent: "Latest carrier update",
            trackingLocation: "Scan location",
            trackingUpdated: "Tracking updated",
            estimatedDelivery: "Estimated delivery",
            carrierInvoiceButton: "Download carrier shipping invoice",
            carrierInvoiceFailed: "The carrier document could not be downloaded. Please retry.",
            odooInvoice: "Download Souviks GST invoice",
            odooInvoiceNumber: "GST invoice number",
            odooInvoiceFailed: "The Souviks GST invoice could not be downloaded. Please retry.",
            trackingStatuses: { pending: "Pending", booked: "Booked", picked_up: "Picked up", in_transit: "In transit", out_for_delivery: "Out for delivery", delivered: "Delivered", exception: "Delivery exception", returned: "Returned" },
            productPaid: "Products paid",
            fulfillment: "Fulfilment",
            homeDelivery: "Home delivery",
            storePickup: "Store pickup",
            failureReason: "Payment failure reason",
            invoice: "Download tax invoice", invoicePending: "Tax invoice pending verification", invoiceFailed: "Invoice could not be downloaded. Please retry.",
            unknown: "Not available"
        },
        hi: {
            loading: "आपके ऑर्डर लोड हो रहे हैं…",
            refresh: "ऑर्डर रीफ़्रेश करें",
            loadFailed: "ऑर्डर लोड नहीं हो सके। कृपया फिर कोशिश करें।",
            noOrders: "अभी इस खाते से कोई ऑर्डर जुड़ा नहीं है।",
            guestNote: "अतिथि के रूप में या किसी दूसरे खाते में साइन इन करके किए गए ऑर्डर यहाँ नहीं दिखेंगे।",
            order: "ऑर्डर",
            placed: "तारीख",
            total: "कुल",
            items: "आइटम",
            quantity: "मात्रा",
            unitPrice: "प्रति यूनिट",
            hsnCode: "एचएसएन कोड",
            paymentStates: { paid: "भुगतान हो गया", pending: "लंबित", failed: "विफल", cancelled: "रद्द", refunded: "वापस किया गया" },
            orderStates: { awaiting_payment: "भुगतान की प्रतीक्षा", confirmed: "पुष्ट", freight_pending: "डिलीवरी शुल्क की गणना लंबित", freight_quoted: "डिलीवरी कोटेशन भेजा गया", processing: "प्रक्रिया में", dispatched: "भेज दिया गया", delivered: "डिलीवर हो गया", cancelled: "रद्द" },
            freightPending: "पैकिंग के बाद डिलीवरी शुल्क की गणना होगी। Souviks ईमेल और WhatsApp पर कोटेशन भेजेगा।",
            freightQuoted: "डिलीवरी कोटेशन",
            freightPaid: "डिलीवरी शुल्क का भुगतान हो गया",
            freightPay: "डिलीवरी शुल्क देखें और भुगतान करें",
            freightPendingAmount: "डिलीवरी शुल्क की गणना बाकी है",
            freightInvoiceSeparate: "कूरियर का शिपिंग इनवॉइस Souviks के उत्पाद टैक्स इनवॉइस से अलग है और अलग से साझा किया जाएगा।",
            trackingLabel: "शिपमेंट ट्रैकिंग",
            trackingButton: "शिपमेंट ट्रैक करें",
            trackingPending: "डिस्पैच के बाद ट्रैकिंग विवरण दिखाई देंगे।",
            trackingAutoUpdated: "कूरियर से अंतिम बार जाँच",
            trackingAwaitingCarrier: "AWB अभी Delhivery में दर्ज नहीं हुआ है",
            trackingAwaitingScan: "Delhivery के पहले स्कैन की प्रतीक्षा है",
            trackingNotConfigured: "कूरियर ट्रैकिंग कॉन्फ़िगर नहीं है",
            trackingCheckFailed: "कूरियर की स्थिति अपडेट नहीं हो सकी। बाद में फिर प्रयास करें।",
            documentsHeading: "दस्तावेज़",
            trackingLatestEvent: "कूरियर का नवीनतम अपडेट",
            trackingLocation: "स्कैन स्थान",
            trackingUpdated: "ट्रैकिंग अपडेट",
            estimatedDelivery: "अनुमानित डिलीवरी",
            carrierInvoiceButton: "कूरियर शिपिंग इनवॉइस डाउनलोड करें",
            carrierInvoiceFailed: "कूरियर दस्तावेज़ डाउनलोड नहीं हो सका। फिर प्रयास करें।",
            odooInvoice: "Souviks GST इनवॉइस डाउनलोड करें",
            odooInvoiceNumber: "GST इनवॉइस नंबर",
            odooInvoiceFailed: "Souviks GST इनवॉइस डाउनलोड नहीं हो सका। फिर प्रयास करें।",
            trackingStatuses: { pending: "लंबित", booked: "बुक किया गया", picked_up: "पिकअप हो गया", in_transit: "रास्ते में", out_for_delivery: "डिलीवरी के लिए निकला", delivered: "डिलीवर हो गया", exception: "डिलीवरी में समस्या", returned: "वापस किया गया" },
            productPaid: "उत्पाद का भुगतान",
            fulfillment: "ऑर्डर प्राप्ति",
            homeDelivery: "घर पर डिलीवरी",
            storePickup: "स्टोर से पिकअप",
            failureReason: "भुगतान विफल होने का कारण",
            invoice: "टैक्स इनवॉइस डाउनलोड करें", invoicePending: "टैक्स इनवॉइस सत्यापन की प्रतीक्षा में है", invoiceFailed: "इनवॉइस डाउनलोड नहीं हो सका। फिर प्रयास करें।",
            unknown: "उपलब्ध नहीं"
        },
        bn: {
            loading: "আপনার অর্ডার লোড হচ্ছে…",
            refresh: "অর্ডার রিফ্রেশ করুন",
            loadFailed: "অর্ডার লোড করা যায়নি। আবার চেষ্টা করুন।",
            noOrders: "এখনও এই অ্যাকাউন্টের সঙ্গে কোনো অর্ডার যুক্ত নেই।",
            guestNote: "অতিথি হিসেবে বা অন্য অ্যাকাউন্টে সাইন ইন করে করা অর্ডার এখানে দেখা যাবে না।",
            order: "অর্ডার",
            placed: "তারিখ",
            total: "মোট",
            items: "পণ্য",
            quantity: "পরিমাণ",
            unitPrice: "প্রতি ইউনিট",
            hsnCode: "এইচএসএন কোড",
            paymentStates: { paid: "পেমেন্ট হয়েছে", pending: "অপেক্ষমাণ", failed: "ব্যর্থ", cancelled: "বাতিল", refunded: "ফেরত দেওয়া হয়েছে" },
            orderStates: { awaiting_payment: "পেমেন্টের অপেক্ষায়", confirmed: "নিশ্চিত", freight_pending: "ডেলিভারি চার্জের হিসাব বাকি", freight_quoted: "ডেলিভারি কোটেশন পাঠানো হয়েছে", processing: "প্রক্রিয়াধীন", dispatched: "পাঠানো হয়েছে", delivered: "ডেলিভারি হয়েছে", cancelled: "বাতিল" },
            freightPending: "প্যাকিংয়ের পরে ডেলিভারি চার্জ গণনা করা হবে। Souviks ইমেল ও WhatsApp-এ কোটেশন পাঠাবে।",
            freightQuoted: "ডেলিভারি কোটেশন",
            freightPaid: "ডেলিভারি চার্জ পরিশোধ হয়েছে",
            freightPay: "ডেলিভারি চার্জ দেখুন ও পেমেন্ট করুন",
            freightPendingAmount: "ডেলিভারি চার্জের হিসাব বাকি",
            freightInvoiceSeparate: "কুরিয়ারের শিপিং ইনভয়েস Souviks-এর পণ্য ট্যাক্স ইনভয়েস থেকে আলাদা এবং আলাদাভাবে পাঠানো হবে।",
            trackingLabel: "শিপমেন্ট ট্র্যাকিং",
            trackingButton: "শিপমেন্ট ট্র্যাক করুন",
            trackingPending: "ডিসপ্যাচের পরে ট্র্যাকিংয়ের তথ্য দেখা যাবে।",
            trackingAutoUpdated: "কুরিয়ারের সঙ্গে সর্বশেষ যাচাই",
            trackingAwaitingCarrier: "AWB এখনও Delhivery-তে নথিভুক্ত হয়নি",
            trackingAwaitingScan: "Delhivery-র প্রথম স্ক্যানের অপেক্ষায়",
            trackingNotConfigured: "কুরিয়ার ট্র্যাকিং কনফিগার করা নেই",
            trackingCheckFailed: "কুরিয়ারের অবস্থা আপডেট করা যায়নি। পরে আবার চেষ্টা করুন।",
            documentsHeading: "নথিপত্র",
            trackingLatestEvent: "কুরিয়ারের সর্বশেষ আপডেট",
            trackingLocation: "স্ক্যানের স্থান",
            trackingUpdated: "ট্র্যাকিং আপডেট",
            estimatedDelivery: "আনুমানিক ডেলিভারি",
            carrierInvoiceButton: "কুরিয়ার শিপিং ইনভয়েস ডাউনলোড করুন",
            carrierInvoiceFailed: "কুরিয়ার ডকুমেন্ট ডাউনলোড করা যায়নি। আবার চেষ্টা করুন।",
            odooInvoice: "Souviks GST ইনভয়েস ডাউনলোড করুন",
            odooInvoiceNumber: "GST ইনভয়েস নম্বর",
            odooInvoiceFailed: "Souviks GST ইনভয়েস ডাউনলোড করা যায়নি। আবার চেষ্টা করুন।",
            trackingStatuses: { pending: "অপেক্ষমাণ", booked: "বুক করা হয়েছে", picked_up: "পিকআপ হয়েছে", in_transit: "পথে রয়েছে", out_for_delivery: "ডেলিভারির জন্য বেরিয়েছে", delivered: "ডেলিভারি হয়েছে", exception: "ডেলিভারিতে সমস্যা", returned: "ফেরত পাঠানো হয়েছে" },
            productPaid: "পণ্যের পেমেন্ট",
            fulfillment: "অর্ডার সংগ্রহের পদ্ধতি",
            homeDelivery: "বাড়িতে ডেলিভারি",
            storePickup: "স্টোর থেকে সংগ্রহ",
            failureReason: "পেমেন্ট ব্যর্থ হওয়ার কারণ",
            invoice: "ট্যাক্স ইনভয়েস ডাউনলোড করুন", invoicePending: "ট্যাক্স ইনভয়েস যাচাইয়ের অপেক্ষায়", invoiceFailed: "ইনভয়েস ডাউনলোড করা যায়নি। আবার চেষ্টা করুন।",
            unknown: "উপলভ্য নয়"
        }
    };
    const T = TEXT[LANGUAGE] || TEXT.en;
    const root = document.getElementById("accountOrdersList");
    const loading = document.getElementById("accountOrdersLoading");
    const empty = document.getElementById("accountOrdersEmpty");
    const status = document.getElementById("accountOrdersStatus");
    const refreshButton = document.getElementById("accountOrdersRefresh");
    let pendingRequest = null;
    let lastRefreshAt = 0;
    const TRACKING_AUTO_REFRESH_MS = 5 * 60 * 1000;

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = String(text);
        return node;
    }

    function currency(value, code) {
        const amount = Number(value);
        if (!Number.isFinite(amount)) return T.unknown;
        try {
            return new Intl.NumberFormat(document.documentElement.lang || "en-IN", {
                style: "currency",
                currency: String(code || "INR")
            }).format(amount);
        } catch {
            return "₹" + amount.toFixed(2);
        }
    }

    function dateLabel(value) {
        const timestamp = Date.parse(String(value || ""));
        if (!Number.isFinite(timestamp)) return T.unknown;
        try {
            return new Intl.DateTimeFormat(document.documentElement.lang || "en-IN", {
                dateStyle: "medium"
            }).format(new Date(timestamp));
        } catch {
            return new Date(timestamp).toLocaleDateString();
        }
    }

    function dateTimeLabel(value) {
        const timestamp = Date.parse(String(value || ""));
        if (!Number.isFinite(timestamp)) return T.unknown;
        try {
            return new Intl.DateTimeFormat(document.documentElement.lang || "en-IN", {
                dateStyle: "medium",
                timeStyle: "short"
            }).format(new Date(timestamp));
        } catch {
            return new Date(timestamp).toLocaleString();
        }
    }

    function normalizedStatus(value) {
        return String(value || "").trim().toLowerCase().replace(/[^a-z_]/g, "");
    }

    function statusBadge(value, labels, kind) {
        const normalized = normalizedStatus(value);
        const label = labels[normalized] || (normalized ? normalized.replace(/_/g, " ") : T.unknown);
        return element("span", "account-order-badge " + kind + " is-" + (labels[normalized] ? normalized : "unknown"), label);
    }

    function setMessage(message, kind) {
        if (!status) return;
        status.textContent = message || "";
        status.hidden = !message;
        status.classList.toggle("is-error", kind === "error");
        status.classList.toggle("is-success", kind === "success");
    }

    function renderItems(order) {
        const items = Array.isArray(order.items) ? order.items : [];
        const details = element("details", "account-order-items");
        details.appendChild(element("summary", "", T.items + " (" + items.length + ")"));
        if (!items.length) {
            details.appendChild(element("p", "account-order-no-items", T.unknown));
            return details;
        }

        const list = element("ul", "account-order-item-list");
        items.forEach((item) => {
            const row = element("li", "account-order-item");
            const description = element("div", "account-order-item-description");
            description.appendChild(element("strong", "", item.product_name || T.unknown));
            const meta = [item.part_number, item.brand].filter(Boolean).join(" · ");
            if (meta) description.appendChild(element("span", "account-order-item-meta", meta));
            const isConfirmedHsn = item.hsn_classification_status === "classified" &&
                item.hsn_confidence === "high" &&
                /^\d{8}$/.test(String(item.hsn_code || ""));
            if (isConfirmedHsn) {
                description.appendChild(element("span", "account-order-item-meta", T.hsnCode + ": " + item.hsn_code));
            }
            const pricing = element("div", "account-order-item-pricing");
            pricing.appendChild(element("span", "", T.quantity + ": " + Number(item.quantity || 0)));
            pricing.appendChild(element("span", "", T.unitPrice + ": " + currency(item.unit_price, order.currency)));
            pricing.appendChild(element("strong", "", currency(item.line_total, order.currency)));
            row.append(description, pricing);
            list.appendChild(row);
        });
        details.appendChild(list);
        return details;
    }

    function renderOrder(order) {
        const card = element("details", "account-order-card");
        const isDeliveryPaid = order.fulfillment_method === "delivery" && order.payment_status === "paid";
        const amount = isDeliveryPaid
            ? (order.product_paid_amount ?? order.subtotal ?? order.total_amount)
            : order.total_amount;

        const summary = element("summary", "account-order-summary");
        const identity = element("div", "account-order-summary-identity");
        identity.appendChild(element("span", "account-order-kicker", T.order));
        identity.appendChild(element("strong", "account-order-number", order.order_number || T.unknown));
        identity.appendChild(element("span", "account-order-date", T.placed + ": " + dateLabel(order.created_at)));

        const badges = element("div", "account-order-badges account-order-summary-badges");
        badges.appendChild(statusBadge(order.payment_status, T.paymentStates, "account-order-payment"));
        badges.appendChild(statusBadge(order.order_status, T.orderStates, "account-order-fulfillment"));

        const total = element("div", "account-order-summary-total");
        total.appendChild(element("span", "account-order-item-meta", isDeliveryPaid ? T.productPaid : T.total));
        total.appendChild(element("strong", "", currency(amount, order.currency)));

        summary.append(identity, badges, total, element("span", "account-order-chevron", "⌄"));
        card.appendChild(summary);

        const body = element("div", "account-order-body");
        const fulfilmentLabel = order.fulfillment_method === "pickup" ? T.storePickup : T.homeDelivery;
        body.appendChild(element("p", "account-order-fulfilment", T.fulfillment + ": " + fulfilmentLabel));

        if (order.payment_status === "failed" && order.payment_failure_reason) {
            const failure = element("p", "account-order-failure-reason");
            failure.appendChild(element("strong", "", T.failureReason + ": "));
            failure.appendChild(document.createTextNode(String(order.payment_failure_reason)));
            body.appendChild(failure);
        }

        if (order.payment_status === "paid" && order.fulfillment_method === "delivery") {
            const delivery = element("section", "account-order-panel");
            delivery.appendChild(element("h4", "account-order-panel-title", T.trackingLabel));

            if (order.freight_status === "paid") {
                delivery.appendChild(element("p", "account-order-panel-copy",
                    T.freightPaid + ": " + currency(order.freight_amount, order.currency)));
            } else if (order.freight_status === "quoted" || order.freight_status === "payment_pending") {
                delivery.appendChild(element("p", "account-order-panel-copy",
                    T.freightQuoted + ": " + currency(order.freight_amount, order.currency) +
                    (order.freight_valid_until ? " · " + dateLabel(order.freight_valid_until) : "")));
                const payFreight = element("button", "btn btn-secondary", T.freightPay);
                payFreight.type = "button";
                payFreight.addEventListener("click", () => {
                    window.location.href = "/en/payment-status?freight_quote_id=" +
                        encodeURIComponent(String(order.freight_quote_id || ""));
                });
                delivery.appendChild(payFreight);
            } else {
                delivery.appendChild(element("p", "account-order-panel-copy", T.freightPending));
                delivery.appendChild(element("p", "account-order-item-meta", T.freightPendingAmount));
            }

            if (order.awb_number || order.tracking_status) {
                const trackingState = normalizedStatus(order.tracking_sync_state);
                const isDelhivery = normalizedStatus(order.tracking_provider) === "delhivery";
                let statusText = T.trackingStatuses?.[normalizedStatus(order.tracking_status)] ||
                    (order.tracking_status ? String(order.tracking_status).replace(/_/g, " ") : T.trackingPending);

                if (isDelhivery && trackingState === "awb_not_found") statusText = T.trackingAwaitingCarrier;
                else if (isDelhivery && trackingState === "awaiting_scan") statusText = T.trackingAwaitingScan;
                else if (isDelhivery && trackingState === "not_configured") statusText = T.trackingNotConfigured;
                else if (isDelhivery && trackingState === "provider_error") statusText = T.trackingCheckFailed;
                else if (isDelhivery && trackingState === "not_checked") statusText = T.trackingPending;

                const tracking = element("div", "account-order-tracking-row");
                tracking.appendChild(element("strong", "", statusText));
                const awbMeta = [
                    order.tracking_carrier,
                    order.awb_number ? "AWB " + order.awb_number : null
                ].filter(Boolean).join(" · ");
                if (awbMeta) tracking.appendChild(element("span", "account-order-item-meta", awbMeta));
                delivery.appendChild(tracking);

                if (order.estimated_delivery_date) {
                    delivery.appendChild(element("p", "account-order-item-meta",
                        T.estimatedDelivery + ": " + dateLabel(order.estimated_delivery_date)));
                }
                if (order.tracking_last_event_description) {
                    const eventLabel = T.trackingLatestEvent + ": " + order.tracking_last_event_description +
                        (order.tracking_last_event_at ? " · " + dateTimeLabel(order.tracking_last_event_at) : "");
                    delivery.appendChild(element("p", "account-order-item-meta", eventLabel));
                }
                if (order.tracking_last_event_location) {
                    delivery.appendChild(element("p", "account-order-item-meta",
                        T.trackingLocation + ": " + order.tracking_last_event_location));
                }
                if (order.tracking_last_synced_at) {
                    delivery.appendChild(element("p", "account-order-last-checked",
                        T.trackingAutoUpdated + ": " + dateTimeLabel(order.tracking_last_synced_at)));
                } else if (order.tracking_updated_at && !isDelhivery) {
                    delivery.appendChild(element("p", "account-order-item-meta",
                        T.trackingUpdated + ": " + dateTimeLabel(order.tracking_updated_at)));
                }
                if (order.tracking_url) {
                    const track = element("a", "btn btn-secondary account-order-track-link", T.trackingButton);
                    track.href = order.tracking_url;
                    track.target = "_blank";
                    track.rel = "noopener noreferrer";
                    delivery.appendChild(track);
                }
            } else {
                delivery.appendChild(element("p", "account-order-panel-copy", T.trackingPending));
            }

            if (order.carrier_invoice_available) {
                const carrierInvoice = element("button", "btn btn-secondary", T.carrierInvoiceButton);
                carrierInvoice.type = "button";
                carrierInvoice.addEventListener("click", async () => {
                    const tab = window.open("about:blank", "_blank");
                    carrierInvoice.disabled = true;
                    try {
                        const result = await supabaseClient.functions.invoke("freight-quote", {
                            body: { action: "download_carrier_invoice", order_id: order.order_id }
                        });
                        if (result.error || !result.data?.ok || !result.data?.signed_url) throw new Error(T.carrierInvoiceFailed);
                        if (tab) tab.location.href = result.data.signed_url;
                        else window.location.href = result.data.signed_url;
                    } catch {
                        if (tab) tab.close();
                        setMessage(T.carrierInvoiceFailed, "error");
                    } finally {
                        carrierInvoice.disabled = false;
                    }
                });
                delivery.appendChild(carrierInvoice);
            }
            body.appendChild(delivery);
        }

        if (order.payment_status === "paid" && (order.product_invoice_available || order.invoice_status)) {
            const documents = element("section", "account-order-panel");
            documents.appendChild(element("h4", "account-order-panel-title", T.documentsHeading));

            if (order.product_invoice_available) {
                if (order.product_invoice_number) {
                    documents.appendChild(element("p", "account-order-panel-copy",
                        T.odooInvoiceNumber + ": " + order.product_invoice_number));
                }
                const downloadOdooInvoice = element("button", "btn btn-secondary", T.odooInvoice);
                downloadOdooInvoice.type = "button";
                downloadOdooInvoice.addEventListener("click", async () => {
                    const tab = window.open("about:blank", "_blank");
                    downloadOdooInvoice.disabled = true;
                    try {
                        const result = await supabaseClient.functions.invoke("freight-quote", {
                            body: { action: "download_product_invoice", order_id: order.order_id }
                        });
                        if (result.error || !result.data?.ok || !result.data?.signed_url) throw new Error(T.odooInvoiceFailed);
                        if (tab) tab.location.href = result.data.signed_url;
                        else window.location.href = result.data.signed_url;
                    } catch {
                        if (tab) tab.close();
                        setMessage(T.odooInvoiceFailed, "error");
                    } finally {
                        downloadOdooInvoice.disabled = false;
                    }
                });
                documents.appendChild(downloadOdooInvoice);
            } else if (order.invoice_status === "issued" && order.invoice_number) {
                const download = element("button", "btn btn-secondary", T.invoice);
                download.type = "button";
                download.addEventListener("click", async () => {
                    const tab = window.open("about:blank", "_blank");
                    download.disabled = true;
                    try {
                        const result = await supabaseClient.functions.invoke("gst-invoice", {
                            body: { action: "download", order_id: order.gateway_order_id }
                        });
                        if (result.error || !result.data?.ok || !result.data?.signed_url) throw new Error(T.invoiceFailed);
                        if (tab) tab.location.href = result.data.signed_url;
                        else window.location.href = result.data.signed_url;
                    } catch {
                        if (tab) tab.close();
                        setMessage(T.invoiceFailed, "error");
                    } finally {
                        download.disabled = false;
                    }
                });
                documents.appendChild(download);
            } else {
                documents.appendChild(element("p", "account-order-panel-copy", T.invoicePending));
            }
            body.appendChild(documents);
        }

        body.appendChild(renderItems(order));
        card.appendChild(body);
        return card;
    }

    async function refreshAccountOrders(options = {}) {
        if (!root) return;
        if (pendingRequest) return pendingRequest;
        const quiet = options?.quiet === true;

        pendingRequest = (async () => {
            if (!quiet) {
                if (loading) {
                    loading.hidden = false;
                    loading.textContent = T.loading;
                }
                if (empty) empty.hidden = true;
                root.hidden = true;
                root.replaceChildren();
                setMessage("", "");
                if (refreshButton) {
                    refreshButton.disabled = true;
                    refreshButton.textContent = T.loading;
                }
            }

            try {
                if (typeof supabaseClient === "undefined" || !supabaseClient?.functions?.invoke) {
                    throw new Error("Account service unavailable");
                }
                const { data, error } = await supabaseClient.functions.invoke("account-orders", { body: {} });
                if (error || !data?.ok || !Array.isArray(data.orders)) {
                    throw new Error("Unable to load account orders");
                }
                lastRefreshAt = Date.now();
                if (loading) loading.hidden = true;
                // Replace the rendered snapshot only after the new response succeeds.
                // Quiet polling must not append duplicate order cards every five minutes.
                root.replaceChildren();
                if (!data.orders.length) {
                    root.hidden = true;
                    if (empty) {
                        empty.replaceChildren(
                            element("p", "", T.noOrders),
                            element("p", "account-order-guest-note", T.guestNote)
                        );
                        empty.hidden = false;
                    }
                    return;
                }
                data.orders.forEach(order => root.appendChild(renderOrder(order)));
                root.hidden = false;
                const count = document.getElementById("accountDashboardOrderCount");
                if (count) count.textContent = String(data.orders.length);
            } catch (error) {
                if (!quiet) {
                    if (loading) loading.hidden = true;
                    setMessage(T.loadFailed, "error");
                    if (empty) empty.hidden = true;
                    const retry = element("button", "btn btn-secondary account-order-retry", T.refresh);
                    retry.type = "button";
                    retry.addEventListener("click", () => refreshAccountOrders());
                    root.replaceChildren(retry);
                    root.hidden = false;
                } else if (window.SouviksErrors?.log) {
                    window.SouviksErrors.log("[Souviks Account Orders] Quiet shipment refresh failed.", error, "warn");
                }
            } finally {
                lastRefreshAt = Date.now();
                if (!quiet && refreshButton) {
                    refreshButton.disabled = false;
                    refreshButton.textContent = T.refresh;
                }
                pendingRequest = null;
            }
        })();
        return pendingRequest;
    }

    if (refreshButton) refreshButton.addEventListener("click", refreshAccountOrders);
    window.refreshAccountOrders = refreshAccountOrders;

    const ordersView = root?.closest('.account-view[data-account-view="orders"]');

    function isOrdersViewVisible() {
        return Boolean(ordersView && !ordersView.hidden && root && root.isConnected &&
            document.visibilityState === "visible" && root.getClientRects().length);
    }

    function refreshTrackingWhenDue(force = false) {
        if (!isOrdersViewVisible()) return;
        if (!force && Date.now() - lastRefreshAt < TRACKING_AUTO_REFRESH_MS) return;
        void refreshAccountOrders({ quiet: true });
    }

    // The account navigation hides/shows the Orders view without reloading the
    // page. Observe that transition so returning to Orders triggers a fresh check.
    if (ordersView && typeof MutationObserver !== "undefined") {
        const ordersViewObserver = new MutationObserver(() => {
            if (isOrdersViewVisible() && Date.now() - lastRefreshAt >= 30 * 1000) {
                refreshTrackingWhenDue(true);
            }
        });
        ordersViewObserver.observe(ordersView, { attributes: true, attributeFilter: ["hidden", "class", "style"] });
    }

    window.setInterval(refreshTrackingWhenDue, TRACKING_AUTO_REFRESH_MS);
    document.addEventListener("visibilitychange", () => refreshTrackingWhenDue());
    window.addEventListener("focus", () => refreshTrackingWhenDue());
})();
