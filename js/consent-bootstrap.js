/* Carga las tecnologías opcionales solo después de una elección válida. */
(() => {
  "use strict";
  const KEY="tarot-consent", VERSION=1, DENY_MARKER="tarot-consent-denied";
  const denied=()=>({analytics:false,advertising:false});
  const parse=value=>{
    try {
      const p=JSON.parse(value);
      if (p?.version!==VERSION || !Number.isFinite(Date.parse(p.date)) ||
          typeof p.analytics!=="boolean" || typeof p.advertising!=="boolean") return null;
      return p;
    } catch (_) { return null; }
  };
  const read=()=>{
    try { return window.name===DENY_MARKER?null:parse(window.localStorage.getItem(KEY)); }
    catch (_) { return null; }
  };
  let choice=read();
  const loaded={analytics:false,advertising:false};
  window.dataLayer=window.dataLayer||[];
  function gtag(){window.dataLayer.push(arguments);}
  const googleState=p=>({
    analytics_storage:p.analytics?"granted":"denied",
    ad_storage:p.advertising?"granted":"denied",
    // La opción de publicidad autoriza el uso de datos publicitarios, no su personalización.
    ad_user_data:p.advertising?"granted":"denied",
    ad_personalization:"denied"
  });
  gtag("consent","default",googleState(denied()));
  // El enlace compartido puede contener cartas en el fragmento. No se incluye en esta URL.
  gtag("set",{page_location:window.location.origin+window.location.pathname,page_referrer:""});
  function appendScript(id,src,zone) {
    if (document.getElementById(id)) return;
    const script=document.createElement("script");
    script.id=id; script.async=true;
    if (zone) script.dataset.zone=zone;
    script.src=src;
    document.head.appendChild(script);
  }
  function apply(p) {
    gtag("consent","update",googleState(p));
    if (p.analytics && !loaded.analytics) {
      loaded.analytics=true;
      window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"});
      appendScript("tarot-gtm","https://www.googletagmanager.com/gtm.js?id=GTM-WGHXJBX2");
    }
    if (p.advertising && !loaded.advertising) {
      loaded.advertising=true;
      appendScript("tarot-monetag","https://nap5k.com/tag.min.js","12554510");
    }
  }
  function receive(next) {
    const p=next||denied();
    const revoked=(loaded.analytics && !p.analytics)||(loaded.advertising && !p.advertising);
    choice=next;
    if (revoked) {
      gtag("consent","update",googleState(p));
      // Los scripts ya ejecutados pueden seguir activos. La recarga los retira.
      window.location.reload();
      return;
    }
    apply(p);
    window.dispatchEvent(new CustomEvent("tarot-consent-change",{detail:choice}));
  }
  function save(preferences) {
    const next={version:VERSION,date:new Date().toISOString(),
      analytics:preferences.analytics===true,advertising:preferences.advertising===true};
    try {
      window.localStorage.setItem(KEY,JSON.stringify(next));
      if (window.name===DENY_MARKER) window.name="";
    } catch (_) {
      // No se conceden permisos si no se puede conservar la elección.
      try { window.localStorage.removeItem(KEY); }
      catch (_) { window.name=DENY_MARKER; }
      receive(null);
      return false;
    }
    receive(next);
    return true;
  }
  window.addEventListener("storage",event=>{
    if (event.key===KEY || event.key===null) receive(event.key===null?null:parse(event.newValue));
  });
  window.TarotConsent=Object.freeze({
    get:()=>choice?{...choice}:null,
    save,
    version:VERSION
  });
  apply(choice||denied());
})();
