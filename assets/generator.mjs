import {price,keyOf,summarize,checks} from './core.mjs';

const slot=(role,qty,...names)=>({role,qty,names});
export const RECIPES={
 angels:{name:'White Angels',color:'w',strategy:'Lifegain and angel synergy',slots:[
 slot('Angel engine',4,'Giada, Font of Hope','Starnheim Aspirant'),slot('Lifegain engine',4,'Bishop of Wings','Soul Warden'),slot('Card draw',4,'Inspiring Overseer','Spirited Companion'),slot('Payoff',4,'Righteous Valkyrie','Voice of the Blessed'),slot('Early creature',4,'Youthful Valkyrie','Segovian Angel'),slot('Finisher',4,'Resplendent Angel','Serra Angel'),slot('Removal',4,'Swords to Plowshares','Pacifism'),slot('Protection',4,'Gods Willing',"Loran's Escape"),slot('Lifegain threat',4,'Angel of Vitality','Ajani\'s Pridemate'),slot('Land',24,'Plains')]},
 faeries:{name:'Blue Faeries',color:'u',strategy:'Evasive threats and tempo',slots:[
 slot('Early flier',4,'Faerie Seer','Cloud Sprite'),slot('Counter creature',4,'Spellstutter Sprite','Faerie Duelist'),slot('Card advantage',4,'Faerie Mastermind','Of One Mind'),slot('Ninjutsu draw',4,'Moon-Circuit Hacker','Mistblade Shinobi'),slot('Repeatable draw',4,'Ninja of the Deep Hours','Mist-Syndicate Naga'),slot('Counterspell',4,'Counterspell','Mana Leak'),slot('Selection',4,'Consider','Opt'),slot('Draw aura',4,'Combat Research','Curiosity'),slot('Bounce',4,'Fading Hope','Unsummon'),slot('Land',24,'Island')]},
 black:{name:'Black Attrition',color:'b',strategy:'Removal and life drain',slots:[
 slot('Disruption',4,'Duress','Despise'),slot('Card draw',4,'Sign in Blood','Read the Bones'),slot('Removal',4,'Go for the Throat','Murder'),slot('Early removal',4,'Cast Down','Disfigure'),slot('Lifelink threat',4,'Vampire Nighthawk','Child of Night'),slot('Defensive threat',4,'Gifted Aetherborn','Typhoid Rats'),slot('Card advantage',4,'Phyrexian Arena','Underworld Connections'),slot('Drain finisher',4,'Gray Merchant of Asphodel','Corrupt'),slot('Drain engine',4,'Blood Artist','Zulaport Cutthroat'),slot('Land',24,'Swamp')]},
 red:{name:'Red Burn',color:'r',strategy:'Direct damage and aggression',slots:[
 slot('Burn',4,'Lightning Bolt','Shock'),slot('Face damage',4,'Lava Spike','Lava Dart'),slot('Delayed burn',4,'Rift Bolt','Incinerate'),slot('Conditional burn',4,'Skewer the Critics','Searing Spear'),slot('Efficient burn',4,'Chain Lightning','Play with Fire'),slot('Prowess',4,'Monastery Swiftspear','Ghitu Lavarunner'),slot('Haste threat',4,'Goblin Guide','Goblin Bushwhacker'),slot('Finisher',4,'Fireblast','Flame Rift'),slot('Flexible burn',4,'Lightning Strike','Volcanic Hammer'),slot('Land',24,'Mountain')]},
 green:{name:'Green Stompy',color:'g',strategy:'Ramp and efficient creatures',slots:[
 slot('Ramp',4,'Llanowar Elves','Boreal Druid'),slot('Second ramp',4,'Elvish Mystic','Fyndhorn Elves'),slot('Growing threat',4,'Experiment One','Scythe Leopard'),slot('Early threat',4,'Pelt Collector','Kessig Prowler'),slot('Large threat',4,'Steel Leaf Champion','Rumbling Baloth'),slot('Second threat',4,'Leatherback Baloth','Barkhide Troll'),slot('Trample',4,'Rancor','Primal Rage'),slot('Pump',4,'Giant Growth','Titanic Growth'),slot('Removal',4,'Ram Through','Prey Upon'),slot('Land',24,'Forest')]}
};
export const recipeNames=recipe=>[...new Set(recipe.slots.flatMap(s=>s.names))];
const matchesArt=(card,art)=>!art||(art==='set:sld'&&card.set==='sld')||(art==='is:borderless'&&card.border_color==='borderless')||(art==='is:fullart'&&card.full_art===true);
const identity=c=>c.oracle_id||c.name.toLowerCase();
function optionFor(name,qty,pool,owned,settings){
 const {basis,cap,art,color}=settings;
 const options=new Map();
 for(const card of pool){
  if(card.name.toLowerCase()!==name.toLowerCase()||!card.games?.includes('paper')||!card.color_identity?.every(c=>c.toLowerCase()===color))continue;
  for(const finish of card.finishes||[]){
   if(!['nonfoil','foil','etched'].includes(finish))continue;
   const p=price(card,finish),k=keyOf(card.id,finish),available=Math.min(qty,owned[k]||0);
   const canBuy=p!==null&&p<=cap;
   if(basis==='total'&&!canBuy)continue;
   const entry={card,finish,p,available,canBuy,art:matchesArt(card,art)};
   options.set(k,entry);
  }
 }
 const copies=[];
 for(const opt of options.values()){
  if(opt.available>0)copies.push({...opt,qty:opt.available,cost:basis==='missing'?0:opt.p,owned:true});
  if(opt.canBuy)copies.push({...opt,qty,cost:opt.p,owned:false});
 }
 copies.sort((a,b)=>a.cost-b.cost||Number(b.owned)-Number(a.owned)||Number(b.art)-Number(a.art)||String(a.card.id).localeCompare(String(b.card.id)));
 let left=qty;const result=new Map();let cost=0,artCount=0;
 for(const c of copies){const n=Math.min(left,c.qty);if(!n)continue;const k=keyOf(c.card.id,c.finish),r=result.get(k)||{card:c.card,finish:c.finish,qty:0};r.qty+=n;result.set(k,r);left-=n;cost+=n*c.cost;artCount+=c.art?n:0;if(!left)break;}
 if(left)return null;
 return {name,rows:[...result.values()],cost,artCount,identity:identity([...result.values()][0].card)};
}
export function generateDeck(recipe,pool,owned,{budget,cap,basis='missing',art=''}){
 if(!recipe||!Number.isSafeInteger(budget)||budget<0||!Number.isSafeInteger(cap)||cap<0||!['missing','total'].includes(basis))throw Error('Enter a valid budget and card cap.');
 const choices=recipe.slots.map(s=>s.names.map((name,index)=>{const option=optionFor(name,s.qty,pool,owned,{basis,cap,art,color:recipe.color});return option&&{...option,index};}).filter(Boolean).sort((a,b)=>a.cost-b.cost||a.index-b.index||b.artCount-a.artCount));
 const unavailable=recipe.slots.filter((_,i)=>!choices[i].length).map(s=>s.role);
 if(unavailable.length)return {ok:false,reason:'No priced or owned eligible candidates for: '+unavailable.join(', ')+'. Try a higher card cap or another recipe.'};
 const selected=choices.map(c=>c[0]);
 let cost=selected.reduce((n,c)=>n+c.cost,0);
 if(cost>budget)return {ok:false,reason:'Lowest-cost candidates exceed this budget.',minimum:cost};
 // Upgrade toward the preferred recipe card only when remaining budget permits.
 for(let i=0;i<choices.length;i++){const preferred=[...choices[i]].sort((a,b)=>a.index-b.index||b.artCount-a.artCount||a.cost-b.cost)[0],delta=preferred.cost-selected[i].cost;if(cost+delta<=budget){selected[i]=preferred;cost+=delta;}}
 if(new Set(selected.map(x=>x.identity)).size!==selected.length)return {ok:false,reason:'Candidate identities overlap across recipe slots; review manually.'};
 const rows=selected.flatMap(x=>x.rows),stats=summarize(rows,owned),actual=basis==='missing'?stats.missing:stats.total,unknown=basis==='missing'?stats.unknownMissing:stats.unknown;
 if(unknown||actual>budget||checks(rows,'casual').length)return {ok:false,reason:'Final cost or basic deck checks did not pass. No deck applied.'};
 return {ok:true,rows,stats,cost:actual,artCount:selected.reduce((s,x)=>s+x.artCount,0),explanations:selected.map((x,i)=>({role:recipe.slots[i].role,name:x.name,preferred:recipe.slots[i].names[0],cost:x.cost,alternative:x.index>0}))};
}
