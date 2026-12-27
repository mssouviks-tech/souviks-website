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
  const requirementCounter = document.getElementById("exportRequirementCount");
  const requirementAnnouncement = document.getElementById("exportRequirementAnnouncement");
  const partsInput = document.getElementById("exportParts");
  const notesInput = document.getElementById("exportNotes");
  const counterMessages = {
    en: count => "Total entered: " + count + " characters",
    hi: count => "कुल दर्ज: " + count + " अक्षर",
    bn: count => "মোট লেখা: " + count + " অক্ষর"
  };
  let requirementAnnouncementTimer = null;
  const updateRequirementCounter = (announce = false) => {
    if (!requirementCounter) return;
    const total = (partsInput?.value || "").length + (notesInput?.value || "").length;
    const locale = document.documentElement.lang || "en";
    const formatted = new Intl.NumberFormat(locale).format(total);
    const message = (counterMessages[locale] || counterMessages.en)(formatted);
    requirementCounter.textContent = message;

    // Keep the visible count current without speaking on every keystroke.
    // A polite screen-reader update is sent only after typing pauses.
    if (announce && requirementAnnouncement) {
      window.clearTimeout(requirementAnnouncementTimer);
      requirementAnnouncementTimer = window.setTimeout(() => {
        requirementAnnouncement.textContent = message;
      }, 900);
    }
  };
  [partsInput, notesInput].filter(Boolean).forEach(element => {
    element.addEventListener("input", () => updateRequirementCounter(true));
  });
  updateRequirementCounter();
  let submitting = false;
  let pendingSubmission = null;
  const value = id => document.getElementById(id)?.value?.trim() || "";
  const setStatus = (message, type = "") => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (type ? " " + type : "");
  };
  const copy = () => {
    const lang = (document.documentElement.lang || "en").toLowerCase();
    const messages = {
      en: {
        sending: "Recording your export enquiry and sending the notification…",
        recordingFailed: id => "We could not confirm the lead record for " + id + ". No email was sent. Retry using the same reference or email info@souviks.co.in with this reference and your full parts requirement.",
        recordingFailedTitle: "We could not confirm the online enquiry record",
        recordingFailedDescription: id => "RFQ " + id + " could not be confirmed in the enquiry register. No email notification was sent. Use the WhatsApp link below or email the full requirement to info@souviks.co.in.",
        recordedTitle: "Your enquiry is recorded; email notification is pending",
        successTitle: "Your export enquiry has been submitted",
        emailFailed: id => "Your enquiry is recorded as " + id + ", but the automatic email notification failed. Retry below or email info@souviks.co.in with this reference.",
        recordedDescription: "Your enquiry has been recorded. The automatic email notification still needs to be sent. Retry below or email info@souviks.co.in with this RFQ reference.",
        successDescription: "Your export enquiry has been recorded and its notification has been sent. Keep this reference when sending drawings or following up with our team.",
        success: id => "Export enquiry submitted. Reference: " + id,
        retry: "Retry using the same RFQ reference",
        sendingButton: "Sending…",
        emailUnavailable: "Email notification is temporarily unavailable."
      },
      hi: {
        sending: "आपकी निर्यात पूछताछ दर्ज की जा रही है और सूचना भेजी जा रही है…",
        recordingFailed: id => id + " का रिकॉर्ड दर्ज होने की पुष्टि नहीं हो सकी। ईमेल नहीं भेजा गया। इसी रेफरेंस के साथ फिर प्रयास करें या इस रेफरेंस और पूरी पार्ट्स आवश्यकता के साथ info@souviks.co.in पर ईमेल करें।",
        recordingFailedTitle: "ऑनलाइन पूछताछ का रिकॉर्ड पुष्टि नहीं हो सका",
        recordingFailedDescription: id => "RFQ " + id + " का रिकॉर्ड पूछताछ रजिस्टर में पुष्टि नहीं हो सका। ईमेल सूचना नहीं भेजी गई। नीचे WhatsApp लिंक का उपयोग करें या पूरी आवश्यकता info@souviks.co.in पर ईमेल करें।",
        recordedTitle: "आपकी पूछताछ दर्ज है; ईमेल सूचना भेजना बाकी है",
        successTitle: "आपकी निर्यात पूछताछ भेज दी गई है",
        emailFailed: id => "आपकी पूछताछ " + id + " के रूप में दर्ज है, लेकिन ईमेल सूचना नहीं भेजी जा सकी। नीचे फिर प्रयास करें या इस रेफरेंस के साथ info@souviks.co.in पर ईमेल करें।",
        recordedDescription: "आपकी पूछताछ दर्ज हो गई है। स्वचालित ईमेल सूचना अभी नहीं भेजी जा सकी। नीचे फिर प्रयास करें या इस RFQ रेफरेंस के साथ info@souviks.co.in पर ईमेल करें।",
        successDescription: "आपकी निर्यात पूछताछ दर्ज हो गई है और इसकी सूचना भेज दी गई है। ड्रॉइंग भेजते या हमारी टीम से संपर्क करते समय यह रेफरेंस रखें।",
        success: id => "निर्यात पूछताछ भेज दी गई। रेफरेंस: " + id,
        retry: "इसी RFQ रेफरेंस से फिर प्रयास करें",
        sendingButton: "भेजा जा रहा है…",
        emailUnavailable: "ईमेल सूचना सेवा अस्थायी रूप से उपलब्ध नहीं है।"
      },
      bn: {
        sending: "আপনার রপ্তানি অনুসন্ধান নথিভুক্ত করে বিজ্ঞপ্তি পাঠানো হচ্ছে…",
        recordingFailed: id => id + " রেফারেন্সের লিড রেকর্ড নিশ্চিত করা যায়নি। কোনো ইমেল পাঠানো হয়নি। একই রেফারেন্স ও সম্পূর্ণ পার্টসের বিবরণসহ info@souviks.co.in-এ ইমেল করুন অথবা আবার চেষ্টা করুন।",
        recordingFailedTitle: "অনলাইন অনুসন্ধানের রেকর্ড নিশ্চিত করা যায়নি",
        recordingFailedDescription: id => "RFQ " + id + " অনুসন্ধান রেজিস্টারে নিশ্চিত করা যায়নি। কোনো ইমেল বিজ্ঞপ্তি পাঠানো হয়নি। নিচের WhatsApp লিঙ্ক ব্যবহার করুন অথবা সম্পূর্ণ প্রয়োজন info@souviks.co.in-এ ইমেল করুন।",
        recordedTitle: "আপনার অনুসন্ধান নথিভুক্ত হয়েছে; ইমেল বিজ্ঞপ্তি পাঠানো বাকি",
        successTitle: "আপনার রপ্তানি অনুসন্ধান পাঠানো হয়েছে",
        emailFailed: id => "আপনার অনুসন্ধান " + id + " রেফারেন্সে নথিভুক্ত হয়েছে, কিন্তু স্বয়ংক্রিয় ইমেল বিজ্ঞপ্তি পাঠানো যায়নি। নিচে আবার চেষ্টা করুন অথবা এই রেফারেন্সসহ info@souviks.co.in-এ ইমেল করুন।",
        recordedDescription: "আপনার অনুসন্ধান নথিভুক্ত হয়েছে। স্বয়ংক্রিয় ইমেল বিজ্ঞপ্তি এখনও পাঠানো যায়নি। নিচে আবার চেষ্টা করুন অথবা এই RFQ রেফারেন্সসহ info@souviks.co.in-এ ইমেল করুন।",
        successDescription: "আপনার রপ্তানি অনুসন্ধান নথিভুক্ত হয়েছে এবং বিজ্ঞপ্তি পাঠানো হয়েছে। ড্রয়িং পাঠানো বা আমাদের দলের সঙ্গে যোগাযোগের সময় এই রেফারেন্সটি ব্যবহার করুন।",
        success: id => "রপ্তানি অনুসন্ধান পাঠানো হয়েছে। রেফারেন্স: " + id,
        retry: "একই RFQ রেফারেন্স দিয়ে আবার চেষ্টা করুন",
        sendingButton: "পাঠানো হচ্ছে…",
        emailUnavailable: "ইমেল বিজ্ঞপ্তি পরিষেবা সাময়িকভাবে উপলব্ধ নয়।"
      }
    };
    return messages[lang] || messages.en;
  };
  const cleanText = (value, max) => {
    const cleaned = String(value ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ").trim();
    return Number.isFinite(max) ? cleaned.slice(0, max) : cleaned;
  };
  const buyerLabels = {
    importer: "Importer", wholesaler_distributor: "Wholesaler / distributor",
    parts_retailer: "Parts retailer", workshop: "Workshop / service centre",
    fleet: "Fleet / maintenance operator", other: "Other business buyer"
  };
  const incotermLabels = {
    advise: "Please advise based on the shipment",
    EXW: "EXW — Ex Works",
    FCA: "FCA — Free Carrier",
    CPT: "CPT — Carriage Paid To",
    CIP: "CIP — Carriage and Insurance Paid To",
    DAP: "DAP — Delivered at Place",
    DPU: "DPU — Delivered at Place Unloaded",
    DDP: "DDP — Delivered Duty Paid",
    FAS: "FAS — Free Alongside Ship",
    FOB: "FOB — Free On Board",
    CFR: "CFR — Cost and Freight",
    CIF: "CIF — Cost Insurance and Freight"
  };
  const partConditionLabels = {
    not_specified: "Not specified — please advise",
    new_unused: "New / unused",
    remanufactured_reconditioned: "Remanufactured / reconditioned (subject to confirmation)",
    used_secondhand: "Used / second-hand (subject to destination import rules)",
    mixed_per_line: "Mixed — specify condition per line"
  };
  const lockFields = locked => {
    form.querySelectorAll("input, select, textarea").forEach(element => {
      if (element !== honeypot) element.disabled = locked;
    });
  };
  const showReference = (submission, description, title, state = "success") => {
    if (successReference) successReference.textContent = submission.leadId;
    if (successPanel) {
      const heading = successPanel.querySelector("h3");
      const paragraph = successPanel.querySelector("p");
      successPanel.classList.remove("is-error", "is-pending");
      if (state === "error") successPanel.classList.add("is-error");
      else if (state === "pending") successPanel.classList.add("is-pending");
      if (heading && title) heading.textContent = title;
      if (paragraph) paragraph.textContent = description;
      successPanel.hidden = false;
    }
    if (whatsapp) {
      const fields = submission.fields;
      const payload = submission.payload;
      const partsLineCount = fields.parts_list.split(/\r?\n/).filter(line => line.trim()).length;
      // Keep WhatsApp recovery compact while showing a useful sample of the requested parts.
      // The complete, uncapped list and notes remain in the CRM under this RFQ reference.
      const partsPreview = cleanText(fields.parts_list)
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean)
        .slice(0, 2)
        .map(line => line.length > 120 ? line.slice(0, 117) + "..." : line)
        .join(" | ") || "Not specified";
      const message = [
        "Souviks export RFQ: " + submission.leadId,
        "Buyer: " + payload.name,
        "Company: " + payload.company,
        "Email: " + payload.email,
        "Phone / WhatsApp: " + payload.phone,
        "Buyer type: " + (buyerLabels[fields.buyer_type] || fields.buyer_type),
        "Destination: " + fields.destination_city + ", " + fields.destination_country,
        "Postal code / port: " + (fields.destination_postcode || "Not specified"),
        "Quote currency: " + fields.currency,
        "Freight preference: " + (fields.freight_mode || "Please advise"),
        "Incoterm preference: " + (incotermLabels[fields.preferred_incoterm] || "Please advise") + " (subject to confirmation)",
        "Supply preference: " + fields.supply_preference,
        "Requested parts condition: " + (partConditionLabels[fields.part_condition] || "Not specified — please advise"),
        "Vehicle / application: " + payload.vehicle,
        "Required-by date: " + (fields.need_by || "Not specified"),
        "Parts lines: " + partsLineCount,
        "Parts preview: " + partsPreview,
        "Please email the complete parts list, notes and any drawings to info@souviks.co.in with this RFQ reference."
      ].join("\n");
      whatsapp.href = "https://wa.me/917908215701?text=" + encodeURIComponent(message);
      whatsapp.hidden = false;
    }
  };

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting || honeypot?.value.trim()) return;
    if (!pendingSubmission && !form.reportValidity()) return;

    if (!pendingSubmission) {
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
        part_condition: value("exportCondition"),
        need_by: value("exportNeedBy"), parts_list: cleanText(value("exportParts")),
        notes: cleanText(value("exportNotes"))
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
        "Requested parts condition: " + (partConditionLabels[fields.part_condition] || "Not specified — please advise"),
        "Vehicle / application: " + vehicle,
        "Required-by date: " + (fields.need_by || "Not specified"),
        "", "PARTS AND QUANTITIES", fields.parts_list, "", "ADDITIONAL NOTES",
        fields.notes || "None", "",
        "Commercial defaults: INR or USD; SKU-specific MOQ; advance payment; quotation validity 15 days.",
        "Incoterm, freight, duties, delivery feasibility and product availability require order-specific confirmation."
      ].join("\n");
      const partsLineCount = fields.parts_list.split(/\r?\n/).filter(line => line.trim()).length;
      const notificationMessage = [
        "NEW INTERNATIONAL EXPORT RFQ",
        "RFQ reference: " + leadId,
        "Buyer: " + cleanText(value("exportName"), 120),
        "Company: " + cleanText(value("exportCompany"), 160),
        "Phone / WhatsApp: " + cleanText(value("exportPhone"), 40),
        "Email: " + cleanText(value("exportEmail"), 254),
        "Buyer type: " + (buyerLabels[buyerType] || buyerType),
        "Destination: " + fields.destination_city + ", " + fields.destination_country,
        "Postal code / port: " + (fields.destination_postcode || "Not specified"),
        "Quote currency: " + fields.currency,
        "Freight preference: " + (fields.freight_mode || "Advise"),
        "Requested Incoterm: " + (incotermLabels[fields.preferred_incoterm] || "Please advise; subject to confirmation"),
        "Supply preference: " + fields.supply_preference,
        "Requested parts condition: " + (partConditionLabels[fields.part_condition] || "Not specified — please advise"),
        "Vehicle / application: " + vehicle,
        "Required-by date: " + (fields.need_by || "Not specified"),
        "Parts lines: " + partsLineCount,
        "Full parts list and additional notes are stored in the sales CRM under this reference."
      ].join("\n");
      const payload = {
        lead_id: leadId, name: cleanText(value("exportName"), 120),
        company: cleanText(value("exportCompany"), 160), phone: cleanText(value("exportPhone"), 40),
        email: cleanText(value("exportEmail"), 254),
        gst: "",
        location: [fields.destination_city, fields.destination_country, fields.destination_postcode]
          .filter(Boolean).join(", "),
        message: notificationMessage,
        rfq_items: "Full parts list and notes are stored in CRM under reference " + leadId + ".",
        vehicle,
        urgency: fields.need_by,
        partnumber: "",
        requirement: notificationMessage
      };
      if (!payload.name || !payload.company || !payload.phone || !payload.email ||
          !fields.destination_country || !fields.destination_city || !fields.parts_list) return;
      pendingSubmission = { leadId, fields, requirement, payload, leadRecorded: false, analyticsTracked: false, emailSent: false };
    }

    submitting = true;
    const submission = pendingSubmission;
    const messages = copy();
    if (submit) {
      submit.dataset.defaultText ||= submit.textContent.trim();
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      submit.textContent = messages.sendingButton;
    }
    setStatus(messages.sending);
    form.setAttribute("aria-busy", "true");
    try {
      // Persist through the existing IP-rate-limited RPC before sending EmailJS.
      // This prevents the normal browser flow from sending email when lead intake
      // is unavailable or the public lead rate limit has been reached.
      if (!submission.leadRecorded) {
        const recordLead = window.SouviksAttribution?.recordLead;
        if (typeof recordLead !== "function") throw new Error("lead_recording_unavailable");
        const recorded = await recordLead(submission.leadId, "rfq_guest", {
          ...submission.payload, lead_details: submission.requirement
        });
        if (recorded?.recorded !== true && recorded?.duplicate !== true) {
          throw new Error("lead_recording_failed:" + String(recorded?.reason || "not_recorded"));
        }
        submission.leadRecorded = true;
        lockFields(true);
      }
      if (!submission.analyticsTracked) {
        try {
          window.souviksAnalytics?.trackLead?.("export_rfq");
        } catch (analyticsError) {
          window.SouviksErrors?.log?.("[Souviks Export RFQ] Lead analytics event failed:", analyticsError, "warn");
        }
        submission.analyticsTracked = true;
      }

      if (typeof window.emailjs === "undefined" || typeof window.emailjs.send !== "function") {
        throw new Error("email_service_unavailable");
      }
      window.emailjs.init({ publicKey: "HYXrRpK5XSEAGf5s2" });
      await window.emailjs.send("service_trsy6ll", "template_gpvlrc8", submission.payload);
      submission.emailSent = true;
      showReference(submission, messages.successDescription, messages.successTitle);
      form.reset();
      form.hidden = true;
      successPanel?.focus?.({ preventScroll: true });
      setStatus(messages.success(submission.leadId), "success");
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Export RFQ] Submission failed:", error, "error");
      if (submission.leadRecorded) {
        // Keep the original values locked and reuse the same reference on retry.
        showReference(submission, messages.recordedDescription, messages.recordedTitle, "pending");
        successPanel?.focus?.({ preventScroll: true });
        if (submit) submit.textContent = messages.retry;
        setStatus(messages.emailFailed(submission.leadId), "error");
      } else {
        showReference(submission, messages.recordingFailedDescription(submission.leadId), messages.recordingFailedTitle, "error");
        successPanel?.focus?.({ preventScroll: true });
        lockFields(true);
        if (submit) submit.textContent = messages.retry;
        setStatus(messages.recordingFailed(submission.leadId), "error");
      }
    } finally {
      form.removeAttribute("aria-busy");
      submitting = false;
      if (submit) {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        if (pendingSubmission && !submission.emailSent) submit.textContent = messages.retry;
        else if (!submission.emailSent) submit.textContent = submit.dataset.defaultText || "Submit Export RFQ";
      }
    }
  });
});
