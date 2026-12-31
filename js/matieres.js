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
  uniform int palette, portrait, motif, serie;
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
		c=mix(c,habit*(l*1.47+.14),max(scarf,tunic*.895));
	}
	if(palette==2){
		float violet=smoothstep(.003,.053,min(c.b-c.g,c.b-c.r*.471));
		c=mix(c,habit*(.153+l*3.85),violet);
		float hair=smoothstep(1.05,1.36,height)*smoothstep(.068,.143,c.g-c.b)*(1.-violet);
		hair*=smoothstep(.479,.67,c.g/max(c.r,.001));
		c=mix(c,cheveux*(l*1.41+.043),hair);
	}
	if(palette==3 && !mutant){
		float grey=1.-smoothstep(.054,.18,max(c.r,c.b)-c.g);
		float jacket=smoothstep(.32,.47,height)*(1.-smoothstep(1.21,1.51,height))*(1.-grey)*(1.-smoothstep(.261,.51,l));
		c=mix(c,habit*(.147+3.28*l),jacket*.86);
		if(length(cheveux)>.01){c=mix(c,cheveux*(l*1.6+.122),grey*smoothstep(1.362,1.57,height));}
	}
	if(mutant){
		// Repères de repos des deux textures natives. Les cornes et les bijoux gardent leur couleur.
		bool woman=portrait==5;
		float h=rest_pos.y-crown;
		float u=abs(rest_pos.x);
		float z=rest_pos.z;
		float depth=woman?.131:.065;
		float line_y=woman?-.0625:-.0565;
		float dx=u-(woman?.0435:.0366);
		vec2 q=vec2(dx,h-line_y)/(woman?vec2(.0137,.0128):vec2(.0104,.0084));
		vec3 rgb=sqrt(max(c,vec3(0.)));
		float face=smoothstep(depth-.057,depth-.015,z)*(1.-smoothstep(.066,.082,u));
		face*=smoothstep(-.208,-.161,h)*(1.-smoothstep(.0,.04,h));
		float hair=0.;
		float skin=0.;
		float cyan=smoothstep(.035,.198,rgb.g-rgb.r);
		if(woman){
			float ears=smoothstep(.116,.139,u)*(1.-smoothstep(.029,.068,abs(h+.084)))*smoothstep(.057,.117,rgb.r-rgb.g);
			float hands=smoothstep(.357,.405,u)*(1.-smoothstep(.946,.994,height));
			float strands=smoothstep(-.033,.005,rgb.b-rgb.r)*smoothstep(.138,.276,rgb.g);
			// Suivre la raie, la frange bombée, les mèches enroulées devant le col et les pointes relevées.
			float parting=smoothstep(.037,.048,u+h*.54)*smoothstep(-.064,-.047,h)*smoothstep(.111,.139,z);
			parting=max(parting,smoothstep(.018,.032,h)*(1.-smoothstep(.114,.143,z)));
			float curls=smoothstep(.061,.077,u)*(1.-smoothstep(.103,.153,u))*smoothstep(.066,.093,z)*smoothstep(-.354,-.288,h);
			float ends=smoothstep(.116,.127,u)*smoothstep(.038,.064,z)*smoothstep(-.086,-.066,h)*(1.-smoothstep(-.046,-.021,h));
			float front_hair=max(ends,max(parting,curls));
			face*=1.-front_hair;
			ears*=1.-max(ends,smoothstep(.046,.076,z));
			float locks_top=1.-smoothstep(.137,.167,u)*smoothstep(-.061,-.016,h);
			float tails=smoothstep(.063,.112,u)*(1.-smoothstep(-.024,.05,z));
			hair=strands*max(locks_top*smoothstep(-.372,-.291,h),tails*smoothstep(-.581,-.476,h));
			skin=max(max(face,hands),ears);
			hair*=1.-max(skin,smoothstep(.18,.39,rgb.b-rgb.r)*smoothstep(-.097,-.012,h));
			hair=max(hair,front_hair*strands);
			hair=max(hair,tails*strands*smoothstep(-.532,-.426,h)*smoothstep(.311,.58,rgb.r));
		}else{
			skin=smoothstep(.018,.102,rgb.r-rgb.g)*(1.-smoothstep(.051,.18,rgb.g-rgb.b));
			float arms=smoothstep(.161,.216,u)*smoothstep(.849,.922,height)*(1.-smoothstep(1.341,1.397,height));
			float collar=(1.-smoothstep(.009,.031,u))*smoothstep(1.407,1.449,height);
			skin*=max(arms,max(collar,smoothstep(1.423,1.517,height)));
			// Séparer les pointes argentées au premier plan des cornes en retrait.
			float horn=smoothstep(.089,.114,u)*smoothstep(-.047,-.011,h)*(1.-smoothstep(.016,.068,z));
			skin*=1.-horn;
			hair=smoothstep(-.004,.046,rgb.b-rgb.r)*smoothstep(-.206,-.112,h);
			hair*=(1.-horn)*(1.-skin);
		}
		float eye=1.-smoothstep(.89,1.33,length(q));
		eye*=smoothstep(depth-.038,depth-.016,z)*(1.-smoothstep(depth+.02,depth+.05,z));
		float keep=max(1.-smoothstep(1.06,2.,length(q)),cyan);
		if(palette!=0){
			float blue=smoothstep(.017,.106,rgb.b-rgb.r)*(1.-smoothstep(.38,.73,rgb.r));
			float cloth=blue*(1.-max(hair,skin))*(1.-smoothstep(-.225,-.185,h));
			c=mix(c,habit*(.06+3.19*l),cloth*.95);
		}
		if(dye_hair)c=mix(c,locks*(.048+1.69*l),hair*(1.-keep));
		if(dye_skin){
			float mask=skin*(1.-keep)*smoothstep(.047,.176,l);
			c=mix(c,pigment*(.083+1.59*l),mask*.942);
		}
		if(dye_iris){
			float mask=eye*smoothstep(.005,.036,l)*(1.-smoothstep(.42,.68,l))*smoothstep(.012,.096,rgb.b-rgb.r);
			c=mix(c,iris*(.122+2.286*l),mask);
		}
		if(motif>0 && z>depth-.028 && z<depth+.025){
			vec2 p=vec2(u-(woman?.049:.042),h-line_y+.047);
			float shape=abs(p.x)+abs(p.y)*.58;
			if(motif==2)shape=max(abs(abs(p.x-.38*p.y)-.007)*2.8,abs(p.y)*.64);
			if(motif==3)shape=max(abs(p.y+p.x*.46)*1.39,abs(p.x)*.44);
			c=mix(c,vec3(.58,.043,.033),1.-smoothstep(.007,.011,shape));
		}
	}else if(portrait>0){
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
			c=mix(c,tint,mask);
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

	// Les surfaces de raccord portent des couleurs de sommet, sans coordonnées dans l'atlas Tripo.
	if(portrait>0 && fabricUV.x>1.5){
		c=rest_pos;
		if(fabricUV.x>2.5 && fabricUV.x<3.5)c=locks*(.29+rest_pos.r);
		if(fabricUV.x>3.5 && fabricUV.x<4.5 && dye_skin)c=pigment*(.53+dot(c,vec3(.269,.64,.091))*.82);

		if(fabricUV.x>4.5 && fabricUV.x<5.5 && palette!=0 && c.b>c.g)c=habit*(.53+rest_pos.g*2.8);
		vec3 cloth=vec3(.021,.073,.105);
		vec3 band=vec3(.65,.201,.062);
		if(serie==89){cloth=vec3(.211,.012,.056);band=vec3(.94,.454,.055);}
		if(serie==90){cloth=vec3(.036,.061,.177);band=vec3(.379,.623,.872);}
		if(serie==91){cloth=vec3(.009,.088,.084);band=vec3(.019,.254,.212);}
		if(serie==92){cloth=vec3(.043,.016,.071);band=vec3(.179,.095,.296);}
		if(serie==93){cloth=vec3(.125,.022,.061);band=vec3(.048,.115,.368);}
		if(serie==102){cloth=vec3(.065,.009,.047);band=vec3(.466,.051,.068);}
		if(fabricUV.x>5.5 && fabricUV.x<6.5 && c.r>c.g*2.0 && c.g>.042)c=band*(.3+c.r);
		if(fabricUV.x>6.5)c=(palette!=0 && (portrait!=2 || length(habit-vec3(.366,.032,.072))>.014) ? habit:cloth)*(.47+3.21*max(c.g,c.b));
		l=dot(c,vec3(.269,.64,.091));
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
      float mask=(1.-smoothstep(.52,.83,l))*smoothstep(.005,.108,chroma)*smoothstep(.025,.088,l);
      c=mix(c,etoffe*(l*2.2+.031),mask*amount);
    }
    if(category==3)c=etoffe*(.498+c.r*.568);
    `+light+'}';
const plate=head+`
  uniform sampler2D paint;
  uniform int serie;
  vec3 metal(vec3 c,int series) {
	float lightness=dot(c,vec3(.3,.56,.14));
	float gold=smoothstep(.01,.13,c.r-c.b)*smoothstep(.025,.33,c.g);
	float blue=smoothstep(.005,.095,c.b-c.r);
	float turquoise=smoothstep(.035,.25,min(c.b,c.g)-c.r);
	float t=lightness*1.42+.009;
	if(series==89)c=mix(mix(vec3(1.86,.82,.087),vec3(1.64,1.18,.36),gold),vec3(.76,.046,.176),blue)*t;
	if(series==90)c=mix(mix(vec3(.82,1.12,1.39),vec3(1.08,1.23,1.38),gold),vec3(.09,.276,1.13),blue)*t;
	if(series==92)c=mix(mix(vec3(.255,.135,.477),vec3(.664,.38,1.1),gold),vec3(.225,.058,.509),blue)*t;
	if(series==93)c=mix(vec3(.086,.208,.719)*t*1.5,c*1.19,gold);
	if(series==102)c=mix(vec3(1.28,.081,.17)*t,c*1.21,gold);
	if(series==89||series==92)c=mix(c,vec3(.94,.038,.189)*t,turquoise);
	return c;
}
  void main(){
    vec3 c=metal(texture2D(paint,fabricUV).rgb,serie)*1.12;
    `+light+'}';
export {vertex,humanoid,prop,plate};
