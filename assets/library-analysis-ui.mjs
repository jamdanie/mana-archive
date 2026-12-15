import {compareDecks,collectionSummary,collectionConflicts} from './library-analysis.mjs';
export function mountLibraryAnalysis({getRows,getDecks,getOwned,getCatalog,money}){
 const root=document.getElementById('library-analysis');if(!root)return ()=>{};
 const el=(tag,label,cls)=>{const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;};
 const field=(label,select)=>{const l=el('label',label,'field');l.append(select);return l;};
 const first=el('select'),second=el('select'),mode=el('select'),allocation=el('fieldset'),result=el('div'),overview=el('div'),conflicts=el('div');
 for(const [value,label] of [['identity','Gameplay identity'],['printing','Exact printing and finish']]){const o=el('option',label);o.value=value;mode.append(o);}
 root.replaceChildren(el('h3','Compare your decks'),el('p','Compare the active workspace with saved versions. Gameplay mode ignores art changes; printing mode counts them.'),field('Before',first),field('After',second),field('Comparison mode',mode),result,el('h3','Collection overview'),overview,el('h3','Shared-card conflicts'),el('p','Select decks you intend to keep assembled at the same time. Saved versions are not automatically treated as separate physical decks.'),allocation,conflicts);
 let selected=new Set(),previousDecks=[];
 function current(){return [{name:'Active workspace',rows:getRows()},...getDecks().map((d,i)=>({name:(d.config?.name||'Saved deck')+' (#'+(i+1)+')',rows:d.rows}))];}
 function renderComparison(){
  const decks=current(),a=decks[Number(first.value)],b=decks[Number(second.value)];result.replaceChildren();
  if(!a||!b||first.value===second.value){result.append(el('p','Save a second deck and choose two different versions.'));return;}
  const r=compareDecks(a.rows,b.rows,getOwned(),mode.value);
  const signed=v=>v===null?'Unknown':(v>0?'+':v<0?'−':'')+money(Math.abs(v));
  const grid=el('div',undefined,'stats');
  for(const [label,value] of [['Shared copies',r.shared],['Changed entries',r.changes.length],['Total value change',signed(r.totalDelta)],['Purchase cost change',signed(r.missingDelta)],['Lands before / after',r.firstCurve.lands+' / '+r.secondCurve.lands]]){const stat=el('div',undefined,'stat');stat.append(el('small',label),el('b',String(value)));grid.append(stat);}result.append(grid);
  const list=el('ul',undefined,'insight-list');for(const x of r.changes)list.append(el('li',x.name+' · '+x.before+' → '+x.after+(mode.value==='printing'?' ('+x.id+')':'')));if(!r.changes.length)list.append(el('li','No differences in this comparison mode.'));result.append(list);
 }
 function renderConflicts(){
  const chosen=current().filter((_,i)=>selected.has(i)),list=el('ul',undefined,'insight-list');conflicts.replaceChildren();
  if(chosen.length<2){conflicts.append(el('p','Select at least two decks to check for shared-card conflicts.'));return;}
  for(const r of collectionConflicts(chosen,getOwned()))list.append(el('li',r.name+' / '+r.finish+' — '+r.required+' needed, '+r.owned+' owned, '+r.shortfall+' short. '+r.decks.map(d=>d.name+': '+d.qty).join('; ')));
  if(!list.children.length)list.append(el('li','No overlapping printing shortages in selected decks.'));conflicts.append(list);
 }
 function refresh(){
  const decks=current(),names=decks.map(x=>x.name);
  if(JSON.stringify(names)!==JSON.stringify(previousDecks)){selected=new Set();previousDecks=names;}
  for(const select of [first,second]){const old=select.value;select.replaceChildren(...decks.map((d,i)=>{const o=el('option',d.name);o.value=String(i);return o;}));select.value=decks[Number(old)]?old:'0';if(!select.value)select.value='0';}
  if(decks.length>1&&first.value===second.value)second.value=first.value==='0'?'1':'0';
  const summary=collectionSummary(getOwned(),getCatalog()),grid=el('div',undefined,'stats');
  for(const [label,value] of [['Owned copies',summary.copies],['Printing/finish entries',summary.entries],['Identified cards',summary.identifiedCards],['Known reference value',money(summary.knownValue)],['Unpriced copies',summary.unknown],['Foil / etched',summary.finishes.foil+' / '+summary.finishes.etched]]){const s=el('div',undefined,'stat');s.append(el('small',label),el('b',String(value)));grid.append(s);}overview.replaceChildren(grid,el('p','Reference estimates from stored card records; unknown prices are excluded.'));
  allocation.replaceChildren(el('legend','Decks to allocate'));decks.forEach((d,i)=>{const label=el('label',undefined,'allocation-choice'),check=el('input');check.type='checkbox';check.checked=selected.has(i);check.addEventListener('change',()=>{if(check.checked)selected.add(i);else selected.delete(i);renderConflicts();});label.append(check,document.createTextNode(d.name));allocation.append(label);});
  renderComparison();renderConflicts();
 }
 for(const s of [first,second,mode])s.addEventListener('change',renderComparison);
 refresh();return refresh;
}
