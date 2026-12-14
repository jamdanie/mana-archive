export const FORMATS={commander:100,standard:60,modern:60,pioneer:60,pauper:60,legacy:60,vintage:60,casual:60};
export const keyOf=(id,finish)=>id+':'+finish;
export function price(card,finish='nonfoil'){const k={nonfoil:'usd',foil:'usd_foil',etched:'usd_etched'}[finish];const raw=card.prices?.[k];return raw==null||raw===''||!Number.isFinite(Number(raw))||Number(raw)<0?null:Math.round(Number(raw)*100);}
export function summarize(rows,owned){let count=0,total=0,missing=0,unknown=0,unknownMissing=0,missingCount=0;const used={};for(const r of rows){const q=r.qty;const k=keyOf(r.card.id,r.finish);const available=Math.max(0,(owned[k]||0)-(used[k]||0));const need=Math.max(0,q-available);used[k]=(used[k]||0)+q;count+=q;missingCount+=need;const p=price(r.card,r.finish);if(p===null){unknown+=q;unknownMissing+=need;}else{total+=q*p;missing+=need*p;}}return {count,total,missing,unknown,unknownMissing,missingCount};}
export function parseDeck(text){const map=new Map();for(const line of text.split(/\r?\n/)){if(!line.trim())continue;const m=line.trim().match(/^(\d+)\s*x?\s+(.+)$/i);if(!m||Number(m[1])<1||Number(m[1])>250)throw Error('Use quantity followed by an exact name: '+line.slice(0,80));const name=m[2].trim();const existing=map.get(name)||0;if(existing+Number(m[1])>250)throw Error('Maximum 250 copies per name.');map.set(name,existing+Number(m[1]));}const list=[...map].map(([name,qty])=>({name,qty}));if(!list.length||list.reduce((s,r)=>s+r.qty,0)>500||list.length>500)throw Error('Import must contain 1–500 cards and no more than 500 distinct names.');return list;}
export function checks(rows,format,colors=[]){const warnings=[];const count=rows.reduce((s,r)=>s+r.qty,0);const target=FORMATS[format];if(target&&(format==='commander'?count!==target:count<target))warnings.push('Deck size: '+count+' / '+target+(format==='commander'?' exactly':' minimum'));const byName=new Map();for(const r of rows){const c=r.card;const k=c.oracle_id||c.name;const prior=byName.get(k)||{card:c,qty:0};prior.qty+=r.qty;byName.set(k,prior);if(format!=='casual'&&!['legal','restricted'].includes(c.legalities?.[format]))warnings.push(c.name+': '+(c.legalities?.[format]||'unknown')+' in '+format);if(colors.length&&format==='commander'&&(c.color_identity||[]).some(x=>!colors.includes(x.toLowerCase())))warnings.push(c.name+': outside preferred color identity');}
for(const {card:c,qty} of byName.values()){const basic=/\bBasic\b/.test(c.type_line||'');const exception=/a deck can have (any number|up to)/i.test(c.oracle_text||'');const max=c.legalities?.[format]==='restricted'||format==='commander'?1:4;if(!basic&&!exception&&qty>max)warnings.push(c.name+': exceeds '+max+' copies');if(exception)warnings.push(c.name+': check special copy restriction manually');}if(format==='commander')warnings.push('Commander designation, partner rules, exact identity and bracket require manual verification.');return [...new Set(warnings)];}
export function draw(rows,n=7,rng=Math.random){const pool=rows.flatMap(r=>Array.from({length:r.qty},()=>r.card));for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool.slice(0,n);}
export function candidateQuery({format,colors,cap,role,art}){const q=['game:paper',role];if(format!=='casual')q.push('f:'+format);if(colors.length)q.push('id<='+ (colors.includes('c')?'c':colors.join('')));if(Number.isFinite(cap)&&cap>=0)q.push('usd<='+cap);if(art)q.push(art);return q.join(' ');}
export const TEMPLATES={angels:{name:'White Angels',format:'casual',colors:['w'],text:'4 Giada, Font of Hope\n4 Bishop of Wings\n4 Inspiring Overseer\n4 Righteous Valkyrie\n4 Youthful Valkyrie\n4 Resplendent Angel\n4 Swords to Plowshares\n4 Gods Willing\n4 Angel of Vitality\n24 Plains'},faeries:{name:'Blue Faeries',format:'casual',colors:['u'],text:'4 Faerie Seer\n4 Spellstutter Sprite\n4 Faerie Mastermind\n4 Moon-Circuit Hacker\n4 Ninja of the Deep Hours\n4 Counterspell\n4 Consider\n4 Combat Research\n4 Fading Hope\n24 Island'}};

export function purchasePlan(rows,owned){
 const used=Object.create(null),plan=[];
 for(const r of rows){const k=keyOf(r.card.id,r.finish),available=Math.max(0,(owned[k]||0)-(used[k]||0)),qty=Math.max(0,r.qty-available);used[k]=(used[k]||0)+r.qty;if(qty)plan.push({card:r.card,finish:r.finish,qty,unit:price(r.card,r.finish)});}
 return plan;
}
export function manaCurve(rows){
 const buckets=Array(8).fill(0);let lands=0,unknown=0;
 for(const {card,qty} of rows){if(/\bLand\b/.test((card.type_line||'').split(' // ')[0])){lands+=qty;continue;}if(typeof card.cmc!=='number'||!Number.isFinite(card.cmc)||card.cmc<0){unknown+=qty;continue;}buckets[Math.min(7,Math.floor(card.cmc))]+=qty;}
 return {lands,buckets,unknown};
}
export function ownedAlternatives(rows,owned,catalog){
 const plan=purchasePlan(rows,owned),allocated=Object.create(null);
 for(const r of rows){const k=keyOf(r.card.id,r.finish);allocated[k]=(allocated[k]||0)+r.qty;}
 return plan.map(r=>{
  const identity=r.card.oracle_id;
  const alternatives=Object.entries(catalog).filter(([k,c])=>identity&&c.oracle_id===identity&&k!==keyOf(r.card.id,r.finish)&&Math.max(0,(owned[k]||0)-(allocated[k]||0))>0).map(([k,c])=>({card:c,finish:k.split(':').at(-1),available:Math.max(0,(owned[k]||0)-(allocated[k]||0))}));
  return {...r,alternatives};
 }).filter(r=>r.alternatives.length);
}

Object.assign(TEMPLATES,{
 red:{name:'Red Burn',format:'casual',colors:['r'],text:'4 Lightning Bolt\n4 Lava Spike\n4 Rift Bolt\n4 Skewer the Critics\n4 Chain Lightning\n4 Monastery Swiftspear\n4 Goblin Guide\n4 Fireblast\n4 Lightning Strike\n24 Mountain'},
 green:{name:'Green Stompy',format:'casual',colors:['g'],text:'4 Llanowar Elves\n4 Elvish Mystic\n4 Experiment One\n4 Pelt Collector\n4 Steel Leaf Champion\n4 Leatherback Baloth\n4 Rancor\n4 Giant Growth\n4 Ram Through\n24 Forest'},
 black:{name:'Black Attrition',format:'casual',colors:['b'],text:'4 Duress\n4 Sign in Blood\n4 Go for the Throat\n4 Cast Down\n4 Vampire Nighthawk\n4 Gifted Aetherborn\n4 Phyrexian Arena\n4 Gray Merchant of Asphodel\n4 Blood Artist\n24 Swamp'}
});
