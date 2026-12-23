/* Shared core is loaded by the HTML page before this bundle. */

/* Global export RFQ: separate from domestic cart and inbound global-sourcing enquiries. */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("globalExportForm");
  if (!form) return;

  // Offer normalized ISO 3166-1 country names without blocking free-text destinations.
  const countryInput = document.getElementById("exportCountry");
  const countryList = document.getElementById("exportCountryOptions");
  if (countryInput && countryList && typeof Intl.DisplayNames === "function") {
    try {
      const locale = document.documentElement.lang || "en";
      const regionNames = new Intl.DisplayNames([locale, "en"], { type: "region" });
      const countryCodes = ["AD","AE","AF","AG","AI","AL","AM","AO","AQ","AR","AS","AT","AU","AW","AX","AZ","BA","BB","BD","BE","BF","BG","BH","BI","BJ","BL","BM","BN","BO","BQ","BR","BS","BT","BV","BW","BY","BZ","CA","CC","CD","CF","CG","CH","CI","CK","CL","CM","CN","CO","CR","CU","CV","CW","CX","CY","CZ","DE","DJ","DK","DM","DO","DZ","EC","EE","EG","EH","ER","ES","ET","FI","FJ","FK","FM","FO","FR","GA","GB","GD","GE","GF","GG","GH","GI","GL","GM","GN","GP","GQ","GR","GS","GT","GU","GW","GY","HK","HM","HN","HR","HT","HU","ID","IE","IL","IM","IN","IO","IQ","IR","IS","IT","JE","JM","JO","JP","KE","KG","KH","KI","KM","KN","KP","KR","KW","KY","KZ","LA","LB","LC","LI","LK","LR","LS","LT","LU","LV","LY","MA","MC","MD","ME","MF","MG","MH","MK","ML","MM","MN","MO","MP","MQ","MR","MS","MT","MU","MV","MW","MX","MY","MZ","NA","NC","NE","NF","NG","NI","NL","NO","NP","NR","NU","NZ","OM","PA","PE","PF","PG","PH","PK","PL","PM","PN","PR","PS","PT","PW","PY","QA","RE","RO","RS","RU","RW","SA","SB","SC","SD","SE","SG","SH","SI","SJ","SK","SL","SM","SN","SO","SR","SS","ST","SV","SX","SY","SZ","TC","TD","TF","TG","TH","TJ","TK","TL","TM","TN","TO","TR","TT","TV","TW","TZ","UA","UG","UM","US","UY","UZ","VA","VC","VE","VG","VI","VN","VU","WF","WS","YE","YT","ZA","ZM","ZW"];
      const countryNames = countryCodes
        .map(code => ({ code, name: regionNames.of(code) }))
        .filter(item => item.name && item.name !== item.code)
        .sort((left, right) => left.name.localeCompare(right.name, locale));
      const options = document.createDocumentFragment();
      countryNames.forEach(item => {
        const option = document.createElement("option");
        option.value = item.name;
        option.label = item.code;
        options.appendChild(option);
      });
      countryList.replaceChildren(options);
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Export RFQ] Country suggestions unavailable.", error, "warn");
    }
  }
  const status = document.getElementById("exportFormStatus");
  const submit = form.querySelector('button[type="submit"]');
  const honeypot = document.getElementById("exportWebsite");
  const successPanel = document.getElementById("exportSuccess");
  const successReference = document.getElementById("exportSuccessReference");
  const whatsapp = document.getElementById("exportWhatsapp");
  let submitting = false;
  const value = id => document.getElementById(id)?.value?.trim() || "";
  const setStatus = (message, type = "") => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (type ? " " + type : "");
  };
  const cleanText = (value, max = 4000) =>
    String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").trim().slice(0, max);
  const buyerLabels = {
    importer: "Importer", wholesaler_distributor: "Wholesaler / distributor",
    parts_retailer: "Parts retailer", workshop: "Workshop / service centre",
    fleet: "Fleet / maintenance operator", other: "Other business buyer"
  };
  const incotermLabels = {
    advise: "Please advise based on the shipment",
    other_preference: "Buyer has a preferred Incoterm; details are in the additional notes"
  };
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;
    if (honeypot?.value.trim()) return;
    const leadId = "RFQ-" + Date.now();
    const buyerType = value("exportBuyer");
    const vehicle = [
      ["Make", value("exportVehicleMake")], ["Model", value("exportVehicleModel")],
      ["Engine / year / application", value("exportEngine")]
    ].filter(([, field]) => field).map(([label, field]) => label + ": " + field).join(" | ") || "Not specified";
    const fields = {
      destination_country: value("exportCountry"), destination_city: value("exportCity"),
      destination_postcode: value("exportPostcode"), buyer_type: buyerType,
      currency: value("exportCurrency"), freight_mode: value("exportFreight"),
      preferred_incoterm: value("exportIncoterm"), supply_preference: value("exportAvailability"),
      need_by: value("exportNeedBy"), parts_list: cleanText(value("exportParts"), 12000),
      notes: cleanText(value("exportNotes"), 4000)
    };
    const requirement = [
      "SOUVIKS — INTERNATIONAL EXPORT RFQ", "RFQ reference: " + leadId,
      "Company: " + cleanText(value("exportCompany"), 160),
      "Buyer type: " + (buyerLabels[buyerType] || buyerType),
      "Destination: " + fields.destination_city + ", " + fields.destination_country,
      "Postal code / port: " + (fields.destination_postcode || "Not specified"),
      "Quote currency: " + fields.currency,
      "Freight preference: " + (fields.freight_mode || "Advise"),
      "Requested Incoterm: " + (incotermLabels[fields.preferred_incoterm] || "Please advise; subject to confirmation"),
      "Supply preference: " + fields.supply_preference,
      "Vehicle / application: " + vehicle,
      "Required-by date: " + (fields.need_by || "Not specified"),
      "", "PARTS AND QUANTITIES", fields.parts_list, "", "ADDITIONAL NOTES",
      fields.notes || "None", "",
      "Commercial defaults: INR or USD; SKU-specific MOQ; advance payment; quotation validity 15 days.",
      "Incoterm, freight, duties, delivery feasibility and product availability require order-specific confirmation."
    ].join("\n");
    const payload = {
      lead_id: leadId, name: cleanText(value("exportName"), 120),
      company: cleanText(value("exportCompany"), 160), phone: cleanText(value("exportPhone"), 40),
      email: cleanText(value("exportEmail"), 254),
      gst: "",
      location: [fields.destination_city, fields.destination_country, fields.destination_postcode]
        .filter(Boolean).join(", "),
      message: requirement,
      rfq_items: fields.parts_list,
      vehicle,
      urgency: fields.need_by,
      partnumber: "",
      requirement
    };
    if (!payload.name || !payload.company || !payload.phone || !payload.email ||
        !fields.destination_country || !fields.destination_city || !fields.parts_list) return;
    submitting = true;
    if (submit) {
      submit.dataset.defaultText = submit.textContent.trim();
      submit.disabled = true; submit.setAttribute("aria-busy", "true");
      submit.textContent = document.documentElement.lang === "hi" ? "भेजा जा रहा है…" :
        document.documentElement.lang === "bn" ? "পাঠানো হচ্ছে…" : "Sending…";
    }
    setStatus(document.documentElement.lang === "hi" ? "आपकी निर्यात पूछताछ भेजी जा रही है…" :
      document.documentElement.lang === "bn" ? "আপনার রপ্তানি অনুসন্ধান পাঠানো হচ্ছে…" : "Sending your export enquiry…");
    try {
      if (typeof window.emailjs === "undefined" || typeof window.emailjs.send !== "function") {
        throw new Error("Email service unavailable.");
      }
      window.emailjs.init({ publicKey: "HYXrRpK5XSEAGf5s2" });
      await window.emailjs.send("service_trsy6ll", "template_gpvlrc8", payload);
      try {
        const recorded = await window.SouviksAttribution?.recordLead?.(leadId, "rfq_guest", {
          ...payload, lead_details: requirement
        });
        if (recorded?.recorded !== true) {
          window.SouviksErrors?.log?.("[Souviks Export RFQ] Lead attribution record was not confirmed.", recorded, "warn");
        }
        window.souviksAnalytics?.trackLead?.("export_rfq");
      } catch (analyticsError) {
        window.SouviksErrors?.log?.("[Souviks Export RFQ] Lead recording failed after email delivery.", analyticsError, "warn");
      }
      if (successReference) successReference.textContent = leadId;
      if (successPanel) successPanel.hidden = false;
      if (whatsapp) {
        const message = "Souviks export RFQ " + leadId + "\nCompany: " + payload.company +
          "\nDestination: " + fields.destination_city + ", " + fields.destination_country +
          "\nCurrency: " + fields.currency + "\n\nParts:\n" + fields.parts_list;
        whatsapp.href = "https://wa.me/917908215701?text=" + encodeURIComponent(message);
        whatsapp.hidden = false;
      }
      form.reset(); form.hidden = true;
      successPanel?.focus?.({ preventScroll: true });
      setStatus(document.documentElement.lang === "hi" ? "निर्यात पूछताछ भेज दी गई। रेफरेंस: " + leadId :
        document.documentElement.lang === "bn" ? "রপ্তানি অনুসন্ধান পাঠানো হয়েছে। রেফারেন্স: " + leadId :
        "Export enquiry submitted. Reference: " + leadId, "success");
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Export RFQ] Submission failed:", error, "error");
      setStatus(document.documentElement.lang === "hi" ? "पूछताछ भेजी नहीं जा सकी। फिर प्रयास करें या info@souviks.co.in पर ईमेल करें।" :
        document.documentElement.lang === "bn" ? "অনুসন্ধান পাঠানো যায়নি। আবার চেষ্টা করুন অথবা info@souviks.co.in-এ ইমেল করুন।" :
        "Unable to submit the enquiry. Please try again or email info@souviks.co.in.", "error");
    } finally {
      submitting = false;
      if (submit) {
        submit.disabled = false; submit.removeAttribute("aria-busy");
        submit.textContent = submit.dataset.defaultText || "Submit Export RFQ";
      }
    }
  });
});
