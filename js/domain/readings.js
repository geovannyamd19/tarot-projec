/* Reglas locales de lectura. Sin dependencias de interfaz ni servicios. */
window.TarotDomain = (() => {
  const modes = {
    diario:{title:"Tarot diario",label:"CARTA DEL DÍA",description:"Revela la carta que acompaña la fecha de hoy y descubre una invitación a reflexionar.",positions:["Tu carta de hoy"],field:"general",invitation:"Antes de seguir con tu día, regálate un instante de calma. Revela la carta que acompaña esta fecha."},
    una:{title:"Lectura de una carta",label:"UNA CARTA",description:"Piensa en una pregunta o intención y elige la carta que más te atraiga.",positions:["Tu perspectiva"],field:"general",invitation:"Deja que una pregunta ocupe el centro de tu atención. Recorre el abanico y elige la carta que despierte tu curiosidad."},
    tres:{title:"Pasado, presente y futuro",label:"TRES CARTAS",description:"Elige tres cartas en orden para explorar lo vivido, el momento actual y una posible dirección.",positions:["Pasado","Presente","Futuro"],field:"general",invitation:"Tres cartas abrirán una conversación con tu recorrido. Elige primero la del pasado, después la del presente y por último una dirección posible."},
    amor:{title:"Tarot del amor",label:"LECTURA TEMÁTICA",description:"Elige una carta para reflexionar sobre tus vínculos y tu manera de relacionarte.",positions:["Tus vínculos"],field:"amor",invitation:"Piensa en la forma en que das y recibes afecto. Elige una carta para explorar qué conversación merece espacio."},
    trabajo:{title:"Trabajo y dinero",label:"LECTURA TEMÁTICA",description:"Elige una carta para observar tus prioridades profesionales y materiales.",positions:["Tus prioridades"],field:"trabajo",invitation:"Trae a tu mente un proyecto o una decisión cotidiana. Elige una carta para observar tus prioridades con otra perspectiva."},
    crecimiento:{title:"Crecimiento personal",label:"LECTURA TEMÁTICA",description:"Elige una carta para explorar tus hábitos y tu proceso de aprendizaje.",positions:["Tu crecimiento"],field:"crecimiento",invitation:"Piensa en algo que estés aprendiendo sobre ti. Elige una carta y deja que su imagen abra una nueva pregunta."}
  };
  function shuffle(items,random) {
    const result=items.slice();
    for (let i=result.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function createDeck(cards,random) {
    return shuffle(cards.map(card=>({card,reversed:random()<.25})),random);
  }
  function dailyCard(cards,date) {
    const seed=date.getFullYear()*10000+(date.getMonth()+1)*100+date.getDate();
    return {card:cards[(seed*17+11)%cards.length],reversed:seed%3===0};
  }
  function deckPages(size,maxVisible=6) {
    if (size<=0 || maxVisible<=0) return [];
    const count=Math.ceil(size/maxVisible), base=Math.floor(size/count), extra=size%count;
    let start=0;
    return Array.from({length:count},(_,i)=>{
      const end=start+base+(i<extra?1:0), range=[start,end];
      start=end; return range;
    });
  }
  return {modes,shuffle,createDeck,dailyCard,deckPages};
})();
