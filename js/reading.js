(() => {
  "use strict";
  const {modes}=TarotDomain;
  const el=id=>document.getElementById(id);
  // Los enlaces de reto pueden apuntar a otro fragmento de esta misma página.
  window.addEventListener?.("hashchange",()=>location.reload());
  const shared=TarotSharing.decode(location.hash || "",TarotCards,modes);
  const challenge=shared?null:TarotSharing.decodeChallenge(location.hash || "",TarotCards);
  const requested=shared?.mode || (challenge?"una":null) || new URLSearchParams(location.search).get("modo") || document.body.dataset.mode;
  const key=Object.hasOwn(modes,requested)?requested:"una";
  const mode=challenge?{...modes.una,title:"Reto de tres cartas",label:"RETO COMPARTIDO",
    description:"Elige una de las tres cartas y descubre su mensaje.",
    invitation:"Alguien preparó estas tres cartas para ti. Elige una y descubre la pregunta que trae."}:modes[key];
  const daily=key==="diario";
  const ranges=challenge?[[0,3]]:daily?[[0,1]]:TarotDomain.deckPages(TarotCards.length);
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const deckEl=el("deck");
  let deck=[], picks=[], page=0, busy=false, complete=false;
  let photo=null, photoVersion=0, previewVersion=0, previewTimer, pngBlob=null;
  let shareUrl="", shareMessage="", challengeUrl="";
  const status=message=>{el("status").textContent=message;};
  const shareStatus=message=>{el("share-status").textContent=message;};
  function random() {
    return window.crypto?.getRandomValues
      ? window.crypto.getRandomValues(new Uint32Array(1))[0]/4294967296 : Math.random();
  }
  function mix(items) { return TarotDomain.shuffle(items,random); }
  function makeDeck() {
    if (challenge) return challenge.map(entry=>({...entry}));
    if (daily) return [TarotDomain.dailyCard(TarotCards,new Date())];
    return TarotDomain.createDeck(TarotCards,random);
  }
  function renderDeck(animate=false) {
    deckEl.replaceChildren();
    const [start,end]=ranges[page];
    const count=end-start;
    for (let index=start;index<end;index++) {
      const offset=index-start-(count-1)/2;
      const button=document.createElement("button");
      button.type="button"; button.className="deck-card";
      button.style.setProperty("--offset",offset);
      button.style.setProperty("--angle",offset*5);
      button.style.setProperty("--drop",offset*offset);
      button.style.zIndex=String(20-Math.round(Math.abs(offset)));
      button.setAttribute("aria-label",daily?"Revelar carta del día":"Elegir carta "+(index+1));
      const inner=document.createElement("span"); inner.className="flip-inner";
      const back=document.createElement("span"); back.className="card-back"; back.innerHTML=TarotArt.card(null,true);
      const front=document.createElement("span"); front.className="card-front";
      inner.append(back,front); button.append(inner);
      if (picks.includes(index)) {
        front.innerHTML=TarotArt.card(deck[index].card);
        button.classList.add("is-flipped"); button.disabled=true;
        button.setAttribute("aria-label","Seleccionada: "+deck[index].card.name);
      }
      if (animate) {
        button.style.setProperty("--shuffle-x",(random()*100-50)+"px");
        button.style.setProperty("--shuffle-y",(-30-random()*45)+"px");
        button.style.setProperty("--shuffle-turn",(random()*50-25)+"deg");
        button.style.setProperty("--shuffle-delay",(index-start)*18+"ms");
      }
      button.addEventListener("click",()=>select(index,button,front));
      deckEl.append(button);
    }
    deckEl.classList.toggle("shuffling",animate && !reduced.matches);
    el("deck-navigation").hidden=daily || !!challenge;
    el("page-indicator").textContent=daily || challenge?"":`Grupo ${page+1} de ${ranges.length}`;
    el("previous-page").disabled=page===0;
    el("next-page").disabled=page===ranges.length-1;
  }
  function movePage(direction) {
    if (busy || complete) return;
    const next=page+direction;
    if (next<0 || next>=ranges.length) return;
    page=next; renderDeck(); status("Explora este grupo de cartas.");
  }
  function reset(animate=false) {
    if (busy) return;
    closeStudio();
    closeChallenge();
    picks=[]; complete=false; page=0; deck=makeDeck();
    el("results").hidden=true; el("selection-area").hidden=false;
    el("shuffle").hidden=daily || !!challenge;
    renderDeck(animate && !daily && !challenge);
    status(daily?"Revela tu carta del día.":`Elige ${mode.positions.length} ${mode.positions.length===1?"carta":"cartas"} en orden.`);
    if (animate && !daily && !challenge) {
      TarotSound.play("shuffle");
      busy=true; el("shuffle").disabled=true;
      setTimeout(()=>{
        deckEl.classList.remove("shuffling"); busy=false; el("shuffle").disabled=false;
      },reduced.matches?0:730);
    }
  }
  function select(index,button,front) {
    if (busy || complete || picks.includes(index)) return;
    busy=true; picks.push(index);
    TarotSound.play("select");
    front.innerHTML=TarotArt.card(deck[index].card);
    button.classList.add("is-flipped"); button.disabled=true;
    button.setAttribute("aria-label","Seleccionada: "+deck[index].card.name);
    TarotSound.play("reveal");
    status("Revelando "+deck[index].card.name+"…");
    setTimeout(()=>{
      busy=false;
      if (picks.length===mode.positions.length) {
        complete=true; TarotSound.play("transition"); showResults();
      } else status(`Carta ${picks.length} elegida. Selecciona la siguiente.`);
    },reduced.matches?0:510);
  }
  function narrative(entry,position) {
    const story=TarotNarratives[entry.card.number] || [];
    const themeIndex={amor:0,trabajo:1,crecimiento:2}[key];
    const reversedTheme=TarotReversedThemes[entry.card.number]?.[themeIndex];
    const meaning=entry.reversed?(reversedTheme || entry.card.meanings.invertida):entry.card.meanings[mode.field];
    const question=story[key==="tres"?position+1:4] || "";
    return {hook:story[0] || "",meaning,question};
  }
  function entries() {return picks.map(i=>deck[i]);}
  function stories() {return entries().map((entry,i)=>({position:mode.positions[i],...narrative(entry,i)}));}
  function showResults() {
    el("selection-area").hidden=true;
    const grid=el("result-grid"); grid.replaceChildren();
    grid.classList.toggle("single",picks.length===1);
    entries().forEach((entry,position)=>{
      const story=narrative(entry,position);
      const article=document.createElement("article"); article.className="result-card";
      const art=document.createElement("div"); if (entry.reversed) art.className="reversed";
      art.innerHTML=TarotArt.card(entry.card);
      const label=document.createElement("p"); label.className="eyebrow"; label.textContent=mode.positions[position];
      const title=document.createElement("h3"); title.textContent=entry.card.name+(entry.reversed?" · Invertida":"");
      const hook=document.createElement("p"); hook.className="story-hook"; hook.textContent=story.hook;
      const text=document.createElement("p"); text.textContent=story.meaning;
      const question=document.createElement("p"); question.className="story-question"; question.textContent=story.question;
      article.append(art,label,title,hook,text,question); grid.append(article);
    });
    const current=entries();
    shareUrl=TarotSharing.publicUrl(key,current);
    shareMessage=TarotSharing.text(mode.title,current,stories(),shareUrl);
    if (shareUrl) {
      el("sharing-note").textContent="El enlace contiene las cartas y su orientación. Revisa el resultado antes de compartirlo.";
    } else {
      el("sharing-note").textContent="Configura el dominio público para compartir enlaces. Puedes descargar la imagen localmente.";
    }
    el("native-share").hidden=typeof navigator.share!=="function";
    el("results").hidden=false; status("Lectura revelada.");
    el("results").focus({preventScroll:true});
  }
  function clearPhoto() {
    photoVersion++; photo=null; el("card-photo").value="";
    el("remove-photo").disabled=true; el("photo-status").textContent="";
  }
  function closeChallenge() {
    el("challenge-panel").hidden=true;
    el("create-challenge").setAttribute("aria-expanded","false");
    el("challenge-status").textContent=""; challengeUrl="";
  }
  function createChallenge() {
    const panel=el("challenge-panel");
    if (!panel.hidden) {closeChallenge();return;}
    const cards=mix(TarotCards.map(card=>({card,reversed:random()<.25}))).slice(0,3);
    challengeUrl=TarotSharing.challengeUrl(cards);
    el("challenge-preview").innerHTML=cards.map(()=>TarotArt.card(null,true)).join("");
    el("challenge-try").href="lectura.html#reto="+encodeURIComponent(TarotSharing.encode("reto",cards));
    el("challenge-status").textContent=challengeUrl?"":"Puedes probar el reto aquí. Configura el dominio público para enviarlo.";
    panel.hidden=false; el("create-challenge").setAttribute("aria-expanded","true");
    panel.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"});
  }
  function closeStudio() {
    previewVersion++; clearTimeout(previewTimer); pngBlob=null;
    clearPhoto(); el("card-alias").value=""; el("card-format").value="vertical";
    el("card-studio").hidden=true; el("customize").setAttribute("aria-expanded","false");
    const canvas=el("card-preview"); canvas.width=1; canvas.height=1;
    el("download").disabled=true; el("share-image").hidden=true;
  }
  function schedulePreview() {
    const version=++previewVersion;
    pngBlob=null; el("download").disabled=true; el("share-image").hidden=true;
    clearTimeout(previewTimer);
    previewTimer=setTimeout(async ()=>{
      try {
        const canvas=document.createElement("canvas");
        await TarotVisualCard.render(canvas,{
          title:mode.title,entries:entries(),stories:stories(),
          platformUrl:shareUrl?window.TarotSiteConfig.publicBaseUrl:"",
          format:el("card-format").value,alias:el("card-alias").value.trim().slice(0,32),photo
        });
        const blob=await TarotVisualCard.png(canvas);
        if (version!==previewVersion) return;
        const preview=el("card-preview"); preview.width=canvas.width; preview.height=canvas.height;
        preview.getContext("2d").drawImage(canvas,0,0);
        pngBlob=blob; el("download").disabled=false;
        const file=new File([blob],"lectura-tarot.png",{type:"image/png"});
        el("share-image").hidden=!(navigator.canShare && navigator.canShare({files:[file]}) && navigator.share);
        el("photo-status").textContent=photo?"Foto incluida solo en la vista previa.":"Vista previa lista.";
      } catch (_) {
        if (version===previewVersion) el("photo-status").textContent="No se pudo crear la vista previa.";
      }
    },100);
  }
  async function choosePhoto() {
    const file=el("card-photo").files[0], version=++photoVersion;
    if (!file) return;
    photo=null; el("remove-photo").disabled=false; schedulePreview();
    if (!file.type.startsWith("image/") || file.size>12*1024*1024) {
      clearPhoto(); el("photo-status").textContent="Elige una imagen de hasta 12 MB."; return;
    }
    el("photo-status").textContent="Preparando foto local…";
    try {
      const image=await TarotVisualCard.localImage(file);
      if (version!==photoVersion) return;
      photo=image; schedulePreview();
    } catch (_) {
      if (version===photoVersion) {clearPhoto(); el("photo-status").textContent="No se pudo abrir la imagen.";}
    }
  }
  async function nativeShare(image=false) {
    if (!shareUrl) {showSharingSetup();return;}
    try {
      const text=TarotSharing.text(mode.title,entries(),stories());
      const data={title:mode.title,text,url:shareUrl};
      if (image && pngBlob) {
        const file=new File([pngBlob],"lectura-tarot.png",{type:"image/png"});
        const withFile={...data,files:[file]};
        if (navigator.canShare?.(withFile)) await navigator.share(withFile);
        else await navigator.share({title:mode.title,text:shareMessage,files:[file]});
      } else {
        await navigator.share(data);
      }
      shareStatus("Se completó la acción del selector para compartir.");
    } catch (error) {
      if (error.name!=="AbortError") shareStatus("No se pudo compartir desde este dispositivo.");
    }
  }
  function showSharingSetup() {
    const dialog=el("sharing-setup");
    if (typeof dialog.showModal==="function") dialog.showModal();
    else shareStatus("Configura publicBaseUrl en config/site.json para compartir enlaces públicos.");
  }
  function openShare(url,available=!!shareUrl) {
    if (!available) {showSharingSetup();return;}
    const popup=window.open(url,"_blank");
    if (!popup) {shareStatus("No se pudo abrir el diálogo. Revisa el bloqueo de ventanas del navegador.");return;}
    try {popup.opener=null;} catch (_) {}
    shareStatus("Se abrió el diálogo para compartir.");
  }
  el("sound-toggle").addEventListener("click",async ()=>{
    const button=el("sound-toggle"), enable=button.getAttribute("aria-pressed")!=="true";
    button.disabled=true;
    const active=await TarotSound.activate(enable);
    button.setAttribute("aria-pressed",String(active));
    button.textContent=active?"♫ Sonido encendido":"♪ Sonido apagado";
    button.disabled=false;
    if (active) TarotSound.play("transition");
    else if (enable) status("El sonido no está disponible en este navegador.");
  });
  el("previous-page").addEventListener("click",()=>movePage(-1));
  el("next-page").addEventListener("click",()=>movePage(1));
  el("shuffle").addEventListener("click",()=>reset(true));
  el("restart").addEventListener("click",()=>{
    if (shared) {try {history.replaceState(null,"",location.pathname+location.search);} catch (_) {}}
    reset(!daily); el("selection-area").scrollIntoView({block:"nearest"});
  });
  el("copy-link").addEventListener("click",async ()=>{
    if (!shareUrl) {showSharingSetup();return;}
    shareStatus(await TarotSharing.copy(shareUrl)?"Enlace copiado.":"No se pudo copiar el enlace.");
  });
  el("facebook").addEventListener("click",()=>openShare(TarotSharing.facebookUrl(shareUrl)));
  el("whatsapp").addEventListener("click",()=>openShare(TarotSharing.whatsappUrl(shareMessage)));
  el("create-challenge").addEventListener("click",createChallenge);
  el("challenge-copy").addEventListener("click",async ()=>{
    if (!challengeUrl) {showSharingSetup();return;}
    el("challenge-status").textContent=await TarotSharing.copy(challengeUrl)?"Enlace del reto copiado.":"No se pudo copiar el enlace.";
  });
  el("challenge-whatsapp").addEventListener("click",()=>openShare(
    TarotSharing.whatsappUrl("✦ Elige una de tres cartas y descubre tu mensaje.\n"+challengeUrl),!!challengeUrl));
  el("native-share").addEventListener("click",()=>nativeShare());
  el("share-image").addEventListener("click",()=>nativeShare(true));
  el("customize").addEventListener("click",()=>{
    if (!el("card-studio").hidden) {closeStudio();return;}
    const studio=el("card-studio");
    studio.hidden=false; el("customize").setAttribute("aria-expanded","true"); schedulePreview();
    studio.focus({preventScroll:true});
    studio.scrollIntoView({behavior:reduced.matches?"auto":"smooth",block:"nearest"});
  });
  el("card-format").addEventListener("change",schedulePreview);
  el("card-alias").addEventListener("input",schedulePreview);
  el("card-photo").addEventListener("change",choosePhoto);
  el("remove-photo").addEventListener("click",()=>{clearPhoto();schedulePreview();});
  el("download").addEventListener("click",()=>{
    if (!pngBlob) return;
    const url=URL.createObjectURL(pngBlob), link=document.createElement("a");
    link.href=url; link.download="lectura-tarot.png"; link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  document.title=mode.title+" | Tarot interactivo";
  el("mode-label").textContent=mode.label;
  el("reading-title").textContent=mode.title;
  el("reading-description").textContent=mode.description;
  el("invitation").textContent=mode.invitation;
  if (daily) {
    el("daily-nav").classList.add("active"); el("daily-nav").setAttribute("aria-current","page");
    el("restart").textContent="Volver a la carta";
  }
  if (challenge) el("restart").textContent="Volver a elegir";
  if (shared) {
    deck=shared.entries; picks=deck.map((_,i)=>i); complete=true; showResults();
  } else reset();
})();
