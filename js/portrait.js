import {paint} from './ciel.js';
import * as T from '../lib/three.js';
import {model, colors, fit, armorSlots, pattern, textures} from './identite.js?v=6';
import {vertex, humanoid, prop, plate} from './matieres.js?v=6';

const scaleSteps=[.91,1,1.095], widths=[.865,1,1.155];
const haircuts=['','Nattes','Panache','Diademe','Astre','Chignon','Carre','Macarons','Crete','Tresse','Criniere'];
const maleHair=['','Viking','Samourai','Prince','Astrologue','Noeud','Degrade','Ondule','Iroquois','Corsaire','Fauve'];
const beards=['','Guidon','Bouc','Collier','Imperiale','Torsade','Fourche'];
const heads={
  Mutant:[1.805,-.023,.98,1.685,.082,'b7c4ec',4],
  Mutante:[1.647,.043,1.04,0,0,'d9bff7',5],
  Aren:[1.715,-.012,.98,1.605,.087,'683e2c',1],Lys:[1.535,.021,.94,1.423,.138,'daa866',2],Bram:[1.785,-.004,1.03,1.633,.142,'a19a98',3]};
const pending=new Map();
const col=x=>new T.Color('#'+x);
const smooth=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
const convert=(a,k)=>Float32Array.from(a,v=>v/k);
const vec=(g,key,array,size=3)=>g.setAttribute(key,new T.BufferAttribute(array,size));
const types={b:Int8Array,B:Uint8Array,h:Int16Array,H:Uint16Array};
const signed=x=>(x-4)*.25;

function load(name){
  if(pending.has(name))return pending.get(name);
  const result=(async()=>{
    const path=new URL('../assets/'+name,import.meta.url);
    path.search='?v=6';
    if(name.endsWith('.jpg')){
      const tex=await new T.TextureLoader().loadAsync(path.href);
      tex.colorSpace=T.SRGBColorSpace;
      tex.flipY=false;
      tex.anisotropy=4;
      return tex;
    }
    const r=await fetch(path);
    if(!r.ok)throw Error('Ressource indisponible');
    const bytes=await r.arrayBuffer();
    const start=4+new DataView(bytes).getUint32(0,true);
    const obj=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,start-4)));
    for(const [k,desc] of Object.entries(obj)){
      if(k==='channels'||k==='neck'||k==='sockets'||k==='parts')continue;
      const [offset,type,count]=desc;
      obj[k]=new types[type](bytes,start+offset,count);
    }
    return obj;
  })();
  pending.set(name,result);
  result.catch(()=>pending.delete(name));
  return result;
}

function material(fragmentShader,kv){
  const uniforms={};
  for(const [key,value] of Object.entries(kv))uniforms[key]={value};
  return new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vertex,fragmentShader,uniforms});
}
function piece(src,part,category,strand='ffffff',cloth='ffffff',amount=0){
  const geo=new T.BufferGeometry();
  vec(geo,'position',convert(src[part+'p'],10000));
  vec(geo,'normal',convert(src[part+'n'],127));
  vec(geo,'ink',convert(src[part+'color'],255));
  geo.setIndex(new T.BufferAttribute(src[part+'tri'],1));
  return new T.Mesh(geo,material(prop,{category,meches:col(strand),etoffe:col(cloth),amount}));
}

const features={Mutant:{},Mutante:{},Aren:{jaw:.49,chin:.27,eyes:-.19,bridge:.2},Lys:{jaw:-.28,eyes:.23,slant:.16,bridge:-.18},Bram:{}};
function sculpt(data,s,name){
  // Ces copies appartiennent à la prévisualisation. Deux héros ne partagent jamais leurs déformations.
  const p=convert(data.p,10000), n=convert(data.n,127);
  for(const key of data.channels){
    let gain=signed(s[key]);
    gain+=(features[name][key]||0)*(1-Math.abs(gain));
    if(!gain)continue;
    const idx=data[key+'I'], dv=data[key+'V'], dn=data[key+'N'];
    for(let j=0;j<idx.length;j++){
      const row=3*idx[j];
      for(let a=0;a<3;a++){
        p[row+a]+=dv[3*j+a]*gain/100000;
        n[row+a]+=dn[3*j+a]*gain/60;
      }
    }
  }
  const {helmet,chest,hands,feet}=armorSlots(s);
  if(chest)for(let j=0;j<data.openI.length;j++){
    const r=3*data.openI[j];
    for(let a=0;a<3;a++){
      p[r+a]+=data.openV[3*j+a]/10000;
      n[r+a]+=data.openN[3*j+a]/10000;
    }
  }
  const outfit=(helmet?33:s.style?17:0)|(chest?2:0)|(hands?4:0)|(feet?64:0)|(s.beard&&name==='Bram'?8:0);
  const count=data.uv.length/2;
  const neck=data.neck, ratio=(s.race===1?1.096:1.155)*(1+.159*signed(s.head));
  for(let i=0,j=0;i<p.length;i+=3,j++){
    const x=p[i],y=p[i+1],z=p[i+2];
    if(j<count && !helmet && s.race===1 && s.sex && s.style===7){
      const wing=smooth(.096,.167,Math.abs(x))*smooth(-.047,.022,y-heads[name][0]);
      p[i]+=Math.sign(x)*.087*wing;
      p[i+1]-=.036*wing;
    }
    if(j<count && name==='Lys' && s.race===0 && Math.abs(x)>.135 && y>1.45 && y<1.505 && Math.abs(z)<.06){
      p[i]=Math.sign(x)*(.135+(Math.abs(x)-.135)*.135);
    }
    const w=data.w[j]*(ratio-1)/255;
    if(w)for(let a=0;a<3;a++)p[i+a]+=(p[i+a]-neck[a])*w;
  }
  const g=new T.BufferGeometry();
  vec(g,'position',p);
  vec(g,'normal',n);
  vec(g,'ink',convert(data.rest,10000));
  const uv=new Float32Array(p.length/3*2);
  uv.set(convert(data.uv,65535));
  data.fabric.forEach((type,i)=>{uv[2*(i+count)]=type});
  vec(g,'uv',uv,2);
  const parts=data.parts.filter(([key,need,avoid])=>(outfit&need)===need && !(outfit&avoid));
  const faces=new Uint16Array(parts.reduce((n,row)=>n+row[4],0));
  let cursor=0;
  for(const [key,need,avoid,start,size] of parts){
    faces.set(data.tri.subarray(start,start+size),cursor);
    cursor+=size;
  }
  g.setIndex(new T.BufferAttribute(faces,1));
  g.normalizeNormals();
  return {g,ratio};
}

async function buildHero(s){
  s=fit(s);
  const name=s.race===1?(s.sex?"Mutante":"Mutant"):model(s), root=new T.Group();
  const scale=scaleSteps[s.scale],width=widths[s.build]*(s.race===2?1:[1,.93,1.065,s.sex||s.race===1?1.17:1][s.body]);
  root.scale.set(width*scale,scale,Math.sqrt(width)*scale);
  if(s.race===2){
    const src=await load(name+'.bin');
    const joints={};
    for(const [key,origin] of src.parts){
      const joint=new T.Group();
      joint.position.fromArray(origin);
      const mesh=piece(src,key,2,'ffffff',colors.tint[s.tint],s.tint?.782:0);
      mesh.position.copy(joint.position).negate();
      joint.add(mesh);root.add(joint);joints[key]=joint;
    }
    root.userData.idle=t=>{
      const wave=Math.sin(3.45*t);
      if(joints.head)joints.head.rotation.set(.052*wave,.136*Math.sin(1.921*t),.018*wave);
      if(joints.tail)joints.tail.rotation.y=.34*Math.sin(t*4.2);
      for(const side of [-1,1]){
        const arm=joints[side>0?'armR':'armL'];
        if(!arm)continue;
        if(s.creature===6)arm.rotation.z=side*(Math.sin(t*5.3)*.418-.083);
        else if(s.creature===0)arm.rotation.z=side*.137*wave;
        else arm.rotation.x=.102*wave;
      }
      root.position.y=s.creature===6?.062*Math.sin(4.24*t):.012*wave;
    };
    return root;
  }
  const id=name.toLowerCase();
  const [data,dress,texture]=await Promise.all([load(id+'.bin'),load('parures.bin'),load(id+'.jpg')]);
  const {g,ratio}=sculpt(data,s,name);
  const equipment=armorSlots(s);
  const {helmet,chest,hands,feet,shield}=equipment;
  const {series,crest}=pattern(equipment);
  const [metalMap,armor]=chest?await Promise.all([load(textures[series]+'.jpg'),load('plastron'+series+'.bin')]):[];
  const [height,z,size,lip,front,baseHue,portrait]=heads[name];
  const mutant=s.race===1;
  const originHair=baseHue;
  const tone=s.hair?colors.hair[s.hair]:originHair;
  const whiskers=s.whiskers?colors.hair[s.whiskers]:tone;
  const def=name==='Lys'?'a3324c':null;
  const cloth=s.tint?colors.tint[s.tint]:def;
  const coat=material(humanoid,{
    peinture:texture,portrait,crown:height,serie:series, palette:cloth?portrait:0,
    habit:col(cloth||'c43130'),cheveux:col(name==='Lys'?originHair:'000000'),
    mutant,dye_hair:!!s.hair,dye_skin:!!s.skin,dye_beard:!!(s.whiskers||s.beard),dye_iris:!!s.iris,
    motif:s.mark,locks:col(tone),pigment:col(colors.skin[s.skin]),iris:col(colors.iris[s.iris]),whiskers:col(whiskers)
  });
  root.add(new T.Mesh(g,coat));
  const skull=new T.Group(), center=new T.Vector3(...data.neck);
  skull.position.copy(center).multiplyScalar(1-ratio);
  skull.scale.setScalar(ratio);
  root.add(skull);
  if(s.style && !helmet){
    const hair=piece(dress,(s.sex?haircuts:maleHair)[s.style],1,tone,cloth||'47318d');
    hair.position.set(0,height,z);
    hair.scale.setScalar(size);
    skull.add(hair);
  }
  // Matrices prélevées sur les os de la pose Godot. Les valeurs de jeu restent hors du site.
  const hand=['','Lame','Estoc','Cimeterre','Maillet','Braise','Givre'][s.weapon];
  const shoulder=signed(s.shoulders),waist=signed(s.waist);
  for(const [key,normal,open,shift] of data.sockets){
    const [x,y,z,t]=chest&&open?open:normal;
    const visual={
      Cristal:!chest&&'Cristal',
      Rondache:shield&&'Pavois'+shield,
      Spalliere:chest&&'Epaule'+series+(t[0]<0?'G':'D'),
      Cuirasse:chest&&'Plastron'+series,
      Gantelet:hands&&'Manchette'+hands,
      Botte:feet&&'Soleret'+feet,
      Heaume:helmet&&'Casque'+crest
    }[key]||(key===hand&&key);
    if(!visual)continue;
    const obj=piece(key==='Cuirasse'?armor:dress,visual,0);
    if(key==='Cuirasse'){
      vec(obj.geometry,'uv',convert(armor[visual+'uv'],65535),2);
      obj.material.dispose();
      obj.material=material(plate,{paint:metalMap});
    }
    const transform=obj.matrix.fromArray([...x,0,...y,0,...z,0,...t,1]);
    transform.decompose(obj.position,obj.quaternion,obj.scale);
    if(key==='Cuirasse')obj.scale.multiply(new T.Vector3(1+.084*waist+.065*shoulder,1,1+.083*waist/1.106));
    if(key==='Spalliere'){
      obj.position.addScaledVector(new T.Vector3(...shift),shoulder);
      obj.scale.multiplyScalar(1+.064*shoulder);
    }
    (key==='Heaume'?skull:root).add(obj);
  }
  if(s.beard){
    const beard=piece(dress,beards[s.beard],1,whiskers,cloth||'47318d');
    const chin=signed(s.chin);
    beard.position.set(0,lip-.003*chin,front+.002*chin);
    beard.scale.set(1+.196*signed(s.jaw),1+.123*chin,1).multiplyScalar(name==='Bram'?1.22:1);
    skull.add(beard);
  }
  if(name==='Aren'&&!chest){
    const scarf=piece(dress,'Foulard',3,'ffffff',cloth||'d63823');
    scarf.scale.set(.747,.766,1.061);
    scarf.rotation.set(-.22,.19,0,'YXZ');
    const knot=new T.Vector3(-.16,1,-.21).multiply(scarf.scale).applyQuaternion(scarf.quaternion);
    scarf.position.set(-.086,1.431,-.126).sub(knot);
    root.add(scarf);
  }
  root.userData.face=scale*(center.y+ratio*(height-.085-center.y));
  return root;
}

function dispose(obj){
  obj.traverse(n=>{
    if(n.geometry)n.geometry.dispose();
    if(n.material)n.material.dispose();
  });
}

// Un seul contexte WebGL. Un chargement lent ne doit pas rétablir un ancien choix.
export function createScene(canvas,background,notify){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:false});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(25,1,.04,60);
  const pivot=new T.Group();
  scene.add(pivot);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let version=0, actor, state, width=1,height=1, zoomed=false, frame, target;
  let yaw=.16, goal=.16, pigment, limits;
  const bg=(layer,w,h,ratio)=>{
    layer.width=Math.round(w*ratio);layer.height=Math.round(h*ratio);
    const ctx=layer.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    paint(ctx,w,h,pigment,zoomed);
  };
  function frameActor(){
    if(!actor)return;
    const boxH=limits.max.y-limits.min.y;
    const boxW=limits.max.x-limits.min.x;
    const showHead=zoomed && state.race!==2;
    const ideal=(state.race===2?1.28:1.93);
    const face=actor.userData.face;
    const small=height<520;
    const portrait=Math.max(small?.98:.88,(state.race===1?1.06:.791)/camera.aspect)*actor.scale.y*(1+signed(state.head)*.159);
    // Conserver la distance entre les trois tailles pour que leur différence reste visible.
    const standard=scaleSteps[state.scale];
    frame=showHead?portrait:Math.max(boxH/standard/(small?.548:.587),boxW/standard/camera.aspect*1.27,ideal/(small?.638:.677));
    if(zoomed && !showHead)frame=Math.max(boxH*1.245,boxW/camera.aspect*1.17);
    target=zoomed?(showHead?face+(state.race===1?.027:-.031):limits.min.y+boxH*.548):limits.min.y+frame*.286;
    const d=frame/(2*Math.tan(camera.fov*Math.PI/360));
    camera.position.set(0,target+(zoomed?.024:.048)*d,d);
    camera.lookAt(0,target,0);
    camera.updateProjectionMatrix();
  }
  function resize(){
    width=Math.max(1,canvas.clientWidth);
    height=Math.max(1,canvas.clientHeight);
    const pixel=Math.min(2,devicePixelRatio||1);
    renderer.setPixelRatio(pixel);
    renderer.setSize(width,height,false);
    camera.aspect=width/height;
    frameActor();
    bg(background,width,height,pixel);
    draw(0);
  }
  function draw(time){
    if(!actor)return;
    pivot.rotation.y=yaw;
    pivot.position.y=reduce.matches?0:Math.sin(time*.0019)*.005;
    if(actor.userData.idle)actor.userData.idle(reduce.matches?0:time*.001);
    renderer.render(scene,camera);
  }
  let prev=0, paused=false;
  function tick(time){
    requestAnimationFrame(tick);
    if(document.hidden||paused||!actor||time-prev<30)return;
    const moving=Math.abs(goal-yaw)>.001;
    if(!moving&&reduce.matches)return;
    prev=time;
    yaw=moving && !reduce.matches ? yaw+(goal-yaw)*.3 : goal;
    draw(time);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  resize();requestAnimationFrame(tick);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();paused=true;notify('lost')});
  canvas.addEventListener('webglcontextrestored',()=>{paused=false;resize();notify('ready')});
  let pointer;
  canvas.addEventListener('pointerdown',e=>{
    if(pointer || e.button!==0)return;
    pointer={x:e.clientX,id:e.pointerId,angle:goal};
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId)return;
    goal=yaw=pointer.angle+6.2*(e.clientX-pointer.x)/width;
    draw(performance.now());
  });
  canvas.addEventListener('lostpointercapture',()=>{pointer=null});
  return {
    async show(s){
      const token=++version;
      notify('loading');
      try {
        const obj=await buildHero(s);
        if(token!==version){dispose(obj);return}
        if(actor){pivot.remove(actor);dispose(actor)}
        actor=obj;state=s;
        limits=new T.Box3().setFromObject(actor,true);
        pivot.add(actor);
        const aura=s.glow?colors.glow[s.glow]:null;
        if(pigment!==aura){
          pigment=aura;
          bg(background,width,height,renderer.getPixelRatio());
        }
        frameActor();draw(performance.now());notify('ready');
      }catch(e){
        if(token===version){console.error(e);notify('failed')}
      }
    },
    close(value){
      zoomed=value;
      frameActor();bg(background,width,height,renderer.getPixelRatio());draw(0);
    },
    turn(direction){goal=direction===0?0:goal+Math.PI*direction/4},
    capture(){
      const out=document.createElement('canvas');
      const factor=Math.min(3,1800/Math.max(width,height));
      bg(out,width,height,factor);
      const ctx=out.getContext('2d');
      try {
        renderer.setPixelRatio(factor);
        draw(0);
        ctx.drawImage(canvas,0,0,width,height);
      } finally {
        renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));draw(0);
      }
      return new Promise((done,fail)=>out.toBlob(blob=>blob?done(blob):fail(Error()),'image/png'));
    }
  };
}
