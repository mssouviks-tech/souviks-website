/* Global Sourcing enquiry form with private image/video uploads. */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("globalSourcingForm");
  if (!form) return;

  const status = document.getElementById("globalSourcingFormStatus");
  const followup = document.getElementById("globalSourcingWhatsApp");
  const submit = form.querySelector('button[type="submit"]');
  const honeypot = document.getElementById("sourceWebsite");
  const mediaInput = document.getElementById("sourceMediaFiles");
  const mediaPreview = document.getElementById("sourceMediaPreview");
  const mediaStatus = document.getElementById("sourceMediaStatus");
  const mediaProgress = document.getElementById("sourceMediaProgress");
  const mediaProgressLabel = document.getElementById("sourceMediaProgressLabel");
  const successPanel = document.getElementById("globalSourcingSuccess");
  const successReference = document.getElementById("globalSourcingSuccessReference");
  const successDetails = document.getElementById("globalSourcingSuccessDetails");
  const newEnquiryButton = document.getElementById("globalSourcingNewEnquiry");

  const MAX_FILES = 5;
  const MAX_FILE_BYTES = 20 * 1024 * 1024;
  const MAX_TOTAL_BYTES = 50 * 1024 * 1024;
  const BUCKET = "global-sourcing-media";
  const SUPABASE_URL = "https://kjxrfmujzdxatpgegqcs.supabase.co";
  const SUPABASE_STORAGE_URL = "https://kjxrfmujzdxatpgegqcs.storage.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_lw2angemSUxOJrcLdbyTDw_0hQbCj3x";
  const MIME_BY_EXTENSION = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    avif: "image/avif",
    heic: "image/heic",
    heif: "image/heif",
    mp4: "video/mp4",
    mov: "video/quicktime",
    webm: "video/webm",
    "3gp": "video/3gpp",
    pdf: "application/pdf",
    csv: "text/csv",
    xls: "application/vnd.ms-excel",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  };
  const COPY = {
    en: {
      tooMany: "You can attach up to 5 files.",
      tooLarge: "Each file must be 20 MB or smaller.",
      totalLarge: "The total attachment size must be 50 MB or smaller.",
      unsupported: "Unsupported file. Choose a supported image, video, PDF or spreadsheet.",
      selected: count => count + " file(s) selected.",
      uploading: (index, total, name) => "Uploading " + index + " of " + total + ": " + name,
      uploadDone: count => count + " file(s) uploaded securely. Sending your enquiry…",
      uploadError: "A file could not be uploaded. Check your connection and try again.",
      remove: "Remove",
      uploadUnavailable: "The secure upload service is unavailable. Please try again.",
      expiry: "Private links are valid for 7 days."
    },
    hi: {
      tooMany: "आप अधिकतम 5 फ़ाइलें जोड़ सकते हैं।",
      tooLarge: "हर फ़ाइल 20 MB या उससे कम होनी चाहिए।",
      totalLarge: "सभी संलग्न फ़ाइलों का कुल आकार 50 MB या उससे कम होना चाहिए।",
      unsupported: "यह फ़ाइल समर्थित नहीं है। समर्थित फोटो, वीडियो, PDF या स्प्रेडशीट चुनें।",
      selected: count => count + " फ़ाइल(ें) चुनी गईं।",
      uploading: (index, total, name) => total + " में से " + index + " अपलोड हो रही है: " + name,
      uploadDone: count => count + " फ़ाइल(ें) सुरक्षित रूप से अपलोड हो गईं। पूछताछ भेजी जा रही है…",
      uploadError: "एक फ़ाइल अपलोड नहीं हो सकी। कनेक्शन जाँचकर फिर प्रयास करें।",
      remove: "हटाएँ",
      uploadUnavailable: "सुरक्षित अपलोड सेवा उपलब्ध नहीं है। कृपया फिर प्रयास करें।",
      expiry: "निजी लिंक 7 दिनों तक मान्य रहेंगे।"
    },
    bn: {
      tooMany: "সর্বোচ্চ ৫টি ফাইল যোগ করতে পারবেন।",
      tooLarge: "প্রতিটি ফাইল ২০ MB বা তার কম হতে হবে।",
      totalLarge: "সব সংযুক্ত ফাইলের মোট আকার ৫০ MB বা তার কম হতে হবে।",
      unsupported: "এই ফাইলটি সমর্থিত নয়। সমর্থিত ছবি, ভিডিও, PDF বা স্প্রেডশিট বেছে নিন।",
      selected: count => count + "টি ফাইল নির্বাচিত হয়েছে।",
      uploading: (index, total, name) => total + "টির মধ্যে " + index + " নম্বর আপলোড হচ্ছে: " + name,
      uploadDone: count => count + "টি ফাইল নিরাপদে আপলোড হয়েছে। অনুসন্ধান পাঠানো হচ্ছে…",
      uploadError: "একটি ফাইল আপলোড করা যায়নি। সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      remove: "সরান",
      uploadUnavailable: "নিরাপদ আপলোড পরিষেবা উপলব্ধ নয়। আবার চেষ্টা করুন।",
      expiry: "ব্যক্তিগত লিঙ্ক ৭ দিন পর্যন্ত বৈধ থাকবে।"
    }
  };
  const lang = (document.documentElement.lang || "en").toLowerCase();
  const copy = COPY[lang] || COPY.en;
  const mediaClient = window.SouviksSupabase?.createClient?.(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY,
    { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true } }
  );

  let submitting = false;
  let selectedFiles = [];
  let enquiryId = "";
  let uploadedMedia = null;

  const value = id => document.getElementById(id)?.value?.trim() || "";

  // Product-reference buttons add the selected family to the enquiry field.
  document.querySelectorAll("[data-sourcing-reference]").forEach(link => {
    link.addEventListener("click", () => {
      const productField = document.getElementById("sourceProduct");
      const selectedReference = link.dataset.sourcingReference?.trim();
      if (!productField || !selectedReference) return;
      const existing = productField.value.trim();
      const selections = existing ? existing.split(/\\n+/).map(item => item.trim()) : [];
      if (!selections.includes(selectedReference)) {
        productField.value = existing ? existing + "\\n" + selectedReference : selectedReference;
      }
    });
  });

  const setStatus = (message, type = "") => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (type ? " " + type : "");
  };
  const setMediaStatus = (message, type = "") => {
    if (!mediaStatus) return;
    mediaStatus.textContent = message || "";
    mediaStatus.className = "global-sourcing-media-status" + (type ? " " + type : "");
  };
  const formatBytes = bytes => {
    if (bytes < 1024 * 1024) return Math.max(1, Math.round(bytes / 1024)) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };
  const currentTotalBytes = () => selectedFiles.reduce((sum, item) => sum + item.file.size, 0);
  const mediaSignature = () => selectedFiles
    .map(item => [item.file.name, item.file.size, item.file.lastModified, item.mime].join(":"))
    .join("|");

  function setProgress(value, label = "") {
    if (mediaProgress) {
      mediaProgress.hidden = false;
      mediaProgress.value = Math.max(0, Math.min(100, value));
    }
    if (mediaProgressLabel) mediaProgressLabel.textContent = label;
  }

  function hideProgress() {
    if (mediaProgress) {
      mediaProgress.value = 0;
      mediaProgress.hidden = true;
    }
    if (mediaProgressLabel) mediaProgressLabel.textContent = "";
  }

  async function invokeMedia(body) {
    if (!mediaClient?.functions?.invoke) throw new Error("media_service_unavailable");
    const { data, error } = await mediaClient.functions.invoke("global-sourcing-media", { body });
    if (error || !data?.ok) {
      const code = String(data?.error || error?.message || "media_request_failed");
      throw new Error(code);
    }
    return data;
  }

  async function removeUploadedBatch(batch) {
    if (!batch?.files?.length || !batch.enquiryId) return;
    try {
      await invokeMedia({
        action: "delete_uploads",
        enquiry_id: batch.enquiryId,
        paths: batch.files.map(file => file.path)
      });
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Global Sourcing] Private media cleanup failed:", error, "warn");
    }
  }

  function clearUploadedBatch() {
    const previous = uploadedMedia;
    uploadedMedia = null;
    if (previous) void removeUploadedBatch(previous);
  }

  function detectMime(file) {
    const extension = String(file.name || "").split(".").pop().toLowerCase();
    const expectedMime = MIME_BY_EXTENSION[extension];
    let mime = String(file.type || "").toLowerCase();
    if (mime === "image/jpg") mime = "image/jpeg";
    if (extension === "csv" && ["application/vnd.ms-excel", "application/csv", "text/plain"].includes(mime)) {
      mime = "text/csv";
    }
    if (!mime || mime === "application/octet-stream") mime = expectedMime || "";
    if (!expectedMime || mime !== expectedMime) return "";
    return mime;
  }

  function renderPreviews() {
    if (!mediaPreview) return;
    mediaPreview.replaceChildren();

    selectedFiles.forEach((item, index) => {
      const card = document.createElement("div");
      card.className = "global-sourcing-media-item";

      if (item.mime.startsWith("video/")) {
        const video = document.createElement("video");
        video.className = "global-sourcing-media-thumb";
        video.src = item.previewUrl;
        video.muted = true;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", item.file.name);
        card.appendChild(video);
      } else if (item.mime.startsWith("image/")) {
        const image = document.createElement("img");
        image.className = "global-sourcing-media-thumb";
        image.src = item.previewUrl;
        image.alt = item.file.name;
        card.appendChild(image);
      } else {
        const fileIcon = document.createElement("div");
        fileIcon.className = "global-sourcing-media-file-icon global-sourcing-media-document";
        fileIcon.setAttribute("aria-hidden", "true");
        fileIcon.textContent = String(item.file.name).split(".").pop().toUpperCase();
        card.appendChild(fileIcon);
      }

      const details = document.createElement("div");
      details.className = "global-sourcing-media-details";
      const name = document.createElement("span");
      name.className = "global-sourcing-media-name";
      name.textContent = item.file.name;
      const meta = document.createElement("span");
      meta.className = "global-sourcing-media-meta";
      const kind = item.mime.startsWith("video/") ? "VIDEO" : item.mime.startsWith("image/") ? "IMAGE" : "DOCUMENT";
      meta.textContent = kind + " · " + formatBytes(item.file.size);
      details.append(name, meta);

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "global-sourcing-media-remove";
      remove.textContent = "×";
      remove.setAttribute("aria-label", copy.remove + " " + item.file.name);
      remove.addEventListener("click", () => {
        clearUploadedBatch();
        URL.revokeObjectURL(item.previewUrl);
        selectedFiles.splice(index, 1);
        if (selectedFiles.length === 0) enquiryId = "";
        setMediaStatus(selectedFiles.length ? copy.selected(selectedFiles.length) : "");
        renderPreviews();
      });

      card.append(details, remove);
      mediaPreview.appendChild(card);
    });
  }

  function addSelectedFiles(files) {
    if (!files.length) return;
    clearUploadedBatch();

    let rejected = "";
    for (const file of files) {
      if (selectedFiles.length >= MAX_FILES) {
        rejected = copy.tooMany;
        break;
      }
      const mime = detectMime(file);
      if (!mime) {
        rejected = copy.unsupported;
        continue;
      }
      if (file.size < 1 || file.size > MAX_FILE_BYTES) {
        rejected = copy.tooLarge;
        continue;
      }
      if (currentTotalBytes() + file.size > MAX_TOTAL_BYTES) {
        rejected = copy.totalLarge;
        continue;
      }
      const signature = [file.name, file.size, file.lastModified, mime].join(":");
      if (selectedFiles.some(item => item.signature === signature)) continue;
      selectedFiles.push({
        file,
        mime,
        signature,
        previewUrl: URL.createObjectURL(file)
      });
    }

    if (selectedFiles.length === 0) enquiryId = "";
    setMediaStatus(rejected || (selectedFiles.length ? copy.selected(selectedFiles.length) : ""));
    renderPreviews();
  }

  mediaInput?.addEventListener("change", () => {
    const files = Array.from(mediaInput.files || []);
    mediaInput.value = "";
    addSelectedFiles(files);
  });

  async function createUploadTicket(file, mime, leadId) {
    return await invokeMedia({
      action: "create_upload",
      enquiry_id: leadId,
      file_name: file.name,
      mime_type: mime,
      file_size: file.size
    });
  }

  function uploadWithTus(file, mime, ticket, uploadedBefore, totalBytes, progressLabel) {
    if (!window.tus?.Upload) throw new Error("tus_client_unavailable");
    return new Promise((resolve, reject) => {
      let settled = false;
      const upload = new window.tus.Upload(file, {
        endpoint: SUPABASE_STORAGE_URL + "/storage/v1/upload/resumable",
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
          "x-signature": ticket.token
        },
        retryDelays: [0, 3000, 5000, 10000, 20000],
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024,
        metadata: {
          bucketName: BUCKET,
          objectName: ticket.path,
          contentType: mime,
          cacheControl: "3600"
        },
        onProgress(bytesUploaded, bytesTotal) {
          const overall = totalBytes
            ? ((uploadedBefore + bytesUploaded) / totalBytes) * 100
            : 0;
          setProgress(overall, progressLabel + " · " + Math.round((bytesUploaded / Math.max(1, bytesTotal)) * 100) + "%");
        },
        onError(error) {
          if (settled) return;
          settled = true;
          reject(error);
        },
        onSuccess() {
          if (settled) return;
          settled = true;
          resolve(ticket.path);
        }
      });

      try {
        upload.start();
      } catch (error) {
        if (!settled) {
          settled = true;
          reject(error);
        }
      }
    });
  }

  async function uploadSelectedMedia(leadId) {
    const signature = mediaSignature();
    if (uploadedMedia?.enquiryId === leadId && uploadedMedia.signature === signature) {
      return uploadedMedia.files;
    }

    clearUploadedBatch();
    const totalBytes = currentTotalBytes();
    let uploadedBefore = 0;
    const uploaded = [];

    try {
      for (let index = 0; index < selectedFiles.length; index += 1) {
        const item = selectedFiles[index];
        const progressLabel = copy.uploading(index + 1, selectedFiles.length, item.file.name);
        setMediaStatus(progressLabel);
        const ticket = await createUploadTicket(item.file, item.mime, leadId);
        const path = await uploadWithTus(
          item.file,
          item.mime,
          ticket,
          uploadedBefore,
          totalBytes,
          progressLabel
        );
        uploaded.push({
          path,
          name: item.file.name,
          mime_type: item.mime,
          size_bytes: item.file.size
        });
        uploadedBefore += item.file.size;
        setProgress((uploadedBefore / totalBytes) * 100, progressLabel);
      }
    } catch (error) {
      if (uploaded.length) {
        await removeUploadedBatch({ enquiryId: leadId, files: uploaded });
      }
      hideProgress();
      setMediaStatus(copy.uploadError, "error");
      window.SouviksErrors?.log?.("[Souviks Global Sourcing] Media upload failed:", error, "error");
      throw new Error("media_upload_failed");
    }

    uploadedMedia = { enquiryId: leadId, signature, files: uploaded };
    setProgress(100, copy.uploadDone(uploaded.length));
    setMediaStatus(copy.uploadDone(uploaded.length), "success");
    return uploaded;
  }

  async function getMediaLinks(leadId) {
    if (!selectedFiles.length) return [];
    const uploaded = await uploadSelectedMedia(leadId);
    const result = await invokeMedia({
      action: "create_download_links",
      enquiry_id: leadId,
      files: uploaded
    });
    return result.files || [];
  }

  function mediaLinkText(files) {
    if (!files.length) return "";
    const lines = files.map(file =>
      "- " + file.name + " (" + formatBytes(file.size_bytes) + "): " + file.signed_url
    );
    return [
      "",
      "ATTACHED CUSTOMER MEDIA — PRIVATE DOWNLOAD LINKS (expire in 7 days):",
      ...lines
    ].join("\n");
  }

  function clearLocalMedia() {
    selectedFiles.forEach(item => URL.revokeObjectURL(item.previewUrl));
    selectedFiles = [];
    uploadedMedia = null;
    enquiryId = "";
    if (mediaInput) mediaInput.value = "";
    renderPreviews();
    setMediaStatus("");
    hideProgress();
  }

  function showSubmissionSuccess(reference, summary) {
    if (!successPanel || !successReference || !successDetails) return;
    successReference.textContent = reference;
    successDetails.replaceChildren();
    const labels = lang === "hi"
      ? {
          requirement: "ज़रूरत",
          quantity: "मात्रा",
          destination: "डिलीवरी स्थान",
          vehicle: "वाहन / फिटमेंट",
          partReference: "पार्ट रेफरेंस",
          preferredBrand: "पसंदीदा ब्रांड",
          attachments: "संलग्न फ़ाइलें",
          none: "कोई नहीं"
        }
      : lang === "bn"
        ? {
            requirement: "চাহিদা",
            quantity: "পরিমাণ",
            destination: "ডেলিভারির গন্তব্য",
            vehicle: "গাড়ি / ফিটমেন্ট",
            partReference: "পার্ট রেফারেন্স",
            preferredBrand: "পছন্দের ব্র্যান্ড",
            attachments: "সংযুক্ত ফাইল",
            none: "কোনওটি নয়"
          }
        : {
            requirement: "Requirement",
            quantity: "Quantity",
            destination: "Delivery destination",
            vehicle: "Vehicle / fitment",
            partReference: "Part reference",
            preferredBrand: "Preferred brand",
            attachments: "Attachments",
            none: "None"
          };
    const rows = [
      [labels.requirement, summary.product],
      [labels.quantity, summary.quantity],
      [labels.destination, summary.destination],
      [labels.vehicle, summary.vehicle],
      [labels.partReference, summary.partReference],
      [labels.preferredBrand, summary.preferredBrand],
      [labels.attachments, summary.attachments.join(", ") || labels.none]
    ].filter(([, fieldValue]) => fieldValue && fieldValue !== "Not specified");
    rows.forEach(([label, fieldValue]) => {
      const item = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      const detail = document.createElement("span");
      detail.textContent = fieldValue;
      item.append(strong, detail);
      successDetails.appendChild(item);
    });
    successPanel.hidden = false;
    successPanel.focus({ preventScroll: true });
    successPanel.scrollIntoView({
      behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth",
      block: "center"
    });
  }

  newEnquiryButton?.addEventListener("click", () => {
    if (successPanel) successPanel.hidden = true;
    document.getElementById("sourceName")?.focus();
  });

  const submitButtonDefaultText = submit?.textContent.trim() || "Submit Sourcing Enquiry";

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submitting || !form.reportValidity()) return;
    if (honeypot?.value.trim()) return;

    const product = value("sourceProduct");
    const country = value("sourceCountry");
    const quantity = value("sourceQuantity");
    const destination = value("sourceDestination");
    const timeframe = value("sourceTimeframe");
    const reference = value("sourceReference");
    const preferredBrand = value("sourcePreferredBrand");
    const fitment = {
      make: value("sourceVehicleMake"),
      model: value("sourceVehicleModel"),
      year: value("sourceVehicleYear"),
      engine: value("sourceVehicleEngine"),
      application: value("sourceVehicleApplication"),
      chassis: value("sourceVehicleChassis")
    };
    const fitmentLines = [
      ["Make", fitment.make],
      ["Model", fitment.model],
      ["Model year", fitment.year],
      ["Engine / capacity", fitment.engine],
      ["Application / system", fitment.application],
      ["Chassis / VIN", fitment.chassis]
    ].filter(([, fieldValue]) => fieldValue).map(([label, fieldValue]) => label + ": " + fieldValue);
    const vehicle = fitmentLines.length ? fitmentLines.join(" | ") : "Not specified";
    const leadId = enquiryId || "SRC-" + Date.now();
    enquiryId = leadId;

    const baseRequirement = [
      "INTERNATIONAL SOURCING ENQUIRY",
      "Product / requirement: " + product,
      "Preferred sourcing country: " + (country || "Not specified"),
      "Quantity: " + quantity,
      "Delivery city / PIN: " + destination,
      "Vehicle / application and fitment: " + vehicle,
      "Manufacturer / part reference: " + (reference || "Not specified"),
      "Preferred brand / manufacturer: " + (preferredBrand || "Not specified"),
      "Purchase timeframe: " + (timeframe || "Not specified")
    ].join("\n");

    const payload = {
      lead_id: leadId,
      name: value("sourceName"),
      company: value("sourceCompany"),
      phone: value("sourcePhone"),
      email: value("sourceEmail"),
      vehicle,
      urgency: timeframe,
      partnumber: reference,
      requirement: baseRequirement
    };

    if (!payload.name || !payload.phone || !product || !quantity || !destination) return;

    submitting = true;
    if (submit) {
      submit.dataset.defaultText = submit.textContent.trim();
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      submit.textContent = lang === "hi" ? "भेजा जा रहा है…" : lang === "bn" ? "পাঠানো হচ্ছে…" : "Sending…";
    }
    if (followup) followup.hidden = true;
    setStatus(
      lang === "hi" ? "आपकी पूछताछ भेजी जा रही है…" :
      lang === "bn" ? "আপনার অনুসন্ধান পাঠানো হচ্ছে…" :
      "Sending your sourcing enquiry…"
    );

    try {
      if (typeof emailjs === "undefined") throw new Error("Email service unavailable.");
      const mediaLinks = await getMediaLinks(leadId);
      const emailPayload = {
        ...payload,
        requirement: baseRequirement + mediaLinkText(mediaLinks)
      };

      await emailjs.send("service_trsy6ll", "template_gpvlrc8", emailPayload);
      try {
        await window.SouviksAttribution?.recordLead?.(payload.lead_id, "global_sourcing", payload);
        window.souviksAnalytics?.trackLead("global_sourcing");
      } catch (analyticsError) {
        window.SouviksErrors?.log?.("[Souviks Global Sourcing] Lead analytics failed:", analyticsError, "warn");
      }

      const submittedSummary = {
        product,
        quantity,
        destination,
        vehicle,
        partReference: reference,
        preferredBrand,
        attachments: mediaLinks.map(file => file.name)
      };
      form.reset();
      clearLocalMedia();
      showSubmissionSuccess(payload.lead_id, submittedSummary);

      const success = lang === "hi"
        ? "सोर्सिंग पूछताछ भेज दी गई। रेफरेंस: "
        : lang === "bn"
          ? "সোর্সিং অনুসন্ধান পাঠানো হয়েছে। রেফারেন্স: "
          : "Sourcing enquiry sent. Reference: ";
      setStatus(success + payload.lead_id, "success");

      if (followup) {
        const message = "Souviks sourcing enquiry " + payload.lead_id +
          "\n\n" + baseRequirement +
          "\n\nName: " + payload.name +
          "\nCompany: " + payload.company +
          "\nPhone: " + payload.phone +
          "\nEmail: " + payload.email +
          (mediaLinks.length ? "\n\nMedia files were attached to the enquiry email. Please refer to that email for secure links." : "");
        followup.href = "https://wa.me/917908215701?text=" + encodeURIComponent(message);
        followup.hidden = false;
      }
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Global Sourcing] Submission failed:", error, "error");
      setStatus(
        lang === "hi"
          ? "पूछताछ भेजी नहीं जा सकी। कृपया फिर प्रयास करें या WhatsApp से संपर्क करें।"
          : lang === "bn"
            ? "অনুসন্ধান পাঠানো যায়নি। আবার চেষ্টা করুন অথবা WhatsApp-এ যোগাযোগ করুন।"
            : "Unable to submit your enquiry. Please try again or contact us on WhatsApp.",
        "error"
      );
      if (selectedFiles.length && uploadedMedia) {
        setMediaStatus(copy.uploadDone(uploadedMedia.files.length) + " " + copy.expiry, "success");
      }
    } finally {
      submitting = false;
      if (submit) {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        submit.textContent = submitButtonDefaultText;
      }
    }
  });

  if (mediaInput) {
    setMediaStatus("");
  }
});
