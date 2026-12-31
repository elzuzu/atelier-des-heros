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
  uniform bool dye_hair,dye_skin,dye_iris,dye_beard;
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
