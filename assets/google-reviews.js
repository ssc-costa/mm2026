// Official Places UI Kit. No review text or star totals are copied or stored.
// Google is contacted only when a visitor chooses to load the review panel.
(() => {
  const button=document.querySelector("#showGoogleReviews");
  const panel=document.querySelector("#googleReviewPanel");
  const container=document.querySelector("#googleReviewWidget");
  const status=document.querySelector("#googleReviewStatus");
  if(!button || !panel || !container || !status)return;
  let config=null, loading=false, loaded=false;
  const spanish=()=>document.documentElement.lang==="es";
  const setStatus=(en,es)=>{status.textContent=spanish()?es:en;status.hidden=false;};
  const hideStatus=()=>{status.hidden=true;};
  fetch("/api/google-reviews-config",{headers:{Accept:"application/json"}})
    .then(r=>r.ok?r.json():null).then(data=>{
      if(!data?.configured || typeof data.browserKey!=="string" || typeof data.placeId!=="string")return;
      config=data;button.hidden=false;
    }).catch(()=>{});
  function loadGoogleMaps(browserKey) {
    if(window.google?.maps?.importLibrary)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const url=new URL("https://maps.googleapis.com/maps/api/js");
      url.searchParams.set("key",browserKey);
      url.searchParams.set("v","weekly");
      url.searchParams.set("loading","async");
      url.searchParams.set("callback","mrMoveMapsReady");
      const script=document.createElement("script");script.async=true;script.src=url;
      const timer=setTimeout(()=>reject(new Error("Google Maps timed out")),15000);
      window.mrMoveMapsReady=()=>{clearTimeout(timer);delete window.mrMoveMapsReady;resolve();};
      script.onerror=()=>{clearTimeout(timer);delete window.mrMoveMapsReady;reject(new Error("Maps unavailable"));};
      document.head.append(script);
    });
  }
  const waitForWidget=(widget)=>new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(new Error("Google reviews unavailable")),12000);
    widget.addEventListener("gmp-load",()=>{clearTimeout(timer);resolve();},{once:true});
    widget.addEventListener("gmp-error",()=>{clearTimeout(timer);reject(new Error("Google reviews unavailable"));},{once:true});
  });
  button.addEventListener("click",async()=>{
    if(!config || loading)return;
    if(loaded){panel.hidden=!panel.hidden;button.setAttribute("aria-expanded",String(!panel.hidden));return;}
    panel.hidden=false;button.setAttribute("aria-expanded","true");loading=true;button.disabled=true;
    setStatus("Loading reviews from Google Maps…","Cargando reseñas de Google Maps…");
    try {
      await loadGoogleMaps(config.browserKey);
      await google.maps.importLibrary("places");
      const widget=document.createElement("gmp-place-details");
      const request=document.createElement("gmp-place-details-place-request");
      request.setAttribute("place",config.placeId);
      widget.append(request,document.createElement("gmp-place-name"),document.createElement("gmp-place-rating"),document.createElement("gmp-place-reviews"));
      const ready=waitForWidget(widget);
      container.replaceChildren(widget);await ready;hideStatus();loaded=true;
    } catch {container.replaceChildren();setStatus("Reviews are temporarily unavailable here. Use the Google reviews link above.","No se pueden mostrar las reseñas en este momento. Usa el enlace de Google.");}
    finally{button.disabled=false;loading=false;}
  });
})();
