import {alternativeNames,evaluateSwap} from './substitutions.mjs';
import {price} from './core.mjs';
export function mountSwaps({getRows,getOwned,getCatalog,getSettings,request,apply,money}){
 const root=document.getElementById('swap-preview');let sequence=0;
 if(!root)return ()=>{};
 const el=(tag,label)=>{const n=document.createElement(tag);if(label!==undefined)n.textContent=label;return n;};
 const button=(label,fn)=>{const n=el('button',label);n.type='button';n.addEventListener('click',fn);return n;};
 return async source=>{
  const seq=++sequence,original={...source};root.replaceChildren(el('p','Finding alternatives for '+source.card.name+'…'));
  const names=alternativeNames(source.card);
  if(!names.length){root.replaceChildren(el('p','No curated role replacement is recorded for this card. Try the archive search instead.'));return;}
  try{
   const data=await request('https://api.scryfall.com/cards/collection',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({identifiers:names.map(x=>({name:x.name}))})});
   if(seq!==sequence)return;
   const nameMap=new Map(names.map(x=>[x.name.toLowerCase(),x])),pool=new Map();
   for(const card of [...(data.data||[]),...Object.values(getCatalog())])if(nameMap.has(card.name.toLowerCase()))pool.set(card.id,card);
   root.replaceChildren(el('h5','Alternatives to '+source.card.name),el('p','These candidates share a curated deck role. Their timing, effects and power can differ.'));
   for(const card of pool.values()){
    for(const finish of (card.finishes||[]).filter(f=>['nonfoil','foil','etched'].includes(f))){
     const current=getRows(),index=current.indexOf(source),result=evaluateSwap(current,index,card,finish,getOwned(),getSettings());
     const section=el('article');section.className='swap-option';
     section.append(el('strong',card.name+' · '+finish),el('p',nameMap.get(card.name.toLowerCase()).role+' / '+(card.set_name||card.set||'Unknown set')+' · '+(price(card,finish)===null?'unpriced':money(price(card,finish))+' each')));
     if(!result.ok)section.append(el('p',result.reason));
     else{
      section.append(el('p','Replacing '+source.qty+' copies: '+(result.delta===null?'cost change unknown':(result.delta<0?'save ':result.delta>0?'add ':'change ')+money(Math.abs(result.delta)))+' · '+(result.withinBudget?'within budget':'over budget or unpriced')+' · '+(result.withinCap?'within card cap':'over cap or unpriced')));
      if(result.withinBudget&&result.withinCap)section.append(button('Apply replacement',()=>{
       if(getRows().indexOf(source)<0||source.card.id!==original.card.id||source.finish!==original.finish||source.qty!==original.qty){root.replaceChildren(el('p','The source card changed. Review alternatives again.'));return;}
       const fresh=evaluateSwap(getRows(),getRows().indexOf(source),card,finish,getOwned(),getSettings());
       if(!fresh.ok||!fresh.withinBudget||!fresh.withinCap){root.replaceChildren(el('p','Settings or ownership changed. Review alternatives again.'));return;}
       if(!confirm('Replace '+source.qty+' copies of '+source.card.name+' with '+card.name+'?'))return;
       apply(fresh.rows);root.replaceChildren(el('p','Replacement applied. Review mana curve, legality and Commander bracket checks in the workspace.'));
      }));
     }root.append(section);
    }
   }if(!pool.size)root.append(el('p','No candidate printing was returned.'));
  }catch(e){if(seq===sequence)root.replaceChildren(el('p',e.message));}
 };
}
