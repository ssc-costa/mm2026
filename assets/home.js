const languageSwitch = document.getElementById("languageSwitch");
const translatedText = [...document.querySelectorAll("[data-es]")].map(element => ({ element, english: element.textContent }));
const translatedPlaceholders = [...document.querySelectorAll("[data-es-placeholder]")].map(element => ({ element, english: element.placeholder }));
const quoteForm = document.getElementById("quoteForm");
const submitButton = quoteForm.querySelector('[type="submit"]');
const formError = document.getElementById("formError");
const formSuccess = document.getElementById("formSuccess");
const contactLinks = [...document.querySelectorAll("[data-whatsapp]")].map(element => ({element, english:element.href}));
const quoteParams = new URLSearchParams(location.search);
const startingArea = quoteParams.get("from");
const knownAreas = ["La Marina","San Fulgencio","Guardamar del Segura","Ciudad Quesada","Santa Pola","Torrevieja","Rojales","Gran Alacant","Orihuela Costa","Catral","Alicante","Elche","Pinoso","Benidorm","Calpe","Dénia","Jávea"];
if (knownAreas.includes(startingArea)) quoteForm.elements.pickup.value = startingArea;
const startingService = quoteParams.get("service");
const servicePreset = startingService === "local" ? "Local removal" : startingService === "crane" ? "Crane service" : null;
if (servicePreset) {
  const match = [...quoteForm.querySelectorAll('input[name="services[]"]')].find(input => input.value === servicePreset);
  if (match) {
    match.checked = true;
    quoteForm.querySelector(".extra-fields").open = true;
  }
}
let isSpanish = false;
let errorCode = "";
let turnstileWidget;
let turnstileReady = false;
const challengeContainer = document.getElementById("quoteTurnstile");
async function setupTurnstile() {
  try {
    delete challengeContainer.dataset.unavailable;
    const response = await fetch("/api/turnstile-config", {cache:"no-store"});
    if (!response.ok) throw new Error("Configuration HTTP " + response.status);
    const {sitekey} = await response.json();
    if (!sitekey) throw new Error("Missing public site key");
    await new Promise((resolve,reject) => {
      const script = document.createElement("script");
      const finish = error => {
        clearTimeout(timer);
        delete window.mrMoveTurnstileLoaded;
        if(error) {script.remove();reject(error);} else resolve();
      };
      const timer=setTimeout(()=>finish(new Error("Cloudflare script timed out")),20000);
      window.mrMoveTurnstileLoaded=()=>finish();
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=mrMoveTurnstileLoaded";
      script.async = true;
      script.onerror=()=>finish(new Error("Cloudflare script could not load"));
      document.head.append(script);
    });
    turnstileWidget=window.turnstile.render("#quoteTurnstile",{
      sitekey, action:"quote", size:"flexible", appearance:"interaction-only",
      callback:()=>{turnstileReady=true;delete challengeContainer.dataset.unavailable;if(errorCode==="challenge"||errorCode==="challenge_unavailable")formError.hidden=true;},
      "expired-callback":()=>{turnstileReady=false;},
      "error-callback":code=>{
        turnstileReady=false;
        console.warn("Mr Move security check error:",String(code));
      }
    });
  } catch(error) {
    challengeContainer.dataset.unavailable="true";
    console.warn("Mr Move security check unavailable:",error.message);
  }
}
setupTurnstile();
function showError(code = "send") {
  errorCode = code;
  formError.textContent = code === "contact"
    ? (isSpanish ? "Indica un teléfono o correo electrónico." : "Please provide a phone number or email address.")
    : code === "phone" ? (isSpanish ? "Indica un teléfono válido." : "Please enter a valid phone number.")
    : code === "challenge" ? (isSpanish ? "Completa la comprobación de seguridad e inténtalo de nuevo." : "Please complete the security check and try again.")
    : code === "challenge_unavailable" ? (isSpanish ? "La comprobación de seguridad no está disponible. Contacta por teléfono o WhatsApp." : "The security check is unavailable. Please call or WhatsApp us.")
    : (isSpanish ? "No se pudo enviar la solicitud. Inténtalo de nuevo o contacta por teléfono o WhatsApp." : "We couldn’t send your request. Try again or contact us by phone or WhatsApp.");
  formError.hidden = false;
}
languageSwitch.addEventListener("click", () => {
  isSpanish = !isSpanish;
  document.documentElement.lang = isSpanish ? "es" : "en";
  languageSwitch.textContent = isSpanish ? "EN" : "ES";
  languageSwitch.lang = isSpanish ? "en" : "es";
  languageSwitch.setAttribute("aria-label", isSpanish ? "View in English" : "Ver en español");
  for (const { element, english } of translatedText) {
    if (element !== submitButton || !submitButton.disabled) element.textContent = isSpanish ? element.dataset.es : english;
  }
  for (const { element, english } of translatedPlaceholders) element.placeholder = isSpanish ? element.dataset.esPlaceholder : english;
  for (const {element,english} of contactLinks) element.href = isSpanish ? "https://wa.me/34635647716?text="+encodeURIComponent("Hola, me gustaría pedir un presupuesto.") : english;
  if (!formError.hidden) showError(errorCode);
  document.dispatchEvent(new Event("mrmove-language-change"));
});
quoteForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (submitButton.disabled) return;
  const fields = new FormData(quoteForm);
  const payload = Object.fromEntries(fields);
  delete payload["services[]"];
  payload.services = fields.getAll("services[]");
  if (!payload.phone.trim() && !payload.email.trim()) {
    showError("contact");
    quoteForm.elements.phone.focus();
    return;
  }
  if (payload.phone.trim() && (!/^[+\d\s().-]+$/.test(payload.phone.trim()) || payload.phone.replace(/\D/g,"").length < 6 || payload.phone.replace(/\D/g,"").length > 18)) {
    showError("phone");
    quoteForm.elements.phone.focus();
    return;
  }
  if (!turnstileReady || !payload["cf-turnstile-response"]) {
    showError(challengeContainer.dataset.unavailable ? "challenge_unavailable" : "challenge");
    return;
  }
  formError.hidden = true;
  submitButton.disabled = true;
  submitButton.textContent = isSpanish ? "Enviando…" : "Sending…";
  try {
    const response = await fetch(quoteForm.action, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload)});
    const result = await response.json();
    if (!response.ok || !result.ok) { showError(result.code || "send"); return; }
    quoteForm.hidden = true;
    formSuccess.hidden = false;
    formSuccess.focus();
  } catch { showError(); }
  finally {
    if (!quoteForm.hidden && turnstileWidget !== undefined) {
      turnstileReady=false;
      window.turnstile.reset(turnstileWidget);
    }
    submitButton.disabled = false;
    submitButton.textContent = isSpanish ? submitButton.dataset.es : "Send quote request";
  }
});

// Resolve the public controller name without embedding personal identifiers in source.
fetch("/api/legal?format=identity", {headers: {"Accept":"application/json"}})
  .then(response => response.ok ? response.json() : null)
  .then(identity => {
    if (typeof identity?.operatorName === "string")
      document.getElementById("privacyController").textContent = identity.operatorName + " (Mr Move)";
  }).catch(() => {});

document.addEventListener("mrmove-language-change", () => {
  for (const link of document.querySelectorAll("[data-legal-link]")) {
    link.href = link.dataset.legalLink === "privacy"
      ? (isSpanish ? "/politica-de-privacidad" : "/privacy-policy")
      : (isSpanish ? "/aviso-legal" : "/legal-notice");
  }
});
