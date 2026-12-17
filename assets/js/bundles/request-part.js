/* Shared core is loaded by the HTML page before this bundle. */

/* ===== pages/request-part.js ===== */

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("requestPartForm");
    if (!form) return;

    // Pre-fill the form when an unpriced catalogue item routes here.
    const query = new URLSearchParams(window.location.search);
    let productId = (query.get("product_id") || "").trim();
    let productName = (query.get("product_name") || "").trim();
    let productBrand = (query.get("brand") || "").trim();
    let partNumber = (query.get("part_number") || "").trim();
    const partNumberField = document.getElementById("partnumber");
    const requirementField = document.getElementById("requirement");

    // Consume the short-lived PDP inquiry payload on this same-tab handoff.
    // Customer details stay out of the URL and are removed from session storage
    // as soon as the Request-a-Part form has received them.
    const PDP_INQUIRY_HANDOFF_KEY = "souviks:pdp-inquiry-handoff:v1";
    let pdpHandoff = null;
    let pdpProduct = null;
    try {
        const storedHandoff = window.sessionStorage.getItem(PDP_INQUIRY_HANDOFF_KEY);
        window.sessionStorage.removeItem(PDP_INQUIRY_HANDOFF_KEY);
        if (storedHandoff) {
            const candidate = JSON.parse(storedHandoff);
            const createdAt = Number(candidate?.createdAt);
            const age = Date.now() - createdAt;
            if (
                candidate?.version === 1 &&
                candidate.fields &&
                Number.isFinite(createdAt) &&
                age >= 0 &&
                age <= 10 * 60 * 1000
            ) {
                pdpHandoff = candidate.fields;
                pdpProduct = candidate.product && typeof candidate.product === "object"
                    ? candidate.product
                    : null;
            }
        }
    } catch {
        try {
            window.sessionStorage.removeItem(PDP_INQUIRY_HANDOFF_KEY);
        } catch {
            // Storage may be unavailable; the form remains usable manually.
        }
    }

    const cleanProductContext = (value, maxLength) =>
        String(value ?? "")
            .replace(/[\\u0000-\\u001f\\u007f]/g, " ")
            .trim()
            .slice(0, maxLength);
    if (pdpProduct) {
        productId = cleanProductContext(pdpProduct.id, 80) || productId;
        productName = cleanProductContext(pdpProduct.name, 180) || productName;
        productBrand = cleanProductContext(pdpProduct.brand, 100) || productBrand;
        partNumber = cleanProductContext(pdpProduct.partNumber, 120) || partNumber;
    }

    // Preserve direct product-query links while keeping PDP customer data out of the URL.
    if (partNumber && partNumberField && !partNumberField.value.trim()) {
        partNumberField.value = partNumber;
    }
    if ((productId || productName || partNumber) && requirementField && !requirementField.value.trim()) {
        const productLabel = [productBrand, productName].filter(Boolean).join(" ") || "this part";
        const identity = [
            partNumber ? "Part No. " + partNumber : "",
            productId ? "Product ID " + productId : ""
        ].filter(Boolean).join("; ");
        requirementField.value =
            "Please confirm the current selling price and availability for " +
            productLabel +
            (identity ? " (" + identity + ")" : "") +
            ".";
    }

    let requestPartStarted = false;

    const applyHandoffField = (id, key, maxLength) => {
        const field = document.getElementById(id);
        const rawValue = pdpHandoff?.[key];
        if (!field || typeof rawValue !== "string") return;
        const value = rawValue
            .replace(/[\u0000-\u001f\u007f]/g, " ")
            .trim()
            .slice(0, maxLength);
        if (value) field.value = value;
    };

    if (pdpHandoff) requestPartStarted = true;

    if (pdpHandoff) {
        applyHandoffField("name", "name", 120);
        applyHandoffField("phone", "phone", 40);
        applyHandoffField("vehicle", "vehicle", 120);
        applyHandoffField("partnumber", "partnumber", 120);
        applyHandoffField("requirement", "requirement", 2000);
    }

    const markRequestPartStarted = event => {
        if (event && !event.target?.matches?.("input:not(#website), textarea, select")) return;
        if (requestPartStarted) return;
        requestPartStarted = true;
        window.souviksAnalytics?.trackEvent?.("request_part_start", {
            form_type: "request_part"
        });
    };
    form.addEventListener("input", event => markRequestPartStarted(event));
    form.addEventListener("change", event => markRequestPartStarted(event));

    const submitButton = form.querySelector('button[type="submit"]');
    const honeypot = document.getElementById("website");
    const status = ensureStatus(form, "requestPartFormStatus");

    let emailServiceInitialized = false;
    const getEmailClient = () => {
        const client = window.emailjs;
        if (!client || typeof client.init !== "function" || typeof client.send !== "function") {
            throw new Error("Email service is unavailable. Please try again later or contact Souviks.");
        }
        if (!emailServiceInitialized) {
            client.init({ publicKey: "HYXrRpK5XSEAGf5s2" });
            emailServiceInitialized = true;
        }
        return client;
    };

    let submitting = false;

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (submitting) return;
        if (!form.reportValidity()) return;
        if (honeypot?.value.trim()) return;

        const payload = {
            lead_id: `ENQ-${Date.now()}`,
            name: document.getElementById("name")?.value.trim() || "",
            company: document.getElementById("company")?.value.trim() || "",
            phone: document.getElementById("phone")?.value.trim() || "",
            email: document.getElementById("email")?.value.trim() || "",
            vehicle: document.getElementById("vehicle")?.value.trim() || "",
            urgency: document.getElementById("urgency")?.value.trim() || "",
            partnumber: document.getElementById("partnumber")?.value.trim() || "",
            requirement: document.getElementById("requirement")?.value.trim() || ""
        };
        if (!payload.name || !payload.phone || !payload.requirement) return;

        // Direct product-query prefills may be submitted without field edits.
        // Secure PDP session handoffs already recorded their start on the PDP.
        markRequestPartStarted();

        submitting = true;
        setSubmitting(submitButton, true);
        setStatus(status, "Sending your request…");

        try {
            let leadRecorded = false;
            try {
                const recordResult = await window.SouviksAttribution?.recordLead?.(payload.lead_id, "request_part", payload);
                leadRecorded = recordResult?.recorded === true;
                if (!leadRecorded) {
                    logRequestPartIssue("[Souviks Request Part] Lead record was not confirmed.",
                        recordResult?.reason || "no_record_confirmation", "warn");
                }
            } catch (recordError) {
                logRequestPartIssue("[Souviks Request Part] First-party lead recording failed.",
                    recordError, "warn");
            }

            let emailSent = false;
            let emailError = null;
            try {
                const emailClient = getEmailClient();
                await emailClient.send("service_trsy6ll", "template_gpvlrc8", payload);
                emailSent = true;
            } catch (notificationError) {
                emailError = notificationError;
                logRequestPartIssue("[Souviks Request Part] Email notification failed.",
                    notificationError, "error");
            }

            if (!leadRecorded && !emailSent) {
                throw emailError || new Error("The request could not be stored or sent.");
            }

            try {
                // Delivery confirmation and first-party lead storage are separate outcomes.
                if (emailSent) {
                    window.souviksAnalytics?.trackEvent?.("request_part_submit", {
                        form_type: "request_part"
                    });
                }
                if (leadRecorded) {
                    window.souviksAnalytics?.trackLead?.("request_part");
                }
            } catch (analyticsError) {
                logRequestPartIssue("[Souviks Request Part] Submission analytics failed.",
                    analyticsError, "warn");
            }

            form.reset();
            requestPartStarted = false;
            setStatus(status,
                emailSent
                    ? getMessage("success", `Request submitted successfully. Reference: ${payload.lead_id}`)
                    : getMessage("saved", `Request received and saved. Email notification could not be confirmed. Reference: ${payload.lead_id}`),
                "success"
            );
            try {
                showLeadSuccess(payload.lead_id, payload, { emailSent });
            } catch (successUiError) {
                logRequestPartIssue("[Souviks Request Part] Confirmation UI failed after acceptance.",
                    successUiError, "warn");
            }
        } catch (error) {
            logRequestPartIssue("[Souviks Request Part] Submission failed:", error, "error");
            setStatus(status,
                getMessage("error", "Unable to submit your request. Please try again."),
                "error"
            );
        } finally {
            submitting = false;
            setSubmitting(submitButton, false);
        }
    });
});

function logRequestPartIssue(message, error, level = "error") {
    try {
        window.SouviksErrors?.log?.(message, error, level);
    } catch {
        // Diagnostic logging must never block customer feedback.
    }
}

function ensureStatus(form, id) {
    let status = document.getElementById(id);
    if (status) return status;

    status = document.createElement("div");
    status.id = id;
    status.className = "form-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    form.appendChild(status);
    return status;
}

function setStatus(element, message, type = "") {
    if (!element) return;
    element.textContent = message;
    element.className = "form-status";
    if (type) element.classList.add(type);
}

function setSubmitting(button, submitting) {
    if (!button) return;

    if (submitting) {
        button.dataset.defaultText = button.textContent.trim();
        button.disabled = true;
        button.setAttribute("aria-busy", "true");
        button.textContent = "Sending…";
        return;
    }

    button.disabled = false;
    button.removeAttribute("aria-busy");
    button.textContent = button.dataset.defaultText || "Submit Request";
}

function getMessage(key, fallback) {
    const lang = (document.documentElement.lang || "en").toLowerCase();

    const messages = {
        bn: {
            success: "আপনার অনুরোধ সফলভাবে পাঠানো হয়েছে।",
            saved: "আপনার অনুরোধ সংরক্ষিত হয়েছে। ইমেল বিজ্ঞপ্তি পাঠানো নিশ্চিত করা যায়নি।",
            error: "আপনার অনুরোধ পাঠানো যায়নি। আবার চেষ্টা করুন।"
        },
        hi: {
            success: "आपका अनुरोध सफलतापूर्वक भेज दिया गया है।",
            saved: "आपका अनुरोध सुरक्षित कर लिया गया है। ईमेल सूचना भेजे जाने की पुष्टि नहीं हो सकी।",
            error: "आपका अनुरोध भेजा नहीं जा सका। कृपया फिर प्रयास करें।"
        }
    };

    return messages[lang]?.[key] || fallback;
}

function showLeadSuccess(leadId, payload, options = {}) {
    document.querySelectorAll(".lead-success-modal").forEach(modal => modal.remove());

    const closeReturnTarget = document.activeElement;

    const modal = document.createElement("div");
    modal.className = "lead-success-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "requestPartSuccessTitle");
    modal.tabIndex = -1;

    const content = document.createElement("div");
    content.className = "lead-success-content";

    const title = document.createElement("h2");
    title.id = "requestPartSuccessTitle";
    title.textContent = "Request Submitted Successfully";

    const referenceLabel = document.createElement("p");
    referenceLabel.textContent = "Reference Number";

    const reference = document.createElement("h3");
    reference.textContent = leadId;

    const note = document.createElement("p");
    note.textContent = options.emailSent === false
        ? "Your request is saved with Souviks. The email notification could not be confirmed. For a faster response, share the reference below with Souviks on WhatsApp."
        : "We have received your request. For a faster response, you can also share it with Souviks on WhatsApp.";

    const actions = document.createElement("div");
    actions.style.display = "flex";
    actions.style.gap = "12px";
    actions.style.justifyContent = "center";
    actions.style.marginTop = "20px";
    actions.style.flexWrap = "wrap";

    const whatsapp = document.createElement("a");
    whatsapp.href = `https://wa.me/917908215701?text=${encodeURIComponent(
        `Request ${leadId}\n\nName: ${payload.name}\nCompany: ${payload.company}\nPhone: ${payload.phone}\nEmail: ${payload.email}\nVehicle: ${payload.vehicle}\nUrgency: ${payload.urgency}\nPart Number: ${payload.partnumber}\n\nRequirement:\n${payload.requirement}`
    )}`;
    whatsapp.target = "_blank";
    whatsapp.rel = "noopener noreferrer";
    whatsapp.className = "btn btn-primary";
    whatsapp.textContent = "Open WhatsApp";

    const close = document.createElement("button");
    close.type = "button";
    close.className = "btn btn-secondary";
    close.textContent = "Close";

    const focusableSelector = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
    const onKeyDown = event => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeModal();
            return;
        }

        if (event.key !== "Tab") return;

        const focusable = [...modal.querySelectorAll(focusableSelector)].filter(element =>
            !element.hasAttribute("hidden") && element.getAttribute("aria-hidden") !== "true"
        );
        if (!focusable.length) {
            event.preventDefault();
            modal.focus();
            return;
        }

        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || document.activeElement === modal)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };

    const closeModal = () => {
        modal.remove();
        document.removeEventListener("keydown", onKeyDown);
        closeReturnTarget?.focus?.({ preventScroll: true });
    };

    close.addEventListener("click", closeModal);
    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", onKeyDown);

    actions.append(whatsapp, close);
    content.append(title, referenceLabel, reference, note, actions);
    modal.appendChild(content);
    document.body.appendChild(modal);
    close.focus({ preventScroll: true });
}
