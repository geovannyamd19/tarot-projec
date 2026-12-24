(() => {
  "use strict";
  const consent=window.TarotConsent;
  if (!consent) return;
  const banner=document.getElementById("consent-banner");
  const dialog=document.getElementById("consent-dialog");
  const analytics=document.getElementById("consent-analytics");
  const advertising=document.getElementById("consent-advertising");
  const message=document.getElementById("consent-message");
  let opener=null;
  function refresh() {
    const p=consent.get();
    banner.hidden=!!p;
    analytics.checked=!!p?.analytics;
    advertising.checked=!!p?.advertising;
  }
  function open(button) {
    opener=button;
    refresh();
    if (!dialog.open) dialog.showModal();
  }
  function finish(p) {
    const saved=consent.save(p);
    if (dialog.open) dialog.close();
    refresh();
    message.textContent=saved?"Preferencias guardadas.":"No se pudieron guardar las preferencias. Las opciones permanecen desactivadas.";
  }
  document.addEventListener("click",event=>{
    const button=event.target.closest("[data-consent-action], [data-consent-open]");
    if (!button) return;
    if (button.hasAttribute("data-consent-open")) {open(button);return;}
    const action=button.dataset.consentAction;
    if (action==="all") finish({analytics:true,advertising:true});
    if (action==="reject") finish({analytics:false,advertising:false});
    if (action==="settings") open(button);
    if (action==="save") finish({analytics:analytics.checked,advertising:advertising.checked});
    if (action==="close") dialog.close();
  });
  dialog.addEventListener("close",()=>{if (opener?.isConnected && !opener.closest("[hidden]")) opener.focus();});
  window.addEventListener("tarot-consent-change",refresh);
  refresh();
})();
