/* Los enlaces contienen únicamente el modo y las cartas. Nunca incluyen fotos ni alias. */
window.TarotSharing = (() => {
  function encode(mode, entries) {
    return mode + "~" + entries.map(e=>e.card.id + (e.reversed?":r":":u")).join(",");
  }
  function decode(hash, cards, modes) {
    const value=new URLSearchParams(hash.replace(/^#/,"")).get("lectura");
    if (!value) return null;
    const [mode,list,...extra]=value.split("~");
    if (extra.length || !Object.hasOwn(modes,mode) || !list) return null;
    const parts=list.split(",");
    if (parts.length!==modes[mode].positions.length) return null;
    const entries=[];
    for (const part of parts) {
      const match=/^([a-z0-9-]+):([ru])$/.exec(part);
      const card=match && cards.find(c=>c.id===match[1]);
      if (!card || entries.some(e=>e.card.id===card.id)) return null;
      entries.push({card,reversed:match[2]==="r"});
    }
    return {mode,entries};
  }
  function publicUrl(mode,entries,config=window.TarotSiteConfig) {
    try {
      if (!config?.publicBaseUrl) return "";
      const base=new URL(config.publicBaseUrl);
      if (base.protocol!=="https:" || /^(localhost|127\.|\[::1\])/.test(base.hostname)) return "";
      if (!base.pathname.endsWith("/")) base.pathname+="/";
      const url=new URL("lectura.html",base);
      url.hash="lectura="+encodeURIComponent(encode(mode,entries));
      return url.href;
    } catch (_) { return ""; }
  }
  function facebookUrl(url) {
    return url ? "https://www.facebook.com/sharer/sharer.php?u="+encodeURIComponent(url) : "";
  }
  function challengeUrl(entries,config=window.TarotSiteConfig) {
    const base=publicUrl("una",entries.slice(0,1),config);
    if (!base || entries.length!==3) return "";
    const url=new URL(base);
    url.hash="reto="+encodeURIComponent(encode("reto",entries));
    return url.href;
  }
  function decodeChallenge(hash,cards) {
    const value=new URLSearchParams(hash.replace(/^#/,"")).get("reto");
    if (!value) return null;
    return decode("#lectura="+encodeURIComponent(value),cards,{reto:{positions:[1,2,3]}})?.entries || null;
  }
  function whatsappUrl(message) {
    return "https://wa.me/?text="+encodeURIComponent(message);
  }
  async function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (_) {}
    }
    const field=document.createElement("textarea");
    field.value=text; field.className="clipboard-helper"; document.body.append(field);
    field.select();
    let ok=false;
    try { ok=document.execCommand("copy"); } catch (_) {}
    field.remove(); return ok;
  }
  function text(title,entries,stories,url) {
    const cards=entries.map((entry,i)=>{
      const story=stories[i];
      return [entries.length>1?story.position:"",entry.card.name+(entry.reversed?" (invertida)":" (derecha)"),
        story.hook,story.meaning].filter(Boolean).join("\n");
    });
    return ["✦ Una pausa con el tarot",title,...cards,
      url?"Descubre tu propia lectura aquí:\n"+url:"","Entretenimiento y reflexión personal."]
      .filter(Boolean).join("\n\n");
  }
  return {encode,decode,publicUrl,challengeUrl,decodeChallenge,facebookUrl,whatsappUrl,copy,text};
})();
