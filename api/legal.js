const escapeHtml = value => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

export function legalIdentity(env = process.env) {
  const name = env.LEGAL_OPERATOR_NAME?.trim();
  const nif = env.LEGAL_OPERATOR_NIF?.trim();
  const address = env.LEGAL_OPERATOR_ADDRESS?.trim();
  return name && nif && address && address !== "PENDING" ? {name, nif, address} : null;
}

const paths = {
  en: {privacy: "/privacy-policy", notice: "/legal-notice"},
  es: {privacy: "/politica-de-privacidad", notice: "/aviso-legal"}
};
const email = '<a href="mailto:info@mrmove.es">info@mrmove.es</a>';
const authority = '<a href="https://www.aepd.es/">www.aepd.es</a>';
const section = (heading, content) => `<section><h2>${heading}</h2>${content}</section>`;
const p = content => `<p>${content}</p>`;

function privacyContent(es, operator) {
  const rights = es
    ? `Puedes solicitar el acceso, rectificación, supresión, limitación del tratamiento, oposición y portabilidad de tus datos, cuando proceda. Cuando el tratamiento se base en tu consentimiento, puedes retirarlo en cualquier momento sin afectar a la licitud del tratamiento anterior. Escribe a ${email}. También tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (${authority}).`
    : `You may request access, rectification, erasure, restriction, objection and portability of your personal data where applicable. Where processing is based on consent, you may withdraw it at any time without affecting the lawfulness of earlier processing. Contact ${email}. You also have the right to lodge a complaint with the Spanish Data Protection Agency (AEPD: ${authority}).`;
  return [
    section(es ? "1. Responsable del tratamiento" : "1. Data controller", p(es
      ? `${operator.name}, trabajador autónomo que opera bajo el nombre comercial Mr Move. Domicilio profesional: ${operator.address}. Contacto: ${email}.`
      : `${operator.name}, a registered sole trader trading as Mr Move. Business address: ${operator.address}. Contact: ${email}.`)),
    section(es ? "2. Qué datos tratamos" : "2. What information we process", p(es
      ? "Cuando solicitas un presupuesto, recibimos tu nombre, teléfono o correo electrónico y el mensaje que nos envías. Puedes aportar además las localidades de origen y destino, fecha de mudanza, tipo de inmueble y servicios deseados. Si nos contactas por teléfono, correo o WhatsApp, tratamos los datos que nos facilites para atender tu consulta. Evita incluir datos sensibles o información personal de terceros que no sean necesarios."
      : "When you request a quote we receive your name, telephone number or email address, and your message. You can also provide collection and delivery locations, a preferred moving date, property type and requested services. If you contact us by phone, email or WhatsApp, we process the information you provide to handle your enquiry. Please do not include sensitive information or unnecessary personal data about other people.") + p(es
      ? "El alojamiento web también puede tratar datos técnicos, como dirección IP, navegador, solicitudes y registros de errores o seguridad. Cuando está habilitado, Cloudflare Turnstile trata señales técnicas del navegador y de la conexión para detectar envíos automatizados y proteger el formulario."
      : "Our web hosting may also process technical information such as IP addresses, browser details, requests and security or error logs. When enabled, Cloudflare Turnstile processes technical browser and connection signals to detect automated submissions and protect the form.")),
    section(es ? "3. Finalidades y bases jurídicas" : "3. Purposes and legal bases", p(es
      ? "Utilizamos los datos de las solicitudes para responder, preparar presupuestos, aclarar los detalles del servicio y, si contratas, gestionar la prestación. La base jurídica es la aplicación de medidas precontractuales solicitadas por ti o la ejecución del contrato (art. 6.1.b del RGPD). Cuando sea necesario para cumplir obligaciones fiscales, contables u otras obligaciones legales, la base es el art. 6.1.c."
      : "We use enquiry information to respond, prepare quotes, clarify service details and, if you book, administer the service. The legal basis is taking pre-contractual steps at your request or performing a contract (GDPR Article 6(1)(b)). Where necessary to comply with tax, accounting or other legal obligations, the basis is Article 6(1)(c).") + p(es
      ? "El interés legítimo en mantener la seguridad y el funcionamiento del sitio, prevenir el abuso y defender reclamaciones puede justificar el tratamiento necesario y proporcionado (art. 6.1.f). Este formulario no te suscribe a publicidad. No utilizaremos los datos de tu consulta para publicidad ajena a la solicitud sin una base jurídica válida."
      : "Our legitimate interests in maintaining website security and functionality, preventing abuse and defending claims may justify necessary, proportionate processing (Article 6(1)(f)). This form does not subscribe you to marketing. We will not use your enquiry for unrelated marketing without a valid legal basis.") + p(es
      ? "El nombre, al menos un medio de contacto y el mensaje son necesarios para tramitar tu solicitud; los demás campos son opcionales. Si no aportas los datos necesarios, es posible que no podamos responder. No adoptamos decisiones sobre tu presupuesto basadas exclusivamente en un tratamiento automatizado."
      : "Your name, at least one means of contact and a message are necessary to process your enquiry; the other fields are optional. Without the required details, we may be unable to respond. We do not make decisions about your quote based solely on automated processing.")),
    section(es ? "4. Destinatarios y proveedores" : "4. Recipients and service providers", p(es
      ? "El sitio está alojado en Vercel. El formulario utiliza Resend para enviar la solicitud al buzón profesional de Mr Move, alojado en Bluehost. Estos proveedores pueden tratar los datos necesarios para sus funciones. Cuando sea necesario para preparar o prestar el servicio, se podrá comunicar información pertinente a colaboradores, por ejemplo transportistas o empresas de elevación, y a autoridades cuando exista una obligación legal."
      : "The website is hosted on Vercel. The form uses Resend to deliver your request to Mr Move’s business mailbox, hosted by Bluehost. These providers may process information necessary for their functions. Where necessary to prepare or provide a service, relevant information may be shared with service partners, such as transport or lifting providers, and with authorities where legally required.") + p(es
      ? "Algunos proveedores pueden tratar datos fuera del Espacio Económico Europeo, incluidos los Estados Unidos. Cuando una transferencia internacional esté sujeta al RGPD, debe ampararse en una decisión de adecuación o en otras garantías válidas, como las cláusulas contractuales tipo de la Comisión Europea. Puedes solicitar información sobre las garantías aplicables a través de nuestro correo de contacto."
      : "Some providers may process data outside the European Economic Area, including in the United States. Where an international transfer is subject to the GDPR, it must be covered by an adequacy decision or another valid safeguard, such as the European Commission’s standard contractual clauses. You may request details of the applicable safeguards using our contact email.")),
    section(es ? "5. Plazos de conservación" : "5. Retention", p(es
      ? "Conservamos las solicitudes de presupuesto que no se conviertan en un servicio contratado durante seis meses desde el último contacto relativo a la solicitud, salvo que debamos conservar información por obligación legal o para gestionar una reclamación. Si contratas un servicio, conservaremos los datos necesarios durante la relación contractual y los plazos legales que correspondan. Los registros técnicos se conservan según las necesidades de seguridad y los plazos aplicables del proveedor."
      : "We keep quote enquiries that do not result in a booking for six months after the last contact about the enquiry, unless information must be retained for a legal obligation or claim. If you book a service, we keep the necessary information for the duration of the contractual relationship and applicable legal retention periods. Technical logs are retained according to security needs and the provider’s applicable retention periods.")),
    section(es ? "6. Cookies, recursos externos y enlaces" : "6. Cookies, external resources and links", p(es
      ? "El sitio no incorpora actualmente herramientas de publicidad personalizada ni de analítica de visitantes. La infraestructura de alojamiento puede utilizar mecanismos técnicos necesarios para su funcionamiento y seguridad. Algunas páginas cargan tipografías de Google Fonts y fotografías de publicaciones públicas de Facebook desde servicios externos; al solicitarlas, tu navegador puede comunicarles datos técnicos, incluida la dirección IP."
      : "The website currently does not integrate personalised advertising or visitor analytics tools. Hosting infrastructure may use technical mechanisms necessary for functionality and security. Some pages load Google Fonts and photographs from public Facebook posts using external services; when requesting these resources, your browser may disclose technical details, including your IP address, to those services.") + p(es
      ? "Los enlaces a WhatsApp, Facebook y Google te llevan a servicios de terceros, sujetos a sus propios avisos de privacidad. Si decides escribirnos por WhatsApp, ese servicio también tratará tus datos conforme a sus condiciones."
      : "Links to WhatsApp, Facebook and Google take you to third-party services subject to their own privacy notices. If you choose to message us on WhatsApp, that service will also process your information under its own terms.")),
    section(es ? "7. Tus derechos" : "7. Your rights", p(rights))
  ].join("");
}

function noticeContent(es, operator) {
  return [
    section(es ? "1. Identificación del titular" : "1. Website operator", `<dl><dt>${es ? "Titular" : "Operator"}</dt><dd>${operator.name}</dd><dt>${es ? "Nombre comercial" : "Trading name"}</dt><dd>Mr Move</dd><dt>NIF / NIE</dt><dd>${operator.nif}</dd><dt>${es ? "Domicilio profesional" : "Business address"}</dt><dd>${operator.address}</dd><dt>${es ? "Contacto" : "Contact"}</dt><dd>${email}<br><a href="tel:+34635647716">+34 635 64 77 16</a></dd><dt>${es ? "Actividad" : "Business activity"}</dt><dd>${es ? "Mudanzas, transporte y almacenaje" : "Removals, transport and storage"}</dd></dl>`),
    section(es ? "2. Información y uso del sitio" : "2. Website information and use", p(es
      ? "Este sitio ofrece información sobre los servicios de Mr Move y permite solicitar presupuestos. La información general del sitio no constituye por sí sola una oferta vinculante. Las condiciones, disponibilidad y precio de cada servicio se acordarán con el cliente antes de su contratación."
      : "This website provides information about Mr Move’s services and allows visitors to request quotes. General website information is not itself a binding offer. Individual service conditions, availability and pricing will be agreed with the customer before booking.")),
    section(es ? "3. Enlaces externos" : "3. External links", p(es
      ? "El sitio puede enlazar a servicios de terceros. Estos están sujetos a sus propias condiciones y políticas. Mr Move no controla el contenido ni el funcionamiento de esos servicios."
      : "This site may link to third-party services. They are subject to their own terms and policies. Mr Move does not control their content or operation.")),
    section(es ? "4. Protección de datos" : "4. Data protection", p(es
      ? `Consulta nuestra <a href="${paths.es.privacy}">política de privacidad</a> para conocer cómo tratamos tus datos.`
      : `Read our <a href="${paths.en.privacy}">privacy policy</a> to learn how we process your information.`))
  ].join("");
}

export function renderLegal(page, lang, identity, draftName = "") {
  const es = lang === "es";
  const isPrivacy = page === "privacy";
  const title = isPrivacy ? (es ? "Política de privacidad" : "Privacy policy") : (es ? "Aviso legal" : "Legal notice");
  const operator = Object.fromEntries(Object.entries(identity || {name: draftName || (es ? "[Titular pendiente]" : "[Operator pending]"), nif: es ? "[Reservado en el borrador]" : "[Withheld in draft]", address: es ? "[Domicilio profesional pendiente de confirmación]" : "[Business address pending confirmation]"}).map(([k, v]) => [k, escapeHtml(v)]));
  const otherLang = es ? "en" : "es";
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Mr Move</title>
<meta name="robots" content="noindex,follow">
<link rel="stylesheet" href="/assets/landing.css"><link rel="stylesheet" href="/assets/legal.css"></head>
<body><header class="nav"><div class="container nav-inner"><a class="brand" href="/"><img src="/assets/mr-move-logo.png" alt="Mr Move" width="350" height="151"></a><nav class="legal-nav" aria-label="${es ? "Navegación" : "Navigation"}"><a href="/">${es ? "Inicio" : "Home"}</a><a href="${paths[otherLang][page]}" lang="${otherLang}">${es ? "English" : "Español"}</a></nav></div></header>
<main class="container legal-main"><h1>${title}</h1>
${identity ? "" : `<p class="legal-draft" role="status">${es ? "Borrador pendiente de los datos oficiales del titular. No es el aviso definitivo." : "Draft pending confirmed legal operator details. This is not the final notice."}</p>`}
${isPrivacy ? privacyContent(es, operator) : noticeContent(es, operator)}
</main><footer><div class="container footer-inner"><span>Mr Move Costa Blanca</span><nav class="footer-links" aria-label="${es ? "Información legal" : "Legal information"}"><a href="${paths[lang].privacy}">${es ? "Política de privacidad" : "Privacy policy"}</a><a href="${paths[lang].notice}">${es ? "Aviso legal" : "Legal notice"}</a><a href="mailto:info@mrmove.es">info@mrmove.es</a></nav></div></footer></body></html>`;
}

export function createLegalHandler(env = process.env) {
  return function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Robots-Tag", "noindex, follow");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      return res.status(405).end();
    }
    const identity = legalIdentity(env);
    const previewDraft = !identity && env.VERCEL_ENV === "preview";
    const draftName = previewDraft ? env.LEGAL_OPERATOR_NAME?.trim() || "" : "";
    if (req.query?.format === "identity") {
      return res.status(identity || draftName ? 200 : 503).json(identity ? {operatorName: identity.name} : draftName ? {operatorName: draftName, configured: false} : {configured: false});
    }
    const page = req.query?.page;
    const lang = req.query?.lang;
    if (!["privacy", "notice"].includes(page) || !["en", "es"].includes(lang)) return res.status(404).end();
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(identity || previewDraft ? 200 : 503).send(renderLegal(page, lang, identity, draftName));
  };
}
export default createLegalHandler();
