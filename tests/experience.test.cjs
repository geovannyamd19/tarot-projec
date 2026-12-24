const test=require("node:test"), assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path"), vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const run=(file,context)=>vm.runInContext(fs.readFileSync(path.join(root,file),"utf8"),context);
test("sonido apagado inicialmente y activación explícita",async ()=>{
  let created=0, oscillators=0, noise=0;
  const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
  const node=()=>({connect(){},start(){},stop(){}});
  class Audio {
    constructor(){created++;this.state="suspended";this.currentTime=0;this.sampleRate=1000;this.destination={};}
    async resume(){this.state="running";}
    createOscillator(){oscillators++;return {...node(),frequency:param()};}
    createGain(){return {...node(),gain:param()};}
    createBuffer(_,length){return {getChannelData:()=>new Float32Array(length)};}
    createBufferSource(){noise++;return node();}
    createBiquadFilter(){return {...node(),frequency:param(),Q:param()};}
  }
  const context=vm.createContext({window:{AudioContext:Audio},Math});
  run("js/sound.js",context);
  const sound=context.window.TarotSound;
  sound.play("shuffle");assert.equal(created,0);
  assert.equal(await sound.activate(true),true);
  for(const kind of ["shuffle","select","reveal","transition"]) sound.play(kind);
  assert.ok(oscillators>0 && noise>0);
  await sound.activate(false);
  const before=oscillators+noise;sound.play("reveal");assert.equal(oscillators+noise,before);
});
test("composición local cuadrada y vertical con foto opcional y PNG",async ()=>{
  let revoked=0, draws=[], texts=[];
  class Image {
    set src(value){this.url=value;queueMicrotask(()=>this.onload());}
  }
  const ctx={
    createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},beginPath(){},arc(){},
    fill(){},stroke(){},save(){},restore(){},clip(){},translate(){},rotate(){},
    drawImage(...args){draws.push(args);},fillText(...args){texts.push(args[0]);},
    measureText:s=>({width:s.length*13})
  };
  const context=vm.createContext({window:{},Image,Blob,queueMicrotask,
    URL:{createObjectURL:()=>"blob:local",revokeObjectURL:()=>revoked++}});
  run("data/arcanos.js",context);run("js/art.js",context);
  context.TarotArt=context.window.TarotArt;run("js/visual-card.js",context);
  const visual=context.window.TarotVisualCard;
  const entries=context.window.TarotCards.slice(0,3).map((card,i)=>({card,reversed:i===1}));
  const photo={naturalWidth:800,naturalHeight:600};
  for(const format of ["square","vertical"]){
    const canvas={getContext:()=>ctx,toBlob:fn=>fn(new Blob(["png"],{type:"image/png"}))};
    await visual.render(canvas,{title:"Lectura",entries,stories:[
      {position:"Pasado",hook:"Una frase principal.",meaning:"Una explicación."},
      {position:"Presente",hook:"Otra frase principal.",meaning:"Escucha con calma."},
      {position:"Futuro",hook:"Una última frase.",meaning:"Explora otra opción."}],
      format,alias:"Luna",photo,platformUrl:"https://example.org/tarot/"});
    assert.equal(canvas.width,1080);assert.equal(canvas.height,format==="square"?1080:1350);
    assert.equal((await visual.png(canvas)).type,"image/png");
  }
  assert.ok(draws.some(args=>args[0]===photo));
  assert.ok(texts.includes("Luna"));assert.equal(revoked,3);
  assert.ok(texts.includes("Una frase principal.") && texts.includes("Una explicación."));
  assert.ok(texts.includes("Invertida") && texts.includes("Derecha"));
  assert.ok(texts.includes("https://example.org/tarot/"));
});
