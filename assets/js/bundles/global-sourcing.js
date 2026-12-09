/* Global Sourcing enquiry form — reuses the site's configured EmailJS service. */
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("globalSourcingForm");
  if (!form) return;

  const status = document.getElementById("globalSourcingFormStatus");
  const followup = document.getElementById("globalSourcingWhatsApp");
  const submit = form.querySelector('button[type="submit"]');
  const honeypot = document.getElementById("sourceWebsite");
  let submitting = false;

  const value = id => document.getElementById(id)?.value?.trim() || "";
  const setStatus = (message, type = "") => {
    if (!status) return;
    status.textContent = message;
    status.className = "form-status" + (type ? " " + type : "");
  };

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
    const vehicle = value("sourceVehicle");
    const payload = {
      lead_id: "SRC-" + Date.now(),
      name: value("sourceName"),
      company: value("sourceCompany"),
      phone: value("sourcePhone"),
      email: value("sourceEmail"),
      vehicle,
      urgency: timeframe,
      partnumber: reference,
      requirement: [
        "INTERNATIONAL SOURCING ENQUIRY",
        "Product / requirement: " + product,
        "Preferred sourcing country: " + (country || "Not specified"),
        "Quantity: " + quantity,
        "Delivery city / PIN: " + destination,
        "Vehicle / application: " + (vehicle || "Not specified"),
        "Manufacturer / part reference: " + (reference || "Not specified"),
        "Purchase timeframe: " + (timeframe || "Not specified")
      ].join("\n")
    };

    if (!payload.name || !payload.phone || !product || !quantity || !destination) return;

    submitting = true;
    if (submit) {
      submit.dataset.defaultText = submit.textContent.trim();
      submit.disabled = true;
      submit.setAttribute("aria-busy", "true");
      submit.textContent = document.documentElement.lang === "hi" ? "भेजा जा रहा है…" : document.documentElement.lang === "bn" ? "পাঠানো হচ্ছে…" : "Sending…";
    }
    if (followup) followup.hidden = true;
    setStatus(document.documentElement.lang === "hi" ? "आपकी पूछताछ भेजी जा रही है…" : document.documentElement.lang === "bn" ? "আপনার অনুসন্ধান পাঠানো হচ্ছে…" : "Sending your sourcing enquiry…");

    try {
      if (typeof emailjs === "undefined") throw new Error("Email service unavailable.");
      await emailjs.send("service_trsy6ll", "template_gpvlrc8", payload);
      await window.SouviksAttribution?.recordLead?.(payload.lead_id, "global_sourcing", payload);
      window.souviksAnalytics?.trackLead("global_sourcing");
      form.reset();

      const success = document.documentElement.lang === "hi"
        ? "सोर्सिंग पूछताछ भेज दी गई। रेफरेंस: "
        : document.documentElement.lang === "bn"
          ? "সোর্সিং অনুসন্ধান পাঠানো হয়েছে। রেফারেন্স: "
          : "Sourcing enquiry sent. Reference: ";
      setStatus(success + payload.lead_id, "success");
      if (followup) {
        const message = "Souviks sourcing enquiry " + payload.lead_id + "\n\n" + payload.requirement + "\n\nName: " + payload.name + "\nCompany: " + payload.company + "\nPhone: " + payload.phone + "\nEmail: " + payload.email;
        followup.href = "https://wa.me/917908215701?text=" + encodeURIComponent(message);
        followup.hidden = false;
      }
    } catch (error) {
      window.SouviksErrors?.log?.("[Souviks Global Sourcing] Submission failed:", error, "error");
      setStatus(document.documentElement.lang === "hi"
        ? "पूछताछ भेजी नहीं जा सकी। कृपया फिर प्रयास करें या WhatsApp से संपर्क करें।"
        : document.documentElement.lang === "bn"
          ? "অনুসন্ধান পাঠানো যায়নি। আবার চেষ্টা করুন অথবা WhatsApp-এ যোগাযোগ করুন।"
          : "Unable to submit your enquiry. Please try again or contact us on WhatsApp.", "error");
    } finally {
      submitting = false;
      if (submit) {
        submit.disabled = false;
        submit.removeAttribute("aria-busy");
        submit.textContent = submit.dataset.defaultText || "Submit Sourcing Enquiry";
      }
    }
  });
});
