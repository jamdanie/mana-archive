import {RECIPES} from './generator.mjs';
import {price,checks,keyOf,summarize} from './core.mjs';
export function alternativeNames(card){
 const name=card.name.toLowerCase(),matches=new Map();
 for(const recipe of Object.values(RECIPES))for(const slot of recipe.slots){
  if(!slot.names.some(n=>n.toLowerCase()===name))continue;
  for(const n of slot.names)if(n.toLowerCase()!==name)matches.set(n,{name:n,role:slot.role,recipe:recipe.name});
 }return [...matches.values()];
}
export function evaluateSwap(rows,index,card,finish,owned,settings){
 const old=rows[index];
 if(!old||!card?.id||!card.games?.includes('paper')||!card.finishes?.includes(finish))return {ok:false,reason:'Invalid or non-paper printing.'};
 if(settings.colors?.length&&(!Array.isArray(card.color_identity)||card.color_identity.some(c=>!settings.colors.includes(c.toLowerCase()))))return {ok:false,reason:'Outside preferred color identity.'};
 if(settings.format!=='casual'&&!['legal','restricted'].includes(card.legalities?.[settings.format]))return {ok:false,reason:'Not eligible for the selected format.'};
 const next=rows.map(r=>({...r}));next.splice(index,1);
 const match=next.find(r=>keyOf(r.card.id,r.finish)===keyOf(card.id,finish));
 if(match){if(match.qty+old.qty>250)return {ok:false,reason:'Printing quantity limit exceeded.'};match.qty+=old.qty;}else next.push({card,finish,qty:old.qty});
 const before=new Set(checks(rows,settings.format,settings.colors||[]));
 const added=checks(next,settings.format,settings.colors||[]).filter(x=>!before.has(x));
 if(added.length)return {ok:false,reason:added.join(' • ')};
 const a=summarize(rows,owned),b=summarize(next,owned),total=settings.basis==='total',cost=total?b.total:b.missing,unknown=total?b.unknown:b.unknownMissing,prior=total?a.total:a.missing,priorUnknown=total?a.unknown:a.unknownMissing;
 const planned=total?old.qty:Math.max(0,(next.filter(r=>keyOf(r.card.id,r.finish)===keyOf(card.id,finish)).reduce((s,r)=>s+r.qty,0))-(owned[keyOf(card.id,finish)]||0));
 const unit=price(card,finish);
 return {ok:true,rows:next,stats:b,delta:unknown||priorUnknown?null:cost-prior,cost,unknown,withinBudget:!unknown&&cost<=settings.budget,withinCap:!planned||(unit!==null&&unit<=settings.cap)};
}
