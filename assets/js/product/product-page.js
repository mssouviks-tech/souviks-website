/* product.js module extracted from legacy section: pages/product-page.js */

document.addEventListener(
    "DOMContentLoaded",
    async () => {
        if (typeof Products === "undefined") return;
        await Products.hydrateProductPage();
        bindProductDetailInquiryForm();
    }
);

function bindProductDetailInquiryForm() {
    const form = document.querySelector(".pdp-inquiry form");
    if (!form || form.dataset.secureHandoffBound === "true") return;
    form.dataset.secureHandoffBound = "true";

    const HANDOFF_KEY = "souviks:pdp-inquiry-handoff:v1";
    const requestedLanguage = String(document.documentElement.lang || "en").slice(0, 2).toLowerCase();
    const language = ["en", "hi", "bn"].includes(requestedLanguage) ? requestedLanguage : "en";
    const messages = {
        en: {
            required: "Please enter your name, phone number and requirement.",
            storage: "Your details could not be transferred securely. Please try again or use the Request a Part page."
        },
        hi: {
            required: "कृपया अपना नाम, फ़ोन नंबर और आवश्यकता दर्ज करें।",
            storage: "आपकी जानकारी सुरक्षित रूप से आगे नहीं भेजी जा सकी। कृपया फिर प्रयास करें या Request a Part पेज खोलें।"
        },
        bn: {
            required: "আপনার নাম, ফোন নম্বর এবং প্রয়োজনীয় তথ্য লিখুন।",
            storage: "আপনার তথ্য নিরাপদে পাঠানো যায়নি। আবার চেষ্টা করুন অথবা Request a Part পেজ খুলুন।"
        }
    }[language];

    let started = false;
    let status = form.querySelector("[data-pdp-inquiry-status]");
    if (!status) {
        status = document.createElement("div");
        status.className = "form-status";
        status.dataset.pdpInquiryStatus = "true";
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const submit = form.querySelector('button[type="submit"], button:not([type])');
        if (submit) submit.insertAdjacentElement("beforebegin", status);
        else form.appendChild(status);
    }

    const readValue = (id, maxLength) => {
        const field = document.getElementById(id);
        return String(field?.value || "")
            .replace(/[\u0000-\u001f\u007f]/g, " ")
            .trim()
            .slice(0, maxLength);
    };

    const markStarted = () => {
        if (started) return;
        started = true;
        window.souviksAnalytics?.trackEvent?.("request_part_start", {
            form_type: "request_part"
        });
    };

    const isUserField = target =>
        target?.matches?.("#pdpInquiryName, #pdpInquiryPhone, #pdpInquiryVehicle, #pdpInquiryPartNumber, #pdpInquiryRequirement");

    form.addEventListener("input", event => {
        if (isUserField(event.target)) markStarted();
    });
    form.addEventListener("change", event => {
        if (isUserField(event.target)) markStarted();
    });

    form.addEventListener("submit", event => {
        // Never allow native GET submission of customer-entered enquiry details.
        event.preventDefault();

        const fields = {
            name: readValue("pdpInquiryName", 120),
            phone: readValue("pdpInquiryPhone", 40),
            vehicle: readValue("pdpInquiryVehicle", 120),
            partnumber: readValue("pdpInquiryPartNumber", 120),
            requirement: readValue("pdpInquiryRequirement", 2000)
        };

        if (!fields.name || !fields.phone || !fields.requirement) {
            status.textContent = messages.required;
            status.className = "form-status error";
            return;
        }

        markStarted();
        try {
            const createdAt = Date.now();
            window.sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({
                version: 1,
                createdAt,
                fields
            }));
            window.setTimeout(() => {
                try {
                    const pending = JSON.parse(
                        window.sessionStorage.getItem(HANDOFF_KEY) || "null"
                    );
                    if (pending?.createdAt === createdAt) {
                        window.sessionStorage.removeItem(HANDOFF_KEY);
                    }
                } catch {
                    // The Request-a-Part form remains usable if storage is unavailable.
                }
            }, 10 * 60 * 1000);
        } catch {
            try {
                window.sessionStorage.removeItem(HANDOFF_KEY);
            } catch {
                // Storage may be unavailable; keep the visible manual fallback.
            }
            status.textContent = messages.storage;
            status.className = "form-status error";
            return;
        }

        // Product context is public catalogue data; customer-entered details stay in sessionStorage.
        const productHero = form.closest(".pdp-hero");
        const productAction = productHero?.querySelector(
            ".pdp-actions [data-id], .pdp-actions a[href*='/request-part']"
        );
        let actionParams = new URLSearchParams();
        try {
            const href = productAction?.getAttribute("href") || "";
            if (href) {
                actionParams = new URL(href, window.location.origin).searchParams;
            }
        } catch {
            // A malformed optional CTA URL must not block the enquiry handoff.
        }

        const cleanContextValue = (value, maxLength) =>
            String(value ?? "")
                .replace(/[\u0000-\u001f\u007f]/g, " ")
                .trim()
                .slice(0, maxLength);
        const productParams = new URLSearchParams();
        [
            ["product_id", cleanContextValue(
                productAction?.dataset?.id || actionParams.get("product_id"), 80
            )],
            ["part_number", cleanContextValue(
                productAction?.dataset?.part || actionParams.get("part_number"), 120
            )],
            ["product_name", cleanContextValue(
                productAction?.dataset?.name ||
                actionParams.get("product_name") ||
                productHero?.querySelector(".pdp-title")?.textContent, 180
            )],
            ["brand", cleanContextValue(
                productAction?.dataset?.brand || actionParams.get("brand"), 100
            )]
        ].forEach(([key, value]) => {
            if (value) productParams.set(key, value);
        });

        const query = productParams.toString();
        const destination = `/${language}/request-part${query ? `?${query}` : ""}`;
        status.textContent = "";
        window.location.assign(destination);
    });
}
