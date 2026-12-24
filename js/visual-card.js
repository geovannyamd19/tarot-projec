/* Composición PNG local. Las fotos nunca salen del navegador. */
window.TarotVisualCard = (() => {
  const cache=new Map();
  function loadImage(url) {
    return new Promise((resolve,reject)=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>reject(new Error("Imagen no compatible"));
      image.src=url;
    });
  }
  async function localImage(blob) {
    const url=URL.createObjectURL(blob);
    try { return await loadImage(url); }
    finally { URL.revokeObjectURL(url); }
  }
  function artwork(card) {
    if (!cache.has(card.id)) {
      const blob=new Blob([TarotArt.card(card)],{type:"image/svg+xml;charset=utf-8"});
      cache.set(card.id,localImage(blob).catch(error=>{cache.delete(card.id);throw error;}));
    }
    return cache.get(card.id);
  }
  function lines(ctx,text,width) {
    const result=[]; let line="";
    for (const word of text.split(/\s+/)) {
      const next=line ? line+" "+word : word;
      if (line && ctx.measureText(next).width>width) {result.push(line);line=word;}
      else line=next;
    }
    if (line) result.push(line);
    return result;
  }
  function circle(ctx,x,y,r) {ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);}
  async function render(canvas, options) {
    const {title,entries,stories,format,alias,photo,platformUrl}=options;
    const images=await Promise.all(entries.map(e=>artwork(e.card)));
    const width=1080, height=format==="square"?1080:1350;
    canvas.width=width; canvas.height=height;
    const ctx=canvas.getContext("2d");
    const bg=ctx.createLinearGradient(0,0,width,height);
    bg.addColorStop(0,"#342146"); bg.addColorStop(.55,"#1c132b"); bg.addColorStop(1,"#100c18");
    ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
    for (let i=0;i<150;i++) {
      ctx.fillStyle=i%3?"#b79b6866":"#e5c688aa";
      circle(ctx,22+(i*137%1036),22+(i*193%(height-44)),i%5===0?2.4:1.1);ctx.fill();
    }
    ctx.strokeStyle="#d8b779";ctx.lineWidth=3;ctx.strokeRect(28,28,width-56,height-56);
    ctx.lineWidth=1;ctx.strokeRect(38,38,width-76,height-76);
    ctx.textAlign="center";ctx.fillStyle="#d8b779";ctx.font="24px Georgia";
    ctx.fillText("✦  TAROT INTERACTIVO  ✦",540,78);
    ctx.fillStyle="#f5eee4";ctx.font="42px Georgia";
    const titleX=photo?440:540;
    ctx.fillText(title,titleX,132,photo?740:930);
    if (alias) {
      ctx.fillStyle="#e2c88f";ctx.font="italic 25px Georgia";
      ctx.fillText(alias,titleX,168,photo?700:900);
    }
    if (photo) {
      const x=933,y=119,r=56;
      ctx.save();circle(ctx,x,y,r);ctx.clip();
      const side=Math.min(photo.naturalWidth,photo.naturalHeight);
      ctx.drawImage(photo,(photo.naturalWidth-side)/2,(photo.naturalHeight-side)/2,side,side,x-r,y-r,r*2,r*2);
      ctx.restore();ctx.strokeStyle="#d8b779";ctx.lineWidth=3;circle(ctx,x,y,r+3);ctx.stroke();
    }
    const count=entries.length, cardWidth=count===1?210:150, cardHeight=cardWidth*1.5;
    const top=195, spacing=290;
    entries.forEach((entry,i)=>{
      const x=540+(i-(count-1)/2)*spacing;
      ctx.save();ctx.translate(x,top+cardHeight/2);
      if (entry.reversed) ctx.rotate(Math.PI);
      ctx.drawImage(images[i],-cardWidth/2,-cardHeight/2,cardWidth,cardHeight);ctx.restore();
      ctx.fillStyle="#d8b779";ctx.font="20px Georgia";
      ctx.fillText(stories[i].position,x,top+cardHeight+25,275);
      ctx.fillStyle="#f5eee4";ctx.font="23px Georgia";
      ctx.fillText(entry.card.name,x,top+cardHeight+53,280);
      ctx.fillStyle="#d8b779";ctx.font="18px Georgia";
      ctx.fillText(entry.reversed?"Invertida":"Derecha",x,top+cardHeight+77,280);
    });
    let y=top+cardHeight+117;
    const available=height-110-y;
    let size=format==="square"?28:34, blocks;
    do {
      ctx.font="bold italic "+size+"px Georgia";
      const primary=stories.map(s=>lines(ctx,s.hook,890));
      ctx.font=(size-3)+"px Georgia";
      blocks=stories.map((s,i)=>({primary:primary[i],secondary:lines(ctx,s.meaning,890)}));
      if (blocks.reduce((n,b)=>n+b.primary.length*(size+6)+b.secondary.length*(size+3)+24,0)<=available) break;
      size--;
    } while (size>19);
    ctx.textAlign="left";
    for (let i=0;i<blocks.length;i++) {
      ctx.fillStyle="#efd49b";ctx.font="bold italic "+size+"px Georgia";
      for (const line of blocks[i].primary) {ctx.fillText(line,95,y);y+=size+6;}
      ctx.fillStyle="#e5dbe9";ctx.font=(size-3)+"px Georgia";
      for (const line of blocks[i].secondary) {ctx.fillText(line,95,y);y+=size+3;}
      y+=24;
    }
    ctx.textAlign="center";ctx.fillStyle="#d8b779";ctx.font="21px Georgia";
    ctx.fillText("Entretenimiento y reflexión personal",540,height-58);
    if (platformUrl) {
      ctx.font="18px Georgia";
      ctx.fillText(platformUrl,540,height-87,900);
    }
  }
  function png(canvas) {
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("PNG no disponible")),"image/png"));
  }
  return {render,png,localImage};
})();
