// Ordre stable des options pour les liens et les fichiers partagés.
export const labels = {
  weapon: 'Arme',
  armor: 'Protection',
  "body": "Silhouette",
  "scale": "Taille",
  "build": "Carrure",
  "skin": "Peau",
  "hair": "Cheveux",
  "style": "Coiffure",
  "mark": "Signe",
  "glow": "Aura",
  "tint": "Étoffe",
  "eyes": "Taille des yeux",
  "space": "Écart des yeux",
  "slant": "Inclinaison",
  "bridge": "Largeur du nez",
  "nose": "Relief du nez",
  "jaw": "Mâchoire",
  "chin": "Menton",
  "iris": "Iris",
  "shoulders": "Épaules",
  "waist": "Torse",
  "hips": "Bassin",
  "head": "Tête",
  "beard": "Barbe",
  "whiskers": "Teinte de barbe"
};
export const options = {
  weapon:['Aucune','Épée','Rapière','Sabre','Maillet','Braise','Givre'],
  armor:['Aucune','Bouclier','Cuirasse','Panoplie'],
  race: ['Humain','Mutant','Monstre'],
  job: ['Libre','Gardien','Bretteur','Éclaireur','Arcaniste','Soigneur'],
  creature: ['Crabe','Taureau','Rat-garou','Revenant','Lézard','Squelette','Albatros','Gobelin'],
  profile: ['Force','Agilité'],
  sex: ['Homme','Femme'],
  body: ["Origine","Élancée","Athlétique","Massive"],
  scale: ["Petite","Moyenne","Grande"],
  build: ["Fine","Normale","Large"],
  skin: ["Origine","Porcelaine","Pêche","Miel","Cuivre","Ébène"],
  style: ["Naturel","Tresses","Queue haute","Couronne","Chapeau d’astre","Chignon haut","Carré long","Doubles macarons","Crête de feu","Tresse de cour","Crinière"],
  hair: ["Origine","Nuit","Cuivre","Blé","Givre","Prune"],
  beard: ["Origine","Moustache","Bouc","Collier","Impériale","Tressée","Fourchue"],
  whiskers: ["Assortie","Nuit","Cuivre","Blé","Givre","Prune"],
  mark: ["Aucun","Losange","Griffes","Trait"],
  iris: ["Origine","Lagon","Ambre","Émeraude","Lilas","Acier"],
  tint: ['Origine','Rubis','Azur','Sauge','Améthyste','Ambre'],
  glow: ["Origine","Turquoise","Solaire","Pourpre","Givre","Jade"]
};
export const colors = {
  skin:["d4a27e","ffe1c9","f7bb97","d0955f","a65c3e","67392f"],
  hair:["9b6646","282139","b34629","edb859","c6deef","733679"],
  tint:['e8d3a1','c13932','367ed0','399979','954aca','e3922c'],
  glow:["000000","31d9d4","ff9654","b189ff","96ccff","98efa2"],
  iris:["000000","23ceff","ffad32","2fdd85","c48cff","a8c2d6"]
};
colors.whiskers=colors.hair;
export const jobs=['b4cfc3','82c6f2','ff9773','8ad8a2','c79bff','ffdb88'];
export const morphs=["eyes","space","slant","bridge","nose","jaw","chin","shoulders","waist","hips","head"];
export const presets = [
  ['Svelte',1,2,0,2,1,3,5], ['Sportif',2,1,1,7,2,4,4],
  ['Trapu',3,0,2,6,7,6,4], ['Colosse',3,2,2,8,5,5,2]
];
export const bodyKeys = ['body','scale','build','shoulders','waist','hips','head'];
export const neutral={name:'Lys', race:0, profile:0, creature:0, tint:0,
  "job":0,"body":0,"scale":1,"build":1,"skin":0,"hair":0,"style":0,"mark":0,"glow":0,"eyes":4,"space":4,"slant":4,"bridge":4,"nose":4,"jaw":4,"chin":4,"iris":0,"shoulders":4,"waist":4,"hips":4,"head":4,"beard":0,"whiskers":0,"sex":0,"weapon":0,"armor":0
};
export const first = {...neutral, race:1, profile:1, sex:1, job:4, glow:1};
export function model(s) {
  if(s.race===2) return 'creature'+s.creature;
  return s.sex===1?'Lys':s.body===3?'Bram':'Aren';
}
export function canWearBeard(s){
  return s.race!==2 && s.sex===0;
}
export function fit(s){
  return !canWearBeard(s)&&(s.beard||s.whiskers)?{...s,beard:0,whiskers:0}:s;
}
export function species(s) {
  return s.race===2 ? options.creature[s.creature] : options.race[s.race]+(model(s)==='Lys'?'e':'');
}
export const keyList=Object.keys(neutral);
const v2Keys=keyList.filter(k=>k!=='weapon'&&k!=='armor');
const legacyKeys=v2Keys.filter(k=>k!=='sex');
function validate(source,version=3){
  const legacy=version===1;
  if(!source || typeof source!=='object' || Array.isArray(source))throw Error('Fiche absente');
  const clean={};
  for(const key of legacy?legacyKeys:version===2?v2Keys:keyList){
    const v=source[key];
    if(key==='name'){
      if(typeof v!=='string'||v.length>20|| /[\p{C}<>]/u.test(v))throw Error('Nom incorrect');
    } else if(!Number.isInteger(v)||v<0||v>=(options[key]?.length??9)){
      throw Error('Valeur incorrecte');
    }
    clean[key]=v;
  }
  if(legacy){
    // La silhouette choisie en V1 déterminait le sexe, même après un changement de profil.
    clean.sex=clean.body===0?clean.profile:Number(clean.body===1);
    if(clean.race===1 && !clean.sex && !clean.body)clean.body=3;
  }
  if(version<3)Object.assign(clean,{weapon:0,armor:0});
  return fit(clean);
}
export function pack(s) {
  const hero=validate(s);
  if(hero.weapon||hero.armor)return JSON.stringify({atelier:3,hero},null,2);
  delete hero.weapon;delete hero.armor;
  return JSON.stringify({atelier:2,hero},null,2);
}
export function unpack(text){
  const data=JSON.parse(text);
  if(![1,2,3].includes(data?.atelier))throw Error('Version incompatible');
  return validate(data.hero,data.atelier);
}
export function link(s) {
  const {hero,atelier}=JSON.parse(pack(s));
  const bytes=new TextEncoder().encode(JSON.stringify(Object.values(hero)));
  const code=btoa(String.fromCharCode(...bytes)).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
  return location.origin+location.pathname+'#v'+atelier+'.'+code;
}
export function fromHash(hash){
  if(hash.length>1024||!/^#v[123]\.[a-zA-Z0-9_-]+$/.test(hash))throw Error('Lien incorrect');
  const bytes=Uint8Array.from(atob(hash.slice(4).replaceAll('_','/').replaceAll('-','+')),c=>c.charCodeAt(0));
  const vals=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  const version=Number(hash[2]);
  const keys=version===1?legacyKeys:version===2?v2Keys:keyList;
  if(!Array.isArray(vals)||vals.length!==keys.length)throw Error('Fiche incomplète');
  return validate(Object.fromEntries(keys.map((k,i)=>[k,vals[i]])),version);
}
