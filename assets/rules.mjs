// Source: Wizards, Commander Brackets Beta Update, 2026-12-14.
export const BRACKET_DATE='2026-12-14';
export const BRACKET_SOURCE='https://magic.wizards.com/en/news/announcements/commander-brackets-beta-update-december-14-2026';
export const BRACKETS=[
 {id:1,name:'Exhibition',changers:0,fast:0,turns:9,description:'Theme-first play; discuss unusual cards or house rules.'},
 {id:2,name:'Battlecruiser',changers:0,fast:0,turns:8,description:'Incremental gameplay and time to develop a board.'},
 {id:3,name:'Clash',changers:3,fast:0,turns:7,description:'More interaction and consistency, without intentional two-card combos.'},
 {id:4,name:'High-Power',changers:6,fast:3,turns:5,description:'Tuned, explosive decks; combos permitted, no mass land denial.'},
 {id:5,name:'Unlimited',changers:null,fast:null,turns:null,description:'Maximum power, including cEDH; normal Commander legality still applies.'}
];
export const GAME_CHANGERS={
 'Disruption':["Aura Shards","Braids, Cabal Minion","Cyclonic Rift","Drannith Magistrate","Farewell","Fierce Guardianship","Force of Will","Glacial Chasm","Grand Arbiter Augustin IV","Humility","Narset, Parter of Veils","Notion Thief","Opposition Agent","Orcish Bowmasters","Teferi's Protection","Tergrid, God of Fright","The Tabernacle at Pendrell Vale"],
 'Tutors':["Crop Rotation","Demonic Consultation","Demonic Tutor","Enlightened Tutor","Entomb","Gamble","Gifts Ungiven","Imperial Seal","Intuition","Mystical Tutor","Natural Order","Survival of the Fittest","Tainted Pact","Vampiric Tutor","Worldly Tutor"],
 'Resource advantage':["Bolas's Citadel","Field of the Dead","Griselbrand","Jeska's Will","Mana Drain","Necropotence","Rhystic Study","Seedborn Muse","Smothering Tithe","Sylvan Primordial","The One Ring"],
 'Permanent fast mana':["Ancient Tomb","Chrome Mox","Gaea's Cradle","Gemstone Caverns","Grim Monolith","Lion's Eye Diamond","Mana Vault","Mishra's Workshop","Mox Amber","Mox Diamond","Mox Opal","Serra's Sanctum"],
 'Combo pieces':["Ad Nauseam","Displacer Kitten","Thassa's Oracle","Underworld Breach"]
};
const names=new Map(Object.entries(GAME_CHANGERS).flatMap(([category,list])=>list.map(name=>[name.toLowerCase(),category])));
export function bracketReport(rows,target){
 const bracket=BRACKETS.find(b=>b.id===Number(target));if(!bracket)return null;
 const found=new Map();for(const r of rows){const name=(r.card.name||'').split(' // ')[0];const category=names.get(name.toLowerCase());if(category)found.set(name.toLowerCase(),{name,category});}
 const matches=[...found.values()],fast=matches.filter(x=>x.category==='Permanent fast mana').length,warnings=[];
 if(bracket.changers!==null&&matches.length>bracket.changers)warnings.push('Game Changer count exceeds target guidance.');
 if(bracket.fast!==null&&fast>bracket.fast)warnings.push('Permanent fast mana exceeds target guidance.');
 return {bracket,matches,fast,warnings};
}
export const FORMAT_GUIDES=[
 ['Standard','standard','Constructed','60+','20','Rotating card pool. Build around current legal sets; check rotation and bans.'],
 ['Commander','commander','Multiplayer','100','40','A commander plus the rest of the deck; singleton with exceptions and commander color identity. Discuss your bracket before playing.'],
 ['Modern','modern','Constructed','60+','20','Nonrotating format with its own legal sets and banned list.'],
 ['Pioneer','pioneer','Constructed','60+','20','Nonrotating format beginning with Return to Ravnica-era eligibility; consult the current list.'],
 ['Pauper','pauper','Constructed','60+','20','Cards with eligible common printings, subject to bans.'],
 ['Legacy','legacy','Constructed','60+','20','Broad historical card pool with bans.'],
 ['Vintage','vintage','Constructed','60+','20','Broad historical pool; restricted cards are limited to a single copy across deck and sideboard.'],
 ['Booster Draft','booster-draft','Limited','40+','20','Draft cards from packs, then build from your pool with basic lands.'],
 ['Sealed Deck','sealed-deck','Limited','40+','20','Build from your opened pool and basic lands.'],
 ['Pick-Two Draft','pick-two-draft','Limited','40+','20','Draft two cards per selection; check current event-specific pack and player rules.'],
 ['Brawl','brawl','Digital','Varies','Varies','Commander-inspired deck construction; rules depend on the selected Arena queue.'],
 ['Historic','historic','Digital','60+','20','Arena card pool including digital-specific and rebalanced cards.'],
 ['Alchemy','alchemy','Digital','60+','20','Rotating Arena format including digital mechanics.'],
 ['Timeless','timeless','Digital','60+','20','Broad Arena pool, including restricted cards.'],
 ['Oathbreaker','oathbreaker','Multiplayer','60','20','Build around an Oathbreaker and signature spell; consult the format rules.'],
 ['Two-Headed Giant','two-headed-giant','Team','Event-specific','30/team','Two players share a team life total and turns. Deck construction depends on event format.'],
 ['Commander Limited','commander-limited','Limited','Event-specific','Varies','Commander draft and other Limited variants use special construction rules.']
];
