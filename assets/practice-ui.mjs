import {createPractice,mulligan,keep,drawOne,moveCard,toggleTap,nextTurn,changeLife} from './practice.mjs';

export function mountPractice(getDeck,getFormat){
 const $=id=>document.getElementById(id);
 if(!$('practice-start'))return;
 const node=(tag,label,cls)=>{const e=document.createElement(tag);if(label!==null)e.textContent=label;if(cls)e.className=cls;return e;};
 const button=(label,fn)=>{const e=node('button',label);e.type='button';e.addEventListener('click',fn);return e;};
 let state=null,selected=[];
 const zoneNames={hand:'Hand',battlefield:'Battlefield',graveyard:'Graveyard',exile:'Exile'};
 function render(){
  const opening=state.phase==='opening';
  $('practice-status').textContent=opening?'Opening hand: select '+state.mulligans+' cards to bottom ('+selected.length+' selected).':'Manual playtest. Draw and move cards as needed.';
  for(const [id,disabled] of Object.entries({'practice-mulligan':!opening||state.mulligans>=7,'practice-keep':!opening||selected.length!==state.mulligans,'practice-draw':opening||!state.library.length,'practice-turn':opening,'practice-life-minus':opening,'practice-life-plus':opening}))$(id).disabled=disabled;
  const stats=Object.entries({Turn:state.turn,Life:state.life,Library:state.library.length,Hand:state.hand.length});
  $('practice-score').replaceChildren(...stats.map(([k,v])=>{const e=node('div',null,'stat');e.append(node('small',k),node('b',String(v)));return e;}));
  $('practice-zones').replaceChildren(...Object.entries(zoneNames).map(([key,label])=>{
   const zone=node('section',null,'practice-zone'),cards=node('div',null,'practice-cards');
   zone.append(node('h4',label+' · '+state[key].length),cards);
   for(const item of state[key]){
    const tile=node('article',null,'practice-card');
    try{const u=new URL(item.card.image_uris?.normal||item.card.card_faces?.[0]?.image_uris?.normal);if(u.protocol==='https:'&&['cards.scryfall.io','c1.scryfall.com'].includes(u.hostname)){const img=node('img',null);img.src=u.href;img.alt=item.card.name;img.loading='lazy';if(item.tapped)img.className='tapped';tile.append(img);}}catch{}
    tile.append(node('small',item.card.name));
    if(opening&&key==='hand'){
     const b=button(selected.includes(item.id)?'Selected':'Bottom',()=>{if(selected.includes(item.id))selected=selected.filter(x=>x!==item.id);else if(selected.length<state.mulligans)selected.push(item.id);render();});
     b.setAttribute('aria-pressed',String(selected.includes(item.id)));tile.append(b);
    }else if(!opening){
     const menu=node('select',null);menu.setAttribute('aria-label','Move '+item.card.name+' from '+label);
     const first=node('option','Move to…');first.value='';menu.append(first);
     for(const [dest,name] of Object.entries(zoneNames)){if(dest===key)continue;const o=node('option',name);o.value=dest;menu.append(o);}
     menu.addEventListener('change',()=>{if(menu.value){state=moveCard(state,item.id,key,menu.value);render();}});tile.append(menu);
     if(key==='battlefield')tile.append(button(item.tapped?'Untap':'Tap',()=>{state=toggleTap(state,item.id);render();}));
    }cards.append(tile);
   }if(!state[key].length)cards.append(node('p','Empty','muted'));return zone;
  }));
 }
 const bind=(id,fn)=>$(id).addEventListener('click',()=>{try{fn();render();}catch(e){$('practice-status').textContent=e.message;}});
 bind('practice-start',()=>{if(getFormat()==='commander')throw Error('Commander-zone play is not supported yet. Choose a non-Commander deck.');state=createPractice(getDeck());selected=[];});
 bind('practice-mulligan',()=>{state=mulligan(state);selected=[];});
 bind('practice-keep',()=>{state=keep(state,selected);selected=[];});
 bind('practice-draw',()=>{state=drawOne(state);});
 bind('practice-turn',()=>{state=nextTurn(state);});
 bind('practice-life-minus',()=>{state=changeLife(state,-1);});
 bind('practice-life-plus',()=>{state=changeLife(state,1);});
}
