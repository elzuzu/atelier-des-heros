import {mensStyles,armorSlots,selections,zones,slotValue,changeSlot,CUSTOM,labels,options,colors,jobs,presets,bodyKeys,morphs,model,canWearBeard,fit,neutral,first,species,pack,unpack,fromHash,link} from './identite.js?v=5';
import {glyph} from './icones.js';
import {createScene} from './portrait.js?v=5';

const $=query=>document.querySelector(query);
const storage='atelier.heros.1';
const mobile=matchMedia('(max-width: 960px)');
const undo=[],redo=[];
let current={...first}, tab='style', portrait=false, stage, ready=false, draft, shared=false;
let timer, toastTimer;
const actions=k=>$('[data-action="'+k+'"]');
for(const el of document.querySelectorAll('[data-glyph]'))el.insertAdjacentHTML('afterbegin',glyph(el.dataset.glyph));
function message(text){
  clearTimeout(toastTimer);
  $('#toast').textContent=text;
  $('#toast').hidden=false;
  toastTimer=setTimeout(()=>$('#toast').hidden=true,3400);
}
function start(){
  if(location.hash){
    try {current=fromHash(location.hash);shared=true;return}
    catch{message('Lien de personnage invalide.');history.replaceState(null,'',location.pathname)}
  }
  try{
    const saved=localStorage.getItem(storage);
    if(saved)current=unpack(saved);
  }catch{message('Le stockage local est indisponible. Exporte ta fiche pour la conserver.')}
}
function save(){
  if(location.hash)history.replaceState(null,'',location.pathname);
  shared=false;
  try {
    localStorage.setItem(storage,pack(current));
    $('#saveState').innerHTML=glyph('save')+'Enregistré sur cet appareil';
  }catch{
    $('#saveState').textContent='Exporte ta fiche pour la garder';
  }
}
function loadNotice(status){
  const node=$('#loading');
  clearTimeout(timer);
  ready=status==='ready';
  if(ready){node.hidden=true;return}
  if(status==='loading'){
    timer=setTimeout(()=>{node.textContent='Chargement du modèle…';node.hidden=false},130);
    return;
  }
  node.hidden=false;
  node.innerHTML=status==='lost'?'WebGL 2 indisponible. Vérifie l’accélération graphique de ton navigateur.':'Modèle indisponible. <button data-action="retry">Réessayer</button>';
}
function framing(value){
  portrait=value;
  document.body.classList.toggle('portrait',portrait);
  actions('full').setAttribute('aria-pressed',!portrait);
  actions('close').setAttribute('aria-pressed',portrait);
  stage?.close(value);
}
function title(){
  $('#heroName').textContent=current.name.trim()||'Sans nom';
  $('#heroType').textContent=species(current)+'  ·  '+options.job[current.job];
}
function remember(state){
  undo.push(state);
  if(undo.length>80)undo.shift();
  redo.length=0;
}
function controlsHistory(){
  actions('undo').disabled=!undo.length;
  actions('redo').disabled=!redo.length;
}
function commit(changes,add=true){
  const next=fit({...current,...changes});
  if(add&&JSON.stringify(next)===JSON.stringify(current))return;
  if(add)remember(current);
  current=next;
  if(current.race===2&&tab!=='person')tab='body';
  save();render();
}
function rollBack(source,target){
  if(!source.length)return;
  target.push(current);
  commit(source.pop(),false);
}
const chosen=(a,b)=>'aria-pressed="'+(a===b)+'"';
function tile(key,i,content,text=options[key][i]){
  return '<button data-choice="'+key+'" data-index="'+i+'" title="'+text+'" aria-label="'+text+'" '+chosen(current[key],i)+'>'+content+'</button>';
}
function cat(text){return '<div class="cap">'+text+'</div>'}
const choices=k=>k==='style'&&!current.sex?mensStyles:options[k];
function heading(k){
  return '<div class="label"><span>'+labels[k]+'</span><b>'+choices(k)[current[k]]+'</b></div>';
}
function iconImage(id){return '<img draggable="false" alt="" src="./assets/icones/'+id+'.png?v=5">'}
function row(key){
  return '<div class="choices">'+options[key].map((v,i)=>tile(key,i,v)).join('')+'</div>';
}
function identity(){
  const ending=current.sex?'e':'';
  const ids=['humain'+ending,'mutant'+ending,'creature'+current.creature];
  let html=cat('Race')+'<div class="races">'+options.race.map((v,i)=>tile('race',i,iconImage(ids[i])+'<span>'+v+(i<2?ending:'')+'</span>',v+(i<2?ending:''))).join('')+'</div>';
  if(current.race===2){
    html+=cat('Forme · '+options.creature[current.creature])+'<div class="creatures">'+options.creature.map((_,i)=>tile('creature',i,iconImage('creature'+i))).join('')+'</div>';
  }else html+='<div class="identity-picks">'+cat('Sexe')+row('sex')+cat('Profil')+row('profile')+'</div>';
  $('#ancestry').innerHTML=html;
  const sigils=['free','shield','sword','bow','star','heal'];
  $('#vocations').innerHTML=cat('Classe')+'<div class="classes">'+options.job.map((v,i)=>tile('job',i,'<i style="color:#'+jobs[i]+'">'+glyph(sigils[i])+'</i>'+v)).join('')+'</div>';
}
function color(k){
  return '<div class="group">'+heading(k)+'<div class="swatches">'+colors[k].map((hex,i)=>tile(k,i,'<i style="--ink:#'+hex+'"></i>')).join('')+'</div></div>';
}
function tiles(k){
  return '<div class="group">'+heading(k)+'<div class="tiles '+k+'">'+choices(k).map((v,i)=>tile(k,i,iconImage((current.race===1?'Mutant_':'')+model(current)+'_'+k+i),v)).join('')+'</div></div>';
}
function option(k){
  return '<div class="group">'+cat(labels[k])+row(k)+'</div>';
}
function protection(){
  const parts=selections(current), whole=parts[1]===102;
  const quick=options.armor.slice(0,4).map((v,i)=>tile('armor',i,v)).join('');
  const sets=options.armor.map((v,i)=>'<option value="'+i+'" '+(i===current.armor?'selected ':'')+(i===CUSTOM?'disabled':'')+'>'+v+'</option>').join('');
  const slots=zones.map(([title,,list],i)=>{
    const locked=whole&&![1,4].includes(i);
    const items=list.map((v,j)=>{
      const value=slotValue(i,j);
      return '<option value="'+value+'" '+(parts[i]===value?'selected':'')+'>'+v+'</option>';
    }).join('');
    return '<label>'+title+'<select data-slot="'+i+'" '+(locked?'disabled':'')+'>'+(locked?'<option>Puissance</option>':items)+'</select></label>';
  }).join('');
  return '<div class="group"><div class="choices">'+quick+'</div></div><div class="smith"><label class="kit">Panoplie<select id="equipmentSet">'+sets+'</select></label>'+slots+'</div>'+
    (whole?'<div class="piece-note">Pour changer une pièce, retire Puissance dans Buste.</div>':'');
}
function delta(i){return i>4?'+'+(i-4):''+(i-4)}
function sliders(keys){
  return '<div class="sliders">'+keys.map(k=>'<label><span>'+labels[k]+'</span><input data-slider="'+k+'" aria-label="'+labels[k]+'" type="range" min="0" max="8" step="1" value="'+current[k]+'" style="--at:'+current[k]*12.5+'%"><output>'+delta(current[k])+'</output></label>').join('')+'</div>';
}
function preset(k){
  const p=presets[k];return Object.fromEntries(bodyKeys.map((key,i)=>[key,p[i+1]]));
}
function body(){
  const buttons=presets.map((a,i)=>{
    const active=bodyKeys.every((k,j)=>current[k]===a[j+1]);
    return '<button data-preset="'+i+'" aria-pressed="'+active+'">'+a[0]+'</button>';
  }).join('');
  return '<div class="group">'+cat('Gabarit')+'<div class="choices presets">'+buttons+'</div></div>'+option('body')+option('scale')+option('build')+sliders(morphs.slice(7));
}
function render(){
  const parent=mobile.matches?$('.bottom'):$('.appearance>.heading');
  if(actions('reset').parentElement!==parent)parent.append(actions('reset'));
  const el=document.activeElement, d=el?.dataset||{};
  let focus=d.choice?'[data-choice="'+d.choice+'"][data-index="'+d.index+'"]':d.preset?'[data-preset="'+d.preset+'"]':d.tab?'[data-tab="'+d.tab+'"]':'';
  $('#name').value=current.name;
  title();controlsHistory();identity();
  const monster=current.race===2;
  const tabs=monster?[['body','Apparence','full']]:[['body','Corps','full'],['face','Visage','face'],['style','Styles','style'],['colors','Tenue','palette']];
  if(mobile.matches)tabs.unshift(['person','Identité','person']);
  if(!tabs.some(a=>a[0]===tab))tab=monster?'body':'style';
  document.body.classList.toggle('id-open',tab==='person');
  $('#tabs').innerHTML=tabs.map(([k,label,icon])=>'<button data-tab="'+k+'" '+chosen(tab,k)+'>'+glyph(icon)+label+'</button>').join('');
  const controls=$('#controls');
  controls.classList.toggle('hair-only',tab==='style'&&!canWearBeard(current));
  if(tab==='person')controls.innerHTML='';
  else if(monster)controls.innerHTML=option('scale')+option('build')+color('tint')+color('glow');
  else if(tab==='face')controls.innerHTML=sliders(morphs.slice(0,7))+color('iris')+option('mark');
  else if(tab==='body')controls.innerHTML=body();
  else if(tab==='style')controls.innerHTML=tiles('style')+color('hair')+(canWearBeard(current)?'<hr>'+tiles('beard')+color('whiskers'):'');
  else controls.innerHTML='<div class="gear">'+option('weapon')+protection()+'</div><hr>'+color('skin')+color('tint')+color('glow');
  if(focus)$(focus)?.focus({preventScroll:true});
  stage?.show(current);
}
function changeTab(k){
  tab=k;
  if(tab==='face'||tab==='style')framing(true);
  if(tab==='body'||tab==='person')framing(false);
  if(mobile.matches)window.scrollTo(0,0);
  render();
  $('.appearance').scrollTop=0;
}
function alter(k,i){
  const change={[k]:i};
  if(['race','weapon','armor'].includes(k))framing(false);
  if(k==='armor')change.pieces=undefined;
  if(k==='style'&&armorSlots(current).helmet){
    if(current.armor===3)Object.assign(change,{armor:2,pieces:undefined});
    else Object.assign(change,changeSlot(current,0,0));
  }
  if(k==='style'||k==='beard')framing(true);
  commit(change);
}
function random(){
  const pick=n=>Math.floor(Math.random()*n);
  const changes={};
  for(const k of current.race===2?['scale','build','tint','glow']:['scale','build','tint','glow','style','hair','skin','mark','iris','body']){
    changes[k]=pick(options[k].length);
  }
  if(current.race!==2){
    for(const k of morphs)changes[k]=1+pick(7);
    if(canWearBeard(current)){
      changes.beard=pick(3)===0?pick(options.beard.length):0;
      changes.whiskers=pick(options.whiskers.length);
    }
  }
  commit(changes);
}
function open(title,html){
  $('#modal-title').textContent=title;
  $('#contents').innerHTML=html;
  $('#modal').showModal();
}
function download(blob,ext){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=(current.name.replace(/[^\p{L}\p{N}_-]/gu,'')||'Heros')+'.'+ext;
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function share(){
  open('Partager le héros','<p>Ce lien contient le nom et les réglages du personnage. Les personnes qui l’ouvrent peuvent modifier leur propre copie.</p><input aria-label="Lien du personnage" type="text" id="copyUrl" readonly><button data-action="copy" class="tool gold">'+glyph('copy')+'Copier le lien</button>');
  $('#copyUrl').value=link(current);
}
async function copy(){
  try{
    await navigator.clipboard.writeText($('#copyUrl').value);
    $('#modal').close();message('Lien copié');
  }catch{
    $('#copyUrl').focus();$('#copyUrl').select();
    actions('copy').textContent='Copie le lien sélectionné';
  }
}
function exportsMenu(){
  open('Exporter','<p>Garde une image de la vue actuelle ou une fiche à ouvrir dans cet atelier.</p><button class="tool gold" data-action="png" '+(ready?'':'disabled')+'>'+glyph('image')+'Portrait PNG</button><button class="tool outline" data-action="json">'+glyph('file')+'Fiche du héros · JSON</button>');
}
function help(){
  open('L’atelier en bref','<p>Fais glisser le personnage pour le tourner. La molette ou la touche V change le cadrage. Les rubriques Corps, Visage, Styles et Tenue disposent aussi des raccourcis 3 à 6.</p><p>Les modifications sont enregistrées dans ce navigateur. Exporte une fiche JSON pour reprendre un personnage sur un autre appareil. Un lien partagé ouvre une copie indépendante.</p><p>Le sexe et le profil sont indépendants. Les quatre gabarits conservent ce choix. Dans Styles, chaque coupe remplace la précédente. Naturel remet les cheveux d’origine. Les hommes peuvent aussi changer de barbe.</p><p>Dans Tenue, la cuirasse et les gantelets remplacent le costume de voyage. Choisis une panoplie ou règle chaque pièce. Retirer le casque rétablit la coiffure. Changer de coupe écarte le casque ou la combinaison intégrale. Les armes et les protections sont des aperçus visuels. Les monstres ont leurs propres réglages de forme et de couleur.</p>');
}
$('#file').addEventListener('change',async e=>{
  const file=e.target.files?.[0];e.target.value='';
  if(!file)return;
  try {
    if(file.size>16384)throw Error();
    const data=unpack(await file.text());
    framing(false);commit(data);message('Fiche importée');
  }catch{message('Fiche invalide. Choisis un fichier JSON exporté par cet atelier.')}
});
const names=['Aren','Lys','Nox','Ezra','Elya','Milo','Iris','Yuna','Kira','Sile','Jarl','Noé','Garr','Aile','Sora','Piko','Mira','Alba','Orin','Nova'];
const commands={
  undo:()=>rollBack(undo,redo),redo:()=>rollBack(redo,undo), random,
  rename:()=>{const pool=names.filter(n=>n!==current.name);commit({name:pool[Math.floor(Math.random()*pool.length)]})},
  reset:()=>{const {name,race,sex,job,profile,creature}=current;commit({...neutral,name,race,sex,job,profile,creature})},
  left:()=>stage?.turn(-1),right:()=>stage?.turn(1),full:()=>framing(false),close:()=>framing(true),
  help,share,copy,cancel:()=>$('#modal').close(),export:exportsMenu,import:()=>$('#file').click(),
  retry:()=>stage?.show(current),
  json:()=>{download(new Blob([pack(current)],{type:'application/json'}),'json');$('#modal').close()},
  png:async()=>{try{download(await stage.capture(),'png');$('#modal').close()}catch{message('Export impossible. Réessaie après le chargement du modèle.')}}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const {action,tab,choice,index,preset:p}=b.dataset;
  if(action)commands[action]();
  if(tab)changeTab(tab);
  if(choice)alter(choice,Number(index));
  if(p!==undefined)commit(preset(Number(p)));
});
document.addEventListener('change',e=>{
  const field=e.target;
  if(field.id==='equipmentSet')alter('armor',Number(field.value));
  else if(field.dataset.slot!==undefined){
    framing(false);
    commit(changeSlot(current,Number(field.dataset.slot),Number(field.value)));
  }else return;
  $(field.id?'#equipmentSet':'[data-slot="'+field.dataset.slot+'"]')?.focus({preventScroll:true});
});
document.addEventListener('input',e=>{
  const input=e.target,k=input.dataset.slider;
  if(!k&&input.id!=='name')return;
  if(draft!==input){remember(current);controlsHistory();draft=input}
  if(k){
    const value=input.valueAsNumber;
    current={...current,[k]:value};
    input.style.setProperty('--at',value*12.5+'%');
    input.nextElementSibling.textContent=delta(value);
    for(const node of document.querySelectorAll('[data-preset]'))node.setAttribute('aria-pressed',bodyKeys.every((key,j)=>current[key]===presets[+node.dataset.preset][j+1]));
    stage?.show(current);
  }else{
    input.value=input.value.replace(/[\p{C}<>]/gu,'');
    current={...current,name:input.value};title();
  }
  save();
});
document.addEventListener('change',()=>draft=null);
document.addEventListener('focusout',()=>draft=null);
document.addEventListener('keydown',e=>{
  if($('#modal').open||e.target.matches('input[type=text]'))return;
  const k=e.key.toLowerCase();
  if(e.ctrlKey||e.metaKey){
    if(k==='z'||k==='y'){e.preventDefault();commands[k==='y'||e.shiftKey?'redo':'undo']()}
    return;
  }
  if(e.altKey||e.target.matches('input, select'))return;
  if(k==='v')framing(!portrait);
  if(k==='arrowleft'||k==='arrowright'){e.preventDefault();stage?.turn(k==='arrowleft'?-1:1)}
  const t=['body','face','style','colors'][Number(k)-3];
  if(t&&current.race!==2)changeTab(t);
});
$('#model').addEventListener('wheel',e=>{
  if(e.ctrlKey||e.deltaY===0)return;
  e.preventDefault();framing(e.deltaY<0);
},{passive:false});
$('#model').addEventListener('dblclick',()=>stage?.turn(0));
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal'))$('#modal').close()});
mobile.addEventListener('change',render);
window.addEventListener('hashchange',()=>{
  if(!location.hash)return;
  try{const next=fromHash(location.hash);remember(current);current=next;shared=true;$('#saveState').textContent='Copie du lien partagé';render()}
  catch{message('Lien de personnage invalide.')}
});
start();
if(shared)$('#saveState').textContent='Copie du lien partagé';else save();
try{stage=createScene($('#model'),$('#sky'),loadNotice)}
catch(e){console.error(e);loadNotice('lost')}
render();
