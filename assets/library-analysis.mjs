import {keyOf,price,summarize,manaCurve} from './core.mjs';

function aggregate(rows,mode){
 const map=new Map();
 for(const r of rows){
  const id=mode==='printing'?keyOf(r.card.id,r.finish):(r.card.oracle_id||'name:'+r.card.name.toLowerCase());
  const current=map.get(id)||{name:r.card.name,qty:0};
  current.qty+=r.qty;map.set(id,current);
 }return map;
}
export function compareDecks(left,right,owned={},mode='identity'){
 if(!['identity','printing'].includes(mode))throw Error('Unknown comparison mode.');
 const a=aggregate(left,mode),b=aggregate(right,mode),changes=[];let shared=0;
 for(const id of new Set([...a.keys(),...b.keys()])){
  const x=a.get(id),y=b.get(id),before=x?.qty||0,after=y?.qty||0;
  shared+=Math.min(before,after);
  if(before!==after)changes.push({id,name:y?.name||x.name,before,after,delta:after-before});
 }
 changes.sort((x,y)=>x.name.localeCompare(y.name)||x.id.localeCompare(y.id));
 const first=summarize(left,owned),second=summarize(right,owned);
 return {first,second,shared,changes,firstCurve:manaCurve(left),secondCurve:manaCurve(right),
 totalDelta:first.unknown||second.unknown?null:second.total-first.total,
 missingDelta:first.unknownMissing||second.unknownMissing?null:second.missing-first.missing};
}
export function collectionSummary(owned,catalog){
 let copies=0,knownValue=0,unknown=0,entries=0;
 const identities=new Set(),sets=new Set(),finishes={nonfoil:0,foil:0,etched:0};
 for(const [key,qty] of Object.entries(owned)){
  if(!Number.isInteger(qty)||qty<=0)continue;
  entries++;copies+=qty;
  const card=catalog[key],finish=key.split(':').at(-1);
  if(Object.hasOwn(finishes,finish))finishes[finish]+=qty;
  if(card){identities.add(card.oracle_id||'name:'+card.name.toLowerCase());if(card.set)sets.add(card.set);}
  const unit=card?price(card,finish):null;
  if(unit===null)unknown+=qty;else knownValue+=unit*qty;
 }return {copies,entries,knownValue,unknown,identifiedCards:identities.size,sets:sets.size,finishes};
}
export function collectionConflicts(decks,owned){
 const demand=new Map();
 for(const [index,deck] of decks.entries()){
  for(const r of deck.rows){
   const key=keyOf(r.card.id,r.finish);
   const entry=demand.get(key)||{key,name:r.card.name,finish:r.finish,required:0,decks:new Map()};
   entry.required+=r.qty;entry.decks.set(index,(entry.decks.get(index)||0)+r.qty);demand.set(key,entry);
  }
 }
 return [...demand.values()].filter(x=>x.decks.size>1&&x.required>(owned[x.key]||0)).map(x=>({...x,owned:owned[x.key]||0,shortfall:x.required-(owned[x.key]||0),decks:[...x.decks].map(([index,qty])=>({index,name:decks[index].name,qty}))})).sort((a,b)=>b.shortfall-a.shortfall||a.name.localeCompare(b.name));
}
