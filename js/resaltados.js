"use strict";
/* Resaltados: citas ancladas al texto, no a las coordenadas ni al HTML de la pantalla. */
const Resaltados=(()=>{
  const colors={yellow:"Amarillo",green:"Verde",blue:"Azul",pink:"Rosa"};
  const selector=".puente > p,.puente dd:not(.lk),.step > h2,.step .tx :is(p,li,th,td,.fo,h3),.step .vs :is(p,li,th,td,.fo,h3),.step .kt dd,.step .case details p";
  let toolbar=null, pending=null, pointing=false, jump=null;
  const records=()=>S.highlights;
  const valid=(list)=>Array.isArray(list)&&list.every(h=>h&&typeof h.id==="string"&&/^[\w-]{1,100}$/.test(h.id)&&Number.isInteger(h.lesson)&&h.lesson>=1&&h.lesson<=59&&Number.isInteger(h.step)&&h.step>=0&&typeof h.title==="string"&&Object.hasOwn(colors,h.color)&&Array.isArray(h.parts)&&h.parts.length>0&&h.parts.every(p=>p&&Number.isInteger(p.block)&&p.block>=0&&Number.isInteger(p.start)&&p.start>=0&&typeof p.quote==="string"&&p.quote.trim()&&typeof p.before==="string"&&typeof p.after==="string"))&&new Set(list.map(h=>h.id)).size===list.length;
  const stepFor=h=>{
    const steps=stepsOf(h.lesson);
    if(steps[h.step]?.t===h.title)return h.step;
    const matches=steps.map((s,i)=>s.t===h.title?i:-1).filter(i=>i>=0);
    return matches.length===1?matches[0]:-1;
  };
  const makePart=(text,block,start,end)=>({block,start,quote:text.slice(start,end),before:text.slice(Math.max(0,start-32),start),after:text.slice(end,end+32)});
  // Recoloca la cita si se movió un párrafo. Si queda ambigua, no marca otro texto por error.
  function locate(texts,p){
    const hits=[];
    texts.forEach((text,block)=>{
      for(let start=text.indexOf(p.quote);start!==-1;start=text.indexOf(p.quote,start+p.quote.length)){
        const before=text.slice(0,start),after=text.slice(start+p.quote.length);
        const score=(p.before&&before.endsWith(p.before)?1:0)+(p.after&&after.startsWith(p.after)?1:0);
        const direct=block===p.block&&start===p.start;
        hits.push({block,start,end:start+p.quote.length,score,direct});
      }
    });
    if(!hits.length)return null;
    if(hits.length===1)return hits[0];
    const max=Math.max(...hits.map(h=>h.score)),best=hits.filter(h=>h.score===max);
    if(best.length===1&&max>0)return best[0];
    const direct=best.find(h=>h.direct);
    return direct&&max>0?direct:null;
  }
  function blocks(){
    const all=$$(selector,$("#page")).filter(b=>!b.closest(".wid,.opts,svg,pre")&&!b.querySelector(selector));
    return all;
  }
  const current=()=>records().filter(h=>h.lesson===lesson&&stepFor(h)===stepN);
  const same=(a,b)=>a.length===b.length&&a.every((p,i)=>p.block===b[i].block&&p.start===b[i].start&&p.quote===b[i].quote);
  function capture(){
    const sel=getSelection(),root=$("#page");
    if(page!=="leccion"||!sel||sel.isCollapsed||!sel.rangeCount)return null;
    const r=sel.getRangeAt(0);
    if(!root.contains(r.startContainer)||!root.contains(r.endContainer))return null;
    const parts=[];
    blocks().forEach((b,i)=>{
      if(!r.intersectsNode(b)||!b.getClientRects().length)return;
      const text=b.textContent;
      let start=0,end=text.length;
      if(b.contains(r.startContainer)){
        const prefix=document.createRange();prefix.selectNodeContents(b);prefix.setEnd(r.startContainer,r.startOffset);start=prefix.toString().length;
      }
      if(b.contains(r.endContainer)){
        const prefix=document.createRange();prefix.selectNodeContents(b);prefix.setEnd(r.endContainer,r.endOffset);end=prefix.toString().length;
      }
      while(start<end&&/\s/.test(text[start]))start++;
      while(end>start&&/\s/.test(text[end-1]))end--;
      if(end>start)parts.push(makePart(text,i,start,end));
    });
    if(!parts.length)return null;
    const text=parts.map(p=>p.quote).join(" ");
    if(!text.trim()||text.length>25000)return null;
    return {lesson,step:stepN,title:stepsOf(lesson)[stepN].t,parts,existing:current().find(h=>same(h.parts,parts))?.id};
  }
  function clearMarks(){
    const parents=new Set;
    for(const mark of $$("#page mark.saved-highlight")){
      parents.add(mark.parentNode);mark.replaceWith(...mark.childNodes);
    }
    parents.forEach(p=>p.normalize());
  }
  function paint(){
    clearMarks();
    if(page!=="leccion")return;
    const bs=blocks(),texts=bs.map(b=>b.textContent),byBlock=bs.map(()=>[]);
    for(const h of current())for(const p of h.parts){
      const hit=locate(texts,p);
      if(hit)byBlock[hit.block].push({...hit,h});
    }
    bs.forEach((b,i)=>{
      const intervals=byBlock[i];if(!intervals.length)return;
      const walker=document.createTreeWalker(b,NodeFilter.SHOW_TEXT),nodes=[];
      let n,offset=0;
      while(n=walker.nextNode()){nodes.push({n,start:offset,end:offset+n.length});offset+=n.length}
      for(const {n,start,end} of nodes){
        const hits=intervals.filter(p=>p.start<end&&p.end>start);
        if(!hits.length)continue;
        const cuts=[...new Set([start,end,...hits.flatMap(p=>[Math.max(start,p.start),Math.min(end,p.end)])])].sort((a,b)=>a-b);
        const frag=document.createDocumentFragment();
        for(let j=1;j<cuts.length;j++){
          const a=cuts[j-1],z=cuts[j],value=n.data.slice(a-start,z-start);
          const hit=hits.findLast(p=>p.start<=a&&p.end>=z);
          if(!hit){frag.append(value);continue}
          const mark=document.createElement("mark");mark.className="saved-highlight";mark.dataset.color=hit.h.color;mark.dataset.highlightId=hit.h.id;mark.textContent=value;frag.append(mark);
        }
        n.replaceWith(frag);
      }
    });
    const count=$("#highlight-count");
    if(count)count.textContent="Ver resaltados ("+records().length+")";
  }
  function hide(){toolbar?.remove();toolbar=null;pending=null;pointing=false}
  function show(data){
    pending=data;
    if(!toolbar){
      toolbar=el('<div class="highlight-tools" role="group" aria-label="Resaltar texto"><span class="highlight-label">Resaltar</span><div class="highlight-colors"></div><button type="button" class="btn highlight-remove" hidden>Quitar</button><button type="button" class="icb highlight-close" aria-label="Cerrar opciones de resaltado">'+ICON.x+'</button></div>');
      const group=$(".highlight-colors",toolbar);
      for(const [color,label] of Object.entries(colors)){
        const b=el('<button type="button" class="highlight-swatch" data-color="'+color+'" aria-label="Resaltar en '+label.toLowerCase()+'" title="'+label+'"><i></i></button>');
        b.onclick=()=>commit(color);group.append(b);
      }
      toolbar.addEventListener("pointerdown",e=>{pointing=true;if(e.pointerType==="mouse")e.preventDefault()});
      toolbar.addEventListener("pointerup",()=>{setTimeout(()=>{pointing=false},0)});
      toolbar.addEventListener("pointercancel",()=>{pointing=false});
      $(".highlight-remove",toolbar).onclick=()=>{if(pending?.existing){remove(pending.existing);getSelection()?.removeAllRanges();hide();paint();toast("Resaltado eliminado.")}};
      $(".highlight-close",toolbar).onclick=()=>{getSelection()?.removeAllRanges();hide()};
      document.body.append(toolbar);
    }
    const existing=records().find(h=>h.id===data.existing);
    $(".highlight-remove",toolbar).hidden=!existing;
    $(".highlight-label",toolbar).textContent=existing?"Editar":"Resaltar";
    $$(".highlight-swatch",toolbar).forEach(b=>b.setAttribute("aria-pressed",String(existing?.color===b.dataset.color)));
  }
  function commit(color){
    if(!pending||page!=="leccion"||pending.lesson!==lesson||pending.step!==stepN)return hide();
    const {existing,...data}=pending;
    const h=records().find(x=>x.id===existing);
    if(h)h.color=color;
    else records().push({...data,color,id:globalThis.crypto?.randomUUID?.()||"h-"+Date.now()+"-"+Math.random().toString(36).slice(2)});
    save();getSelection()?.removeAllRanges();hide();paint();toast(h?"Color actualizado.":"Resaltado guardado.");
  }
  function remove(id){S.highlights=records().filter(h=>h.id!==id);save()}
  function update(){
    if(pointing||toolbar?.contains(document.activeElement))return;
    const fresh=capture();
    if(fresh)show(fresh);else if(!pending?.existing)hide();
  }
  function mount(head){
    hide();
    const strip=el('<div class="highlight-strip"><span>Seleccioná texto para resaltarlo.</span><a id="highlight-count" href="#apuntes"></a></div>');
    head.append(strip);
    paint();
    if(jump){
      const target=jump;jump=null;
      requestAnimationFrame(()=>{
        const marks=$$("#page mark.saved-highlight").filter(m=>m.dataset.highlightId===target);
        if(!marks.length){toast("La cita guardada ya no coincide con el texto de este paso.");return}
        for(let d=marks[0].closest("details");d;d=d.parentElement.closest("details"))d.open=true;
        marks[0].scrollIntoView({block:"center"});marks[0].classList.add("highlight-flash");
        setTimeout(()=>marks[0].classList.remove("highlight-flash"),2000);
      });
    }
  }
  function library(){
    const n=el('<section class="sec highlight-library"><h2>Resaltados <span class="highlight-total"></span></h2><p class="lead highlight-empty">Seleccioná una frase o varios párrafos en una lección y elegí un color. Se guardarán acá.</p><div class="highlight-filter" hidden><label>Buscar resaltados<input type="search" placeholder="Texto o tema"></label><label>Color<select><option value="">Todos</option>'+Object.entries(colors).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")+'</select></label></div><div class="highlight-list"></div></section>');
    const input=$("input",n),select=$("select",n),list=$(".highlight-list",n);
    function render(){
      const all=records(),q=gk(input.value.trim()),color=select.value;
      $(".highlight-total",n).textContent=all.length?"· "+all.length:"";
      $(".highlight-empty",n).hidden=!!all.length;$(".highlight-filter",n).hidden=!all.length;list.replaceChildren();
      const filtered=all.slice().reverse().filter(h=>(!color||color===h.color)&&gk(TEMAS[h.lesson-1].title+" "+h.title+" "+h.parts.map(p=>p.quote).join(" ")).includes(q));
      if(all.length&&!filtered.length)list.append(el('<p class="note">No hay resaltados que coincidan.</p>'));
      for(const h of filtered){
        const index=stepFor(h),href="#leccion-"+h.lesson+"-"+(index<0?1:index+1);
        const item=el('<article class="highlight-card" data-color="'+h.color+'"><div class="highlight-meta"><a href="'+href+'">'+esc(TEMAS[h.lesson-1].title)+'</a><small>'+esc(h.title)+(index<0?' · paso modificado':' · paso '+(index+1))+'</small></div><blockquote></blockquote><div class="row"><button type="button" class="btn q highlight-copy">Copiar</button><button type="button" class="btn q highlight-delete">Quitar</button></div></article>');
        const quote=h.parts.map(p=>p.quote).join("\n");
        $("blockquote",item).textContent=quote;
        $("a",item).onclick=()=>{jump=h.id};
        $(".highlight-copy",item).onclick=()=>copy(quote);
        $(".highlight-delete",item).onclick=()=>{remove(h.id);render();toast("Resaltado eliminado.")};
        list.append(item);
      }
    }
    input.oninput=select.onchange=render;render();return n;
  }
  function init(){
    document.addEventListener("selectionchange",update);
    document.addEventListener("click",e=>{
      if(toolbar?.contains(e.target))return;
      const mark=e.target.closest?.("mark.saved-highlight");
      if(mark&&!e.target.closest(".tm")&&getSelection()?.isCollapsed){
        const h=records().find(h=>h.id===mark.dataset.highlightId);
        if(h)show({lesson,step:stepN,title:h.title,parts:h.parts,existing:h.id});
      }else if(!capture())hide();
    });
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&toolbar){getSelection()?.removeAllRanges();hide()}});
  }
  return {valid,locate,makePart,mount,library,init,hide};
})();
if(typeof module!=="undefined")module.exports=Resaltados;
