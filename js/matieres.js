// Matériaux peints. Les masques suivent les coordonnées d'origine du maillage.
const vertex = `
  attribute vec3 ink;
  varying vec3 rest_pos;
  varying vec3 facing;
  varying vec2 fabricUV;
  void main() {
    rest_pos=ink;
    fabricUV=uv;
    facing=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const light=`
  vec3 n=normalize(facing);
  if (!gl_FrontFacing) n=-n;
  float sun=dot(n,normalize(vec3(-.53,.7,.68)));
  float sky=clamp(n.y*.5+.5,0.,1.);
  vec3 fill=mix(vec3(.43,.37,.39),vec3(.64,.71,.83),sky);
  float edge=pow(max(0.,1.-abs(n.z)),2.3);
  vec3 key=vec3(.93,.82,.64)*smoothstep(-.37,1.,sun);
  vec3 rim=vec3(.48,.87,.96)*edge*max(0.,n.x*.75+n.y*.5);
  gl_FragColor=vec4(c*(fill+key)+rim*(.25+.72*c),1.);
  #include <colorspace_fragment>
`;
const head=`
  varying vec3 rest_pos;
  varying vec3 facing;
  varying vec2 fabricUV;
`;
const humanoid=head+`
  uniform sampler2D peinture;
  uniform int palette, portrait, motif;
  uniform bool mutant,dye_hair,dye_skin,dye_iris,dye_beard;
  uniform vec3 locks, pigment, habit, cheveux, iris, whiskers;
  uniform float crown;
  void main() {
    float height=rest_pos.y;
    vec3 c=texture2D(peinture,fabricUV).rgb;
	vec3 original=c;
	float l=dot(c,vec3(.269,.64,.091));
	if(palette==1){
		float scarf=smoothstep(.073,.22,c.r-c.g*3.);
		float tunic=smoothstep(.29,.52,l)*(1.-smoothstep(1.37,1.48,height));
		if(mutant){
			tunic=smoothstep(.066,.169,l)*smoothstep(.50,.685,c.g/max(c.r,.001))*(1.-smoothstep(1.495,1.533,height));
		}
		c=mix(c,habit*(l*1.47+.14),max(scarf,tunic*(mutant?.998:.895)));
	}
	if(palette==2){
		float violet=smoothstep(.003,.053,min(c.b-c.g,c.b-c.r*.471));
		c=mix(c,habit*(.153+l*3.85),violet);
		float hair=smoothstep(1.05,1.36,height)*smoothstep(.068,.143,c.g-c.b)*(1.-violet);
		hair*=smoothstep(.479,.67,c.g/max(c.r,.001));
		c=mix(c,cheveux*(l*1.41+.043),hair);
	}
	if(palette==3){
		float grey=1.-smoothstep(.054,.18,max(c.r,c.b)-c.g);
		float jacket=smoothstep(.32,.47,height)*(1.-smoothstep(1.21,1.51,height))*(1.-grey)*(1.-smoothstep(.261,.51,l));
		c=mix(c,habit*(.147+3.28*l),jacket*.86);
		if(length(cheveux)>.01){c=mix(c,cheveux*(l*1.6+.122),grey*smoothstep(1.362,1.57,height));}
	}
	if(portrait>0){
		float h=rest_pos.y-crown;
		float u=abs(rest_pos.x);
		float z=rest_pos.z;
		vec3 rgb=sqrt(max(vec3(0.),original));
		float warm=smoothstep(.069,.16,rgb.r-rgb.g)*smoothstep(.03,.095,rgb.g-rgb.b);
		float eyes=smoothstep(.072,.19,l);
		float face=0.;
		float hair=0.;
		float gain=1.55;
		vec2 cheek=vec2(.057,-.092);
		if(portrait==1){
			face=warm*eyes*smoothstep(.46,.72,rgb.r)*smoothstep(-.18,-.146,h);
			hair=(1.-smoothstep(.54,.772,rgb.r))*smoothstep(-.151,-.102,h);
			hair*=max(smoothstep(-.083,-.056,h),max(1.-smoothstep(-.032,.068,z),smoothstep(.074,.096,u)));
			hair*=1.-face;
			gain=5.91;
			face=max(face,warm*eyes*smoothstep(.53,.77,rgb.r)*smoothstep(.284,.335,u));
		}else if(portrait==2){
			cheek=vec2(.063,-.081);
			float oval=1.-smoothstep(.072,.093,u);
			float front=smoothstep(.046,.09,z)*oval*smoothstep(-.212,-.148,h)*(1.-smoothstep(-.06,-.008,h+u*.42));
			float ears=smoothstep(.155,.177,u)*(1.-smoothstep(.03,.056,abs(h+.067)));
			face=max(front,ears)*smoothstep(.034,.115,rgb.r-rgb.g)*eyes;
			float blonde=smoothstep(.009,.064,rgb.g-rgb.b)*smoothstep(.49,.75,rgb.r);
			hair=blonde*(1.-face)*smoothstep(-.554,-.346,h);
			hair*=max(smoothstep(-.212,-.188,h),max(smoothstep(.094,.128,u),1.-smoothstep(.002,.055,z)));
			gain=1.45;
		}else{
			cheek=vec2(.07,-.115);
			face=warm*eyes*smoothstep(-.189,-.143,h);
			float grey=1.-smoothstep(.048,.155,rgb.r-rgb.g);
			hair=grey*smoothstep(-.288,-.228,h)*(1.-face);
			gain=2.82;
		}
		if(mutant && portrait==1){
			float neck=(1.-smoothstep(.073,.100,u))*smoothstep(-.253,-.224,h);
			float arm=smoothstep(.16,.187,u)*smoothstep(1.07,1.12,height)*(1.-smoothstep(1.324,1.356,height));
			float opening=(1.-smoothstep(.022,.058,u))*smoothstep(1.33,1.379,height);
			float skin_hue=smoothstep(.31,.49,rgb.g)*smoothstep(.14,.204,rgb.r-rgb.g);
			face=max(face,max(neck,opening)*skin_hue*eyes);
			face=max(face,arm*smoothstep(.12,.192,rgb.r-rgb.g)*smoothstep(.089,.22,l));
			if(h<-.15 && original.r>original.g*3.)face=0.;
			float temples=smoothstep(.061,.077,u)*smoothstep(-.148,-.091,h)*(1.-face);
			hair=max(hair,temples);
		}
		if(mutant && portrait==2){
			// Les gants et le grenat du col suivent la palette de la mutante.
			face=max(face,smoothstep(.283,.326,u)*(1.-smoothstep(.95,.982,height))*smoothstep(.139,.276,l));
			float clasp=1.-smoothstep(.024,.034,length(vec2(rest_pos.x,(height-1.291)*.79)));
			c=mix(c,vec3(.021,.56,.83)*(.24+3.*l),clasp*smoothstep(.06,.21,original.r-original.g)*smoothstep(.06,.10,z));
			float blue=smoothstep(.003,.029,original.b-original.g)*(1.-smoothstep(.062,.102,u))*(1.-smoothstep(1.14,1.21,height));
			c=mix(c,vec3(.047,.216,.351)*(.15+l*3.8),blue*.72);
		}
		float eye_line=portrait==1?-.052:(portrait==2?-.056:-.084);
		vec2 eye_coord=vec2((u-.049)/.035,(h-eye_line)/.018);
		float keep_eyes=smoothstep(.89,1.27,length(eye_coord));
		if(z>.053){
			hair*=keep_eyes;
			if(portrait==1 && u<.069 && h<-.036 && z<.106)hair=0.;
			face*=mix(.18,1.,max(keep_eyes,smoothstep(.06,.22,l)));
		}
		if(dye_hair)c=mix(c,locks*(.067+l*gain),hair);
		if(dye_skin)c=mix(c,pigment*(.132+1.5*l),face);
		if(mutant){
			vec3 moon=portrait==2?vec3(.65,.45,.95):vec3(.50,.40,.71);
			vec3 base=dye_skin?mix(pigment,pigment*vec3(.64,.77,1.7)+vec3(.045,.019,.135),.69):moon;
			vec3 skin=base*(.092+1.48*l);
			float blush=1.-smoothstep(.38,1.,length(vec2((u-.052)/.044,(h-eye_line+.038)/.038)));
			float lips=1.-smoothstep(.47,1.,length(vec2(u/.028,(h+(portrait==2?.116:.118))/.009)));
			if(z>.058 && portrait!=3){
				skin=mix(skin,vec3(.98,.27,.401)*(.21+1.36*l),.15*blush);
				skin=mix(skin,vec3(.91,.16,.24)*(.06+1.63*l),lips*(portrait==2?.68:.18));
			}
			c=mix(c,skin,face);
		}
		if(portrait==3 && dye_beard && h<-.101 && z>.051 && u<.136){
			c=mix(c,whiskers*(.089+l*2.14),hair);
		}
		if(dye_iris && z>.041 && z<(portrait==1?.106:.153)){
			float ix=portrait==1?.045:.044;
			vec2 q=vec2((u-ix)/.012,(h-eye_line)/.011);
			float r=length(q);
			float rim=1.-smoothstep(.78,1.14,r);
			float mask=rim*(1.-smoothstep(.35,.72,l))*(1.-smoothstep(.62,.94,abs(q.y)));
			float glint=1.-smoothstep(.07,.23,length(q-vec2(-.31,.28)));
			vec3 tint=iris*(.38-.27*q.y+.18*l)*smoothstep(.25,.49,r)*(1.-.66*smoothstep(.68,1.,r));
			tint=mix(tint,vec3(.96,.99,1.),glint);
			if(mutant)tint+=iris*.45*smoothstep(.25,.58,r)*(1.-smoothstep(.73,1.,r));
			c=mix(c,tint,mask);
		}
		if(mutant && z>.044 && z<(portrait==1?.113:.166)){
			// Deux éclats fins sur les joues. Garder le signe choisi en dessous.
			vec2 p=vec2(u-.059,h-eye_line+.027);
			float x=clamp((p.x+.017)/.034,0.,1.);
			float width=smoothstep(0.,.55,x)*(1.-smoothstep(.79,1.,x));
			float cut=min(abs(p.y-p.x*.33),abs(p.y+.011-p.x*.46)+.001);
			float ink=(1.-smoothstep(.0029*width,.0047*width+.00012,cut))*smoothstep(.0,.32,width);
			c=mix(c,vec3(.045,.92,1.2),ink);
			cheek.y-=.023;
			cheek.x-=.012;
		}
		if(motif>0 && z>.052 && keep_eyes>.55){
			vec2 p=vec2(u,h)-cheek;
			float stripe=abs(p.x-.38*p.y);
			float shape=abs(p.x)+abs(p.y)*.58;
			if(motif==2)shape=max(abs(stripe-.007)*2.8,abs(p.y)*.64);
			if(motif==3)shape=max(abs(p.y+p.x*.46)*1.39,abs(p.x)*.44);
			c=mix(c,vec3(.58,.043,.033),1.-smoothstep(.007,.011,shape));
		}
	}

    c*=.87+.16*smoothstep(.04,.47,l);
    `+light+'}';
const prop=head+`
  uniform int category;
  uniform vec3 meches,etoffe;
  uniform float amount;
  void main(){
    vec3 c=rest_pos;
    if(category==1){
      bool hair=abs(c.r-c.g)<.012 && abs(c.g-c.b)<.012;
      if(hair)c=meches*(.27+c.g);
      else if(c.b>3.*c.g)c=etoffe*(.33+c.b*1.1);
    }
    if(category==2){
      float l=dot(c,vec3(.3,.58,.12));
      float chroma=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
      float mask=(1.-smoothstep(.52,.83,l))*smoothstep(.005,.108,chroma);
      c=mix(c,etoffe*(l*2.2+.031),mask*amount);
    }
    if(category==3)c=etoffe*(.498+c.r*.568);
    `+light+'}';
export {vertex,humanoid,prop};
