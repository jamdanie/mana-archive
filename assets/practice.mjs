// Manual practice state. This is deliberately not a rules engine.
export function shuffle(cards,rng=Math.random){const pool=[...cards];for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}return pool;}
export function createPractice(rows,rng=Math.random){
 const cards=rows.flatMap(r=>Array.from({length:r.qty},(_,i)=>({card:r.card,id:r.card.id+':'+r.finish+':'+i,finish:r.finish}))).map((r,i)=>({...r,id:String(i)}));
 if(cards.length<7||cards.length>500)throw Error('Practice requires 7–500 cards.');
 const library=shuffle(cards,rng),hand=library.splice(0,7);
 return {library,hand,battlefield:[],graveyard:[],exile:[],turn:1,life:20,mulligans:0,phase:'opening',landsPlayed:0};
}
export function mulligan(s,rng=Math.random){
 if(s.phase!=='opening'||s.mulligans>=7)throw Error('Mulligans are only available before keeping.');
 const library=shuffle([...s.library,...s.hand],rng),hand=library.splice(0,7);
 return {...s,library,hand,mulligans:s.mulligans+1};
}
export function keep(s,bottomIds=[]){
 if(s.phase!=='opening'||new Set(bottomIds).size!==s.mulligans||bottomIds.length!==s.mulligans||bottomIds.some(id=>!s.hand.some(c=>c.id===id)))throw Error('Choose exactly one card per mulligan to bottom.');
 const bottom=bottomIds.map(id=>s.hand.find(c=>c.id===id));
 return {...s,hand:s.hand.filter(c=>!bottomIds.includes(c.id)),library:[...s.library,...bottom],phase:'playing'};
}
export function drawOne(s){
 if(s.phase!=='playing'||!s.library.length)return s;
 return {...s,library:s.library.slice(1),hand:[...s.hand,s.library[0]]};
}
const zones=['hand','battlefield','graveyard','exile'];
export function moveCard(s,id,from,to){
 if(s.phase!=='playing'||!zones.includes(from)||!zones.includes(to)||from===to)return s;
 const card=s[from].find(c=>c.id===id);if(!card)return s;
 return {...s,[from]:s[from].filter(c=>c.id!==id),[to]:[...s[to],{...card,tapped:false}]};
}
export function toggleTap(s,id){return {...s,battlefield:s.battlefield.map(c=>c.id===id?{...c,tapped:!c.tapped}:c)};}
export function nextTurn(s){if(s.phase!=='playing')return s;return {...s,turn:s.turn+1,landsPlayed:0,battlefield:s.battlefield.map(c=>({...c,tapped:false}))};}
export function changeLife(s,delta){if(!Number.isInteger(delta))return s;return {...s,life:Math.max(-999,Math.min(999,s.life+delta))};}
