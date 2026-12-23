// Draws one field through four seasons: mountains, fjord, pines and wildlife. No photos, all drawn live.
window.Lawn=function(cv,small){
var g=cv.getContext('webgl2',{antialias:!small,alpha:false,powerPreference:'high-performance'});if(!g)return null;
var H=`#version 300 es
precision highp float;
uniform float uA,uT,uGrow,uMow,uFall,uSweep,uSnow,uPlow,uShift;uniform vec4 uS;uniform vec3 uHor;
const float F=1.5,CH=2.8,N0=3.,NF=8.,WL=-1.;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float hill(vec2 p){return .16*sin(p.x*.32+1.)*sin(p.y*.21)*smoothstep(4.,14.,p.y)-.035*pow(max(p.y-19.,0.),2.);}
float zAt(float r){return N0*pow(NF,r);}
vec2 mow(vec2 p){float i=clamp(floor(p.x/1.15+.5),-11.,11.);float l=clamp((uMow*28.-(i+11.))/5.,0.,1.);float od=mod(i+12.,2.);
 float r=log(p.y/N0)/log(NF);float fr=od>.5?l:1.-l;float d=od>.5?fr-r:r-fr;float act=step(.001,l)*step(l,.999);
 return vec2(l<=0.?0.:l>=1.?1.:smoothstep(-.004,.004,d),act*exp(-d*d*2600.));}
float side(float x){return mod(clamp(floor(x/1.15+.5),-11.,11.)+12.,2.);}
float path(vec2 p){float r=log(p.y/N0)/log(NF);float w=1.25+.05*sin(p.y*2.);return smoothstep(w+.04,w-.04,abs(p.x-.35*sin(p.y*.12)))*smoothstep(-.01,.01,uPlow*1.05-.01-r);}
float pathH(vec2 p){float r=log(p.y/N0)/log(NF);return smoothstep(1.55,1.2,abs(p.x-.35*sin(p.y*.12)))*smoothstep(-.02,.02,uPlow*1.05-.01-r);}
float bank(vec2 p){float r=log(p.y/N0)/log(NF);float a=abs(p.x-.35*sin(p.y*.12))-1.75;return exp(-a*a*11.)*smoothstep(-.01,.03,uPlow*1.05-.01-r);}
float snowH(vec2 p){return uSnow*(.34+.1*ns(p*.9))*(1.-pathH(p))+uSnow*bank(p)*(.2+.12*ns(p*3.));}
vec4 proj(vec3 p){return vec4(p.x*F/uA,(p.y-CH)*F+uShift*p.z,(p.z-1.)/60.*2.*p.z-p.z,p.z);}
vec4 projF(vec3 p){return vec4(p.x*F/uA,(p.y-CH)*F+uShift*p.z,(.3+.6*(p.z-60.)/320.)*p.z,p.z);}
vec3 grass(vec2 p,float t,float v){float m=mow(p).x,s=side(p.x);
 vec3 sp=mix(vec3(.02,.15,.09),mix(vec3(.34,.62,.27),vec3(.52,.72,.34),v),t);
 vec3 a=mix(vec3(.05,.24,.07),vec3(.52,.71,.25),t),b=mix(vec3(.02,.15,.06),vec3(.2,.45,.15),t);
 vec3 su=mix(sp,mix(b,a,s),m);
 vec3 fa=mix(su*vec3(.8,.62,.5),mix(vec3(.16,.13,.04),mix(vec3(.6,.5,.17),vec3(.42,.44,.15),s),t),.75);
 vec3 wi=mix(vec3(.12,.17,.17),vec3(.55,.62,.6),t);
 return sp*uS.x+su*uS.y+fa*uS.z+wi*uS.w;}
float cs(vec2 p){float n=ns(p*vec2(.16,.11)+vec2(uT*.05,uT*.02))*.7+ns(p*.42+uT*.06)*.3;return mix(1.,mix(.66,1.08,smoothstep(.34,.62,n)),uS.x+uS.y+uS.z*.6);}
vec3 fog(vec3 c,float z){return mix(c,uHor,smoothstep(9.,36.,z)*.4);}
`;
function P(v,f){var p=g.createProgram();[[g.VERTEX_SHADER,H+v],[g.FRAGMENT_SHADER,H+f]].forEach(function(x){var s=g.createShader(x[0]);g.shaderSource(s,x[1]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(s));g.attachShader(p,s)});
 g.bindAttribLocation(p,0,'a');g.bindAttribLocation(p,1,'q');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(p));
 var u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(var i=0;i<n;i++){var k=g.getActiveUniform(p,i).name;u[k]=g.getUniformLocation(p,k)}return {p:p,u:u}}
var OUT='out vec4 o;';
var sky=P(`in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a,.9999,1);}`,
`in vec2 v;${OUT}uniform vec3 uTop,uSunC;uniform vec4 uSun;
void main(){float y0=(v.y-uShift)/(1.-uShift),y=abs(y0);float day=uS.x+uS.y;vec3 c=mix(uHor,uTop,pow(clamp(y,0.,1.),mix(.5,.62,day)));
 float vy=y0<0.?2.*uShift-v.y:v.y;vec2 d=vec2(v.x-uSun.x,(vy-uSun.y)/uA);float r=length(d)*(uA>1.?1.:.62);
 c+=uSunC*exp(-r*r*7./uSun.z)*(.42-.1*day)*(1.-uS.w)+day*vec3(1.,.86,.55)*exp(-r*r*60.)*.55;
 float cl=day+uS.z*.75;
 if(cl>.01&&y>.05){vec2 q=vec2(v.x*max(uA,.8)*1.5+uT*.012,y*4.6);float n=ns(q)*.5+ns(q*2.1+3.)*.27+ns(q*4.3+7.)*.15+ns(q*9.)*.08;
  float cd=smoothstep(.5,.74,n)*smoothstep(.1,.3,y)*(1.-smoothstep(.75,1.05,y)*.6);
  c=mix(c,mix(mix(vec3(.86,.93,.97),vec3(1.),smoothstep(.5,.8,n)),mix(vec3(.55,.16,.2),vec3(1.,.5,.26),smoothstep(.8,.2,y)),uS.z),cd*cl*.6);}
 float disc=smoothstep(uSun.z+.003+.05*day,uSun.z-.03*day,r*1.6);
 c=mix(c,mix(uSunC,vec3(1.12,1.1,1.02),day),disc*uSun.w);
 if(uS.w>.01){float x=v.x*max(uA,.7);vec2 sp=vec2(x,y)*70.;vec2 id=floor(sp);float st=h1(id);
  c+=uS.w*step(.955,st)*smoothstep(.32,.0,length(fract(sp)-.5))*(.45+.4*sin(uT*1.5+st*400.))*smoothstep(.15,.5,y);
  for(int i=0;i<3;i++){float k=float(i);float b=.3+.17*k+.1*sin(x*(1.7+k*.5)+uT*.11+k*2.1)+.05*sin(x*4.3-uT*.17+k);
   float h=y-b;float ray=.35+.65*ns(vec2(x*16.+k*9.+sin(uT*.2+x*2.)*1.5,uT*.35+k));float ex=ns(vec2(x*1.5+k*5.,uT*.06+k));
   float I=smoothstep(-.035,.015,h)*exp(-max(h,0.)*(5.5-k))*ray*smoothstep(.2,.65,ex);
   c+=uS.w*I*mix(vec3(.12,.95,.5),vec3(.5,.2,.85),smoothstep(.02,.4,h))*(.8-.15*k);}}
 if(y0<0.){float z=(CH-WL)*F/max(uShift-v.y,.004);float x=v.x*uA*z/F;c=mix(c,uTop*.55,.38);}
 c+=(h1(gl_FragCoord.xy)-.5)*.018;o=vec4(c,1);}`);
var water=P(`in vec2 a;out vec2 v;void main(){v=vec2(a.x,mix(-1.,uShift,a.y*.5+.5));gl_Position=vec4(v,.95,1);}`,
`in vec2 v;${OUT}uniform vec3 uTop,uSunC;uniform vec4 uSun;void main(){float z=(CH-WL)*F/max(uShift-v.y,.004);float x=v.x*uA*z/F;
 float n=ns(vec2(x*.55+uT*.25,z*1.1-uT*.5))*.6+ns(vec2(x*1.7-uT*.3,z*2.6))*.4;float gl=smoothstep(.62,.86,n);
 float sp=exp(-pow((v.x-uSun.x)*(uA>1.?4.5:3.),2.))*(1.-uS.w);
 vec3 c=mix(uTop*.5,mix(uHor,uSunC,sp),gl);float A=.36+gl*(.28+.55*sp);A=mix(A,.12+gl*.2,uS.w);
 float shore=smoothstep(90.,125.,z);c=mix(c,uHor,shore*.6);A=mix(A,.5,shore*.55);o=vec4(c,A);}`);
var mount=P(`in vec2 a;in vec4 q;out vec3 w;out vec3 n;uniform float uMir;void main(){w=vec3(a.x,q.w,a.y);n=q.xyz;gl_Position=projF(vec3(a.x,WL+q.w*uMir,a.y));}`,
`in vec3 w;in vec3 n;${OUT}uniform float uMir;uniform vec3 uSunC;uniform vec4 uSun;void main(){if(w.y<.12)discard;
 float a=ns(w.xz*.55+w.y*.2),b=ns(vec2(w.x*.9+w.z*.5,w.y*.5)),d=ns(vec2(w.x*2.3+w.z,w.y*1.4)),e=ns(vec2(w.x*5.1-w.z*1.7,w.y*3.6));
 vec3 N=normalize(n+vec3(b-.5+(e-.5)*.7,.0,d-.5+(e-.5)*.5)*.5);vec3 L=normalize(vec3(uSun.x>0.?.75:-.75,.62,-.42));
 float l=clamp(dot(N,L),0.,1.);float lit=.34+.95*l;float day=uS.x+uS.y;
 vec3 rock=mix(vec3(.24,.28,.33),vec3(.46,.48,.5),d*.4+b*.25+e*.35);
 vec3 veg=uS.x*vec3(.2,.38,.17)+uS.y*vec3(.13,.36,.15)+uS.z*mix(vec3(.62,.3,.08),vec3(.34,.27,.1),a)+uS.w*vec3(.16,.24,.3);
 float tl=13.+a*9.;vec3 c=mix(veg*(.7+.5*d),rock,smoothstep(tl-5.,tl+5.,w.y+(1.-n.y)*9.));
 float line=uS.x*31.+uS.y*42.+uS.z*27.+uS.w*-6.;float sn=smoothstep(line-4.,line+7.,w.y+(a-.5)*11.+(e-.5)*5.)*smoothstep(.3,.62,N.y+.12*uS.w+(w.y-line)*.004);
 float g1=ns(vec2(w.x*1.5+w.z*.6,w.y*.34)),g2=ns(vec2(w.x*11.,w.y*8.+w.z*3.));c*=(.7+.42*smoothstep(.25,.6,g1))*(.84+.32*g2);
 c=mix(c,vec3(.86,.91,.97)*(.84+.1*e+.06*g2)*(.88+.12*smoothstep(.2,.5,g1)),sn);
 vec3 sun=mix(vec3(1.05,1.02,.95),uSunC*1.15,uS.z);sun=mix(sun,vec3(.42,.62,.72),uS.w);
 vec3 amb=mix(uHor,vec3(.45,.6,.8),.5)*(.42-.12*uS.z);float ms=mix(1.,mix(.62,1.05,smoothstep(.36,.62,ns(w.xz*vec2(.02,.012)+uT*.03))),day+uS.z*.5);c=c*(sun*l*1.02*ms+amb+.2*day);
 float fz=smoothstep(80.,340.,w.z);c=mix(c,uHor,fz*(.62-.12*uS.w)+.1*exp(-w.y*.22)*(1.-fz));
 if(uMir<0.)c=mix(c,c*.62+uHor*.06,.85);o=vec4(c,1);}`);
var pine=P(`in vec2 a;in vec4 q;out vec2 k;out vec3 t;uniform float uFar,uMir;void main(){k=a;float z=uFar>.5?q.y:q.y;float x=uFar>.5?q.x:q.x*z*uA/F;
 float h=uFar>.5?3.+2.6*fract(q.w*37.):4.6+4.6*fract(q.w*37.);float b=uFar>.5?WL+q.z*uMir:hill(vec2(x,z))-.1;
 float sway=sin(uT*.9+q.w*30.)*.012*h*a.y*a.y*(1.-uFar);t=vec3(q.w,z,uFar);vec3 p=vec3(x+a.x*h*.23+sway,b+a.y*h*(uFar>.5?uMir:1.),z);gl_Position=uFar>.5?projF(p):proj(p);}`,
`in vec2 k;in vec3 t;${OUT}uniform vec4 uSun;void main(){float ax=abs(k.x),y=k.y,s=t.x*77.;bool far=t.z>.5;bool birch=fract(s*1.7)>.74;
 float n1=ns(vec2(k.x*7.+s,y*22.)),n2=ns(vec2(k.x*26.+s*3.,y*60.)),w,lt;float side=clamp(.5+.5*sign(uSun.x)*k.x/(.5*(1.-y)+.12),0.,1.);vec3 g,c;bool tr;float sn=0.;
 if(birch){float yy=(y-.56)/.43;w=.62*sqrt(max(1.-yy*yy,0.))*(.72+.5*ns(vec2(y*9.+s,sign(k.x)*3.+s)));tr=ax<.035&&y<.7;
  float cut=n1*.6+n2*.4;float edge=smoothstep(w,w*.55,ax);bool lf=ax<w&&cut>mix(.62,.3-.12*uS.y,edge)+uS.w*.2;if(!lf&&!tr)discard;
  g=uS.x*vec3(.36,.55,.2)+uS.y*vec3(.2,.42,.14)+uS.z*mix(vec3(.9,.6,.12),vec3(.78,.36,.08),fract(s*2.3))+uS.w*vec3(.34,.4,.47);
  c=g*(.45+.65*n1+.35*n2)*(.65+.5*side)*(.75+.35*y);if(!lf)c=mix(vec3(.72,.7,.66),vec3(.2),step(.72,n2))*(.55+.4*side)*(1.-.35*uS.w);
 }else{float N=far?7.:15.;float droop=ax*(far?1.6:3.4);float tt=(1.-y)*N-droop+(n1-.5)*.9+(ns(vec2(k.x*2.2+s,y*5.))-.5)*1.1;float fr=fract(tt);
  float env=pow(max(1.-y,0.),.86);w=env*(.5+.42*fr)*(.8+.4*ns(vec2(k.x*2.5+s,y*N*.8)))*(.78+.44*n2)+.01;tr=ax<.05&&y<.12;
  if((ax>w||y<.05+.05*n2)&&!tr)discard;
  g=mix(vec3(.045,.15,.1),vec3(.09,.24,.13),fract(s*3.1));g=mix(g,g*1.25+vec3(.02,.06,0.),uS.x+uS.y);g=mix(g,g*vec3(1.15,.86,.66),uS.z);g=mix(g,vec3(.055,.12,.16),uS.w);
  c=g*(.42+.5*fr+.5*n2)*(.62+.75*side*(1.-uS.w*.6));if(tr&&(ax>w*.9||y<.06))c=vec3(.13,.09,.07);
  sn=uSnow*smoothstep(.45,.75,fr*.7+n2*.45)*step(.07,y);c=mix(c,mix(vec3(.42,.55,.74),vec3(.86,.93,1.),side),sn*.85);}
 c=mix(c,uHor,far?.18+.45*smoothstep(90.,260.,t.y):.08);o=vec4(c,1);}`);
var cabin=P(`in vec2 a;out vec2 k;void main(){k=a*vec2(.5,1.)+vec2(.5,0.);float z=20.4;float x=mix(-.36,.3,step(1.,uA))*z*uA/F;gl_Position=proj(vec3(x+a.x*1.65,hill(vec2(x,z))-.08+a.y*3.,z));}`,
`in vec2 k;${OUT}float bx(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return step(max(d.x,d.y),0.);}
void main(){float ax=abs(k.x-.5);float rf=.86-ax*.92;float wall=step(ax,.37)*step(k.y,rf-.03);float roof=step(ax,.48)*step(k.y,rf+.05+.012*ns(vec2(k.x*60.,1.)))*step(rf-.05,k.y);
 float ch=bx(k,vec2(.7,.8),vec2(.045,.13));if(wall+roof+ch<.5)discard;float nt=uS.z*.8+uS.w;
 vec3 red=vec3(.6,.1,.07)*(.86+.14*step(.12,fract(k.x*17.)))*(1.-nt*.5);vec3 wh=vec3(.94,.93,.88)*(1.-nt*.4);vec3 c=ch>.5?vec3(.35,.33,.33):red;
 if(wall>.5){c=red;if(ax>.345)c=wh;
  float fr=bx(k,vec2(.29,.3),vec2(.085,.115))+bx(k,vec2(.71,.3),vec2(.085,.115))+bx(k,vec2(.5,.6),vec2(.06,.075));if(fr>.5)c=wh;
  float gw=bx(k,vec2(.29,.3),vec2(.065,.093))+bx(k,vec2(.71,.3),vec2(.065,.093))+bx(k,vec2(.5,.6),vec2(.043,.056));
  if(gw>.5){c=mix(vec3(.2,.32,.4),vec3(1.,.76,.32),nt);if(abs(fract((k.x-.29)/.42+.5)-.5)<.015||abs(k.y-.31)<.009)c=wh;}
  if(bx(k,vec2(.5,.2),vec2(.075,.22))>.5)c=wh;if(bx(k,vec2(.5,.19),vec2(.057,.2))>.5)c=vec3(.12,.2,.17);}
 if(roof>.5)c=mix(mix(vec3(.2,.42,.14),vec3(.42,.34,.12),uS.z)*(.75+.5*ns(k*vec2(70.,40.))),vec3(.9,.95,1.),uSnow)*(1.-.25*nt*(1.-uSnow));
 o=vec4(mix(c,uHor,.08),1);}`);
var beast=P(`in vec2 a;out vec2 k;out vec2 q;uniform vec4 uP;uniform vec4 uU;void main(){float z=uP.y;k=vec2(uU.x+(a.x*uU.z*.5+.5)/8.,(uU.y+1.-a.y)/5.);q=a;vec3 b=vec3(uP.x+a.x*uP.z*.5,hill(uP.xy)+snowH(uP.xy)*.55+(a.y-.06)*uP.z,z);if(uU.w>.5)b=vec3(uP.x+a.x*uP.z*.46,hill(uP.xy)+snowH(uP.xy)*.8+.03+(a.y-.5)*uP.z*.13,z);gl_Position=proj(b);}`,
`in vec2 k;in vec2 q;${OUT}uniform sampler2D uTex;uniform vec4 uP;uniform vec4 uU;void main(){if(uU.w>.5){float d=length(vec2(q.x,q.y*2.-1.));o=vec4(vec3(.02,.05,.09)*.4,1.)*smoothstep(1.,.1,d)*.42*uP.w;return;}vec4 c=texture(uTex,k);if(c.a<.02)discard;vec3 l=mix(vec3(1.05),vec3(1.,.74,.58),uS.z);l=mix(l,vec3(.93,.95,1.02),uS.w);c.rgb=mix(c.rgb*l,uHor*c.a,.07);c.rgb*=mix(.68,1.12,smoothstep(.12,.72,q.y))*(.86+.28*ns(k*vec2(700.,420.)));o=c*uP.w;}`);
var bird=P(`in vec2 a;in vec4 q;uniform float uFl;out float sh;void main(){float x=a.x,ax=abs(x);float f=sin(uT*mix(7.,1.1,uFl)+q.w*9.)*mix(.55,.13,uFl)+.16;
 float ch=ax<.09?mix(.52,.27,ax/.09):.27*(1.-ax*ax*.55)+.05*sin(ax*9.);float b=a.y*ch-(ax>.5?(ax-.5)*.22:0.);
 vec2 p=vec2(x*.92+b*.75,f*(ax-.25*ax*ax)+b*.34);sh=a.y;gl_Position=vec4(q.x+p.x*q.z/uA,q.y+p.y*q.z,-.2,1);}`,
`in float sh;${OUT}uniform float uFl,uAl;void main(){o=vec4(mix(vec3(.13,.12,.14),uHor*.5,.25),uAl);}`);
var duck=P(`in vec2 a;out vec2 k;uniform vec4 uP;uniform vec4 uU;void main(){k=vec2(a.x*1.9,a.y*2.-.95);gl_Position=vec4(uP.x+k.x*uP.z*uU.x/uA,uP.y+k.y*uP.z,-.2,1);}`,
`in vec2 k;${OUT}uniform vec4 uP;uniform vec4 uU;
float el(vec2 p,vec2 r){return (length(p/r)-1.)*min(r.x,r.y);}
float cp(vec2 p,vec2 a,vec2 b,float r){p-=a;b-=a;return length(p-b*clamp(dot(p,b)/dot(b,b),0.,1.))-r;}
vec4 dk(vec2 p){float hen=uU.y,w=max(fwidth(k.x),.004)*1.2;
 float body=min(el(p-vec2(-.02,.15),vec2(.66,.27)),cp(p,vec2(-.45,.24),vec2(-.8,.4),.055)),neck=cp(p,vec2(.42,.22),vec2(.52,.6),.115),head=el(p-vec2(.56,.68),vec2(.175,.15)),bill=el(p-vec2(.79,.645),vec2(.13,.042));
 float mt=ns(p*vec2(16.,30.));
 vec3 c=mix(vec3(.74,.73,.7)*(.9+.16*mt),vec3(.34,.18,.1),smoothstep(.22,.36,p.x));c=mix(c,vec3(.06,.06,.07),smoothstep(-.46,-.54,p.x));c=mix(c,vec3(.9),smoothstep(-.62,-.68,p.x));
 c=mix(c,vec3(.4,.34,.29)*(.8+.4*mt),smoothstep(w,-w,el(p-vec2(-.14,.27),vec2(.42,.13))));
 vec3 hc=mix(vec3(.02,.2,.13),vec3(.1,.46,.26),smoothstep(.55,.8,p.y));hc=mix(hc,vec3(.95),smoothstep(.02,.0,abs(p.y-.44)-.018));hc=mix(hc,vec3(.34,.18,.1),smoothstep(.42,.39,p.y));
 vec3 hb=mix(vec3(.33,.22,.13),vec3(.66,.5,.32),mt);c=mix(c,hb,hen);hc=mix(hc,mix(hb,vec3(.5,.37,.24),.5),hen);
 float hd=min(neck,head);c=mix(c,hc,smoothstep(w,-w,hd));c=mix(c,mix(vec3(.93,.74,.2),vec3(.78,.44,.16),hen),smoothstep(w,-w,bill)*step(0.,hd));
 c=mix(c,vec3(.02),smoothstep(.028+w,.028-w,length(p-vec2(.61,.71))));
 c*=mix(.62,1.12,smoothstep(0.,.5,p.y));return vec4(c,smoothstep(w,-w,min(min(body,hd),bill)));}
void main(){vec4 d=vec4(0);float t=uT+uU.z*7.;
 if(k.y>0.)d=dk(k);
 else{vec2 p=vec2(k.x+sin(k.y*34.+t*2.6)*.035*(1.-k.y),-k.y*1.15);d=dk(p);d.rgb=mix(d.rgb,uHor,.25)*.7;d.a*=.5*smoothstep(-.8,0.,k.y);}
 float r=length(vec2(k.x*.55+.12,k.y*3.2)),rp=smoothstep(.55,1.,sin(r*15.-t*2.4))*smoothstep(1.,.35,r)*smoothstep(.02,-.04,k.y)*.3;
 vec3 l=mix(vec3(1.02),vec3(1.05,.8,.62),uS.z);d.rgb=mix(d.rgb*l,uHor,.07);
 o=vec4(mix(vec3(1.),d.rgb,step(rp,d.a)),max(d.a,rp)*uP.w);}`);
var land=P(`in vec2 a;out vec2 w;out float hh;void main(){float z=zAt(a.y);vec2 p=vec2(a.x*(.35+.65*abs(a.x))*(z*uA/F*1.15+.6),z);w=p;hh=snowH(p);gl_Position=proj(vec3(p.x,hill(p)+hh,z));}`,
`in vec2 w;in float hh;${OUT}void main(){vec3 c=grass(w,.22,.5);
 float e=.06*(1.+w.y*.12);float dx=snowH(w+vec2(e,0))-snowH(w-vec2(e,0)),dz=snowH(w+vec2(0,e))-snowH(w-vec2(0,e));
 float l=clamp(.72-dx/e*.42-dz/e*.16,0.,1.);vec3 sn=mix(vec3(.36,.5,.7),vec3(.95,.97,1.),l);
 sn+=step(.9965,h1(floor(w*90.)))*.35*exp(-w.y*.15);
 float pt=path(w);vec3 as=vec3(.1,.115,.14)*(.8+.4*ns(w*22.))+uHor*.12;
 c=mix(c,sn,smoothstep(.05,.3,uSnow+ns(w*3.)*.25*uSnow));c=mix(c,as,pt*step(.02,uSnow));
 float r=log(w.y/N0)/log(NF),d=uPlow*1.05-.01-r;c+=vec3(1.,.86,.55)*.45*exp(-d*d*1400.)*step(.001,uPlow)*step(uPlow,.97)*smoothstep(1.5,1.2,abs(w.x-.35*sin(w.y*.12)));
 c*=cs(w)*(.94+.12*ns(w*9.));o=vec4(fog(c,w.y),1);}`);
var blade=P(`in vec2 a;in vec4 q;out vec3 c;void main(){float z=zAt(q.y);vec2 p=vec2(q.x*(z*uA/F*1.12+.5),z);
 vec2 m=mow(p);float tall=mix(.1,.74,uGrow)*(.6+.7*q.z)*(.8+.4*ns(p*.7));float H0=mix(tall,.2*(.8+.4*q.z),m.x);
 H0=max(H0-snowH(p)*.95,0.)*(1.-path(p)*step(.02,uSnow));
 float wd=(.011+.0034*z)*(1.-a.y*.92)*step(.005,H0);
 float wind=sin(uT*1.3+p.x*.55+p.y*.4)*.5+ns(p*.5+uT*vec2(.55,.2))-.5;
 float s=side(p.x)*2.-1.;float bend=(wind*.34+(q.w-.5)*.6)*H0*a.y*a.y;
 vec3 b=vec3(p.x+a.x*wd+bend,hill(p)+a.y*H0,p.y+m.x*s*.12*a.y);
 c=grass(p,.12+a.y*.88,q.w)*(.82+.36*q.z);c+=vec3(.8,1.,.3)*m.y*a.y*.45;
 c+=uHor*.16*a.y*max(wind,0.);c*=cs(p);c=fog(c,z);gl_Position=proj(b);}`,`in vec3 c;${OUT}void main(){o=vec4(c,1);}`);
var bloom=P(`in vec4 q;out vec3 c;void main(){float z=zAt(q.y*.8);vec2 p=vec2(q.x*(z*uA/F*1.12+.5),z);vec2 m=mow(p);
 float on=smoothstep(q.z*.6,q.z*.6+.35,uGrow)*(1.-m.x)*(1.-uS.z)*(1.-uS.w);float w=sin(uT*1.3+p.x*.55+p.y*.4)*.05;
 c=q.w<.4?vec3(1.,.97,.9):q.w<.72?vec3(1.,.72,.78):vec3(1.,.84,.3);c=fog(c,z);
 gl_Position=proj(vec3(p.x+w,hill(p)+mix(.1,.74,uGrow)*(.75+.5*q.z),z));gl_PointSize=on*uSz*(.055+.03*q.z)*F/z;}`.replace('in vec4 q;','in vec4 q;uniform float uSz;'),
 `in vec3 c;${OUT}void main(){vec2 p=gl_PointCoord-.5;float a=atan(p.y,p.x),r=length(p);if(r>.34+.15*cos(a*5.))discard;o=vec4(mix(vec3(1.,.8,.25),c,smoothstep(.09,.13,r)),1);}`);
var leaf=P(`in vec2 a;in vec4 q;out vec3 c;out vec2 k;uniform float uLift;void main(){float z=zAt(q.y*.86+.02);
 float lt=clamp((uFall*1.5-q.z)/.5,0.,1.);float e=lt*lt*(3.-2.*lt);
 float sw=mix(-1.4,1.75,uSweep);float u=q.x;float push=step(u,sw)*step(.001,uSweep);u=max(u,sw-.02+fract(q.w*91.7)*.13);
 vec2 p=vec2(u*(z*uA/F*1.05+.4)+(1.-e)*sin(q.w*40.+lt*9.)*1.2,z);
 float y=hill(p)+mix(5.4,.17,e)+push*fract(q.w*57.3)*q.z*.8*step(uSweep,.98);
 float ang=q.w*6.28+(1.-e)*uT*1.6+lt*7.;float tl=mix(1.,.55,e)*(.76+.24*sin(ang*1.7+q.z*6.));
 vec2 s=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*a;float sz=(.085+.06*q.z)*(1.+z*.02);
 k=a;vec3 A=vec3(.93,.36,.08),B=vec3(.98,.68,.14),C=vec3(.62,.13,.07);c=q.w<.45?mix(A,B,q.z):q.w<.75?mix(C,A,q.z):mix(B,vec3(.75,.5,.16),q.z);c*=.75+.4*abs(tl);
 c=fog(c,z*.7);float vis=step(.001,lt)*step(.0,uS.z-.001);gl_Position=vis>.5?proj(vec3(p.x+s.x*sz,y+s.y*sz*tl,z)):vec4(2,2,2,1);}`,
 `in vec3 c;in vec2 k;${OUT}void main(){float w=.62*(1.-k.y*k.y)*(.75+.25*cos(k.y*9.));if(abs(k.x)>w)discard;o=vec4(c*(abs(k.x)<.06?.7:1.),1);}`);
var dust=P(`in vec4 q;out vec4 c;uniform float uSz;uniform vec2 uD;void main(){float z=2.+q.z*q.z*20.;float r=z*uA/F*1.1;
 float x=mod(q.x*r+uD.x*(.5+q.w)+sin(uT*.8+q.w*30.)*.25+r,2.*r)-r;float y=mod(q.y*6.5-uD.y*(.6+.7*q.w),6.5);
 c=vec4(1.,.8,.84,.85)*uS.x+vec4(1.,.92,.5,.5*step(.6,q.w))*uS.y+vec4(1.,.7,.3,.0)*uS.z+vec4(1.,1.,1.,.92)*uS.w;
 float s=.045*uS.x+.03*uS.y+.055*uS.w+.0001;gl_Position=proj(vec3(x,y,z));gl_PointSize=min(uSz*s*(.5+q.w)*F/z,uSz*.03);}`,
 `in vec4 c;${OUT}void main(){float r=length(gl_PointCoord-.5);o=vec4(c.rgb,c.a*smoothstep(.5,.15,r));}`);

var sd=7;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
function buf(d,t){var b=g.createBuffer();g.bindBuffer(t||g.ARRAY_BUFFER,b);g.bufferData(t||g.ARRAY_BUFFER,d,g.STATIC_DRAW);return b}
function vao(sh,inst,div){var v=g.createVertexArray();g.bindVertexArray(v);if(sh){buf(new Float32Array(sh));g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)}
 if(inst){v.b=buf(inst);g.enableVertexAttribArray(1);g.vertexAttribPointer(1,4,g.FLOAT,false,0,0);if(div)g.vertexAttribDivisor(1,1)}g.bindVertexArray(null);return v}
function rnd(n){var a=new Float32Array(n*4);for(var i=0;i<n*4;i+=4){a[i]=R()*2-1;a[i+1]=R();a[i+2]=R();a[i+3]=R()}return a}
var nB=small?26000:64000,nF=small?500:1200,nL=small?1500:3600,nD=small?260:620;
var vS=vao([-1,-1,3,-1,-1,3]),vB=vao([-1,0,1,0,-1,.4,1,.4,-1,.75,1,.75,0,1],rnd(nB),1),vF=vao(null,rnd(nF)),vL=vao([-1,-1,1,-1,-1,1,1,1],rnd(nL),1),vD=vao(null,rnd(nD));
var GX=small?70:130,GZ=small?80:120,gv=[],gi=[];for(var j=0;j<=GZ;j++)for(var i=0;i<=GX;i++)gv.push(i/GX*2-1,j/GZ*1.2-.2);
for(j=0;j<GZ;j++)for(i=0;i<GX;i++){var n=j*(GX+1)+i;gi.push(n,n+1,n+GX+1,n+1,n+GX+2,n+GX+1)}
var vG=vao(gv);g.bindVertexArray(vG);buf(new Uint16Array(gi),g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);

// far range: a real height field with a fjord cut through it
function hs(x,y){var v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)}
function vn(x,y){var i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function ss(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
function mh(x,z){var c=16*Math.sin((z-110)*.018),d=Math.abs(x-c)-(11+5*Math.sin(z*.05)),e=ss(0,44,d)*ss(104-Math.min(24,Math.abs(x)*.16),150,z);
 e=Math.max(e,ss(225,290,z)*.95);if(e<=0)return 0;var n=0,A=.5,q=.017,w=1;for(var o=0;o<6;o++){var t=1-Math.abs(2*vn(x*q+o*17.3+4,z*q+o*9.1)-1);t*=t;n+=t*A*w;w=Math.min(1,t*1.6);A*=.5;q*=2.07}
 return e*(6+70*Math.pow(n,1.15))*(1+.35*ss(200,300,z))}
var MX=small?170:300,MZ=small?70:100,mv=[],mn=[],mi=[];
for(j=0;j<=MZ;j++)for(i=0;i<=MX;i++){var u=i/MX*2-1,z=78+Math.pow(j/MZ,1.25)*250,x=(u*.45+u*u*u*.55)*(small?150:z*1.75);
 var y=mh(x,z),e=.9,nx=mh(x-e,z)-mh(x+e,z),nz=mh(x,z-e)-mh(x,z+e),l=Math.hypot(nx,2*e,nz);mv.push(x,z);mn.push(nx/l,2*e/l,nz/l,y)}
for(j=0;j<MZ;j++)for(i=0;i<MX;i++){n=j*(MX+1)+i;mi.push(n,n+1,n+MX+1,n+1,n+MX+2,n+MX+1)}
var vM=vao(mv,new Float32Array(mn));g.bindVertexArray(vM);buf(new Uint16Array(mi),g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);
var ft=[],nt=[];for(i=0;i<9000&&ft.length<(small?1600:5200);i++){x=(R()*2-1)*(small?75:210);z=88+R()*R()*130;y=mh(x,z);if(y>.4&&y<15*R()+2)ft.push([x,z,y,R()])}
for(i=0;i<(small?34:74);i++){var sg=i%2?1:-1,rx=.5+Math.pow(R(),.8)*.72;z=16.5+R()*8;if(rx<.68)z=Math.max(z,21.6);if(rx<.62)z=Math.max(z,20);nt.push([sg*rx,z,0,R()])}
function far(a,b){return b[1]-a[1]}ft.sort(far);nt.sort(far);function flat(a){return new Float32Array([].concat.apply([],a))}
var TQ=[-1,0,1,0,-1,1,1,1],vT=vao(TQ,flat(ft),1),vN=vao(TQ,flat(nt),1),vQ=vao(TQ),vQ2=vao([-1,-1,1,-1,-1,1,1,1]);
var wg=[];for(i=-8;i<=8;i++)wg.push(i/8,-1,i/8,1);var gs=[];for(i=0;i<11;i++){var m=Math.ceil(i/2),q=i%2?1:-1;gs.push([m*.075*q,-m*.034+(R()-.5)*.01,.034,R()])}
var vE=vao(wg,new Float32Array([0,0,.1,.3,.34,.13,.055,.7]),1),vW=vao(wg,flat(gs),1),geese=flat(gs);

// wildlife: drawn once into a sheet, 8 poses each (6 walking, 1 standing, 1 grazing)
var K=[{c:'#8a4a26',d:'#5e3018',b:'#c79a70',L:.4,B:.36,D:.125,n:1.05,N:.25,h:.15,a:'stag',m:'#5b2f1a'},
 {c:'#a8683a',d:'#744322',b:'#dcb68c',L:.42,B:.32,D:.105,n:1.05,N:.24,h:.13},
 {c:'#4b372b',d:'#30231c',b:'#6d5442',L:.45,B:.37,D:.16,n:.55,N:.18,h:.2,a:'moose',m:'#3a2a20',lg:'#a08c78'},
 {c:'#857868',d:'#5a5046',b:'#efe9df',L:.34,B:.37,D:.13,n:.6,N:.21,h:.15,a:'rein',m:'#f1ece2'},
 {c:'#cf5f1d',d:'#8d3a10',b:'#f6e7d3',L:.2,B:.34,D:.085,n:.55,N:.13,h:.13,a:'fox',m:'#f6e7d3',lg:'#2b1a14'}];
var sc=document.createElement('canvas');sc.width=2048;sc.height=1280;var X=sc.getContext('2d');
function pose(k,ph,md){var L=k.L,B=k.B,D=k.D,by=L+D*.75,fox=k.a==='fox';X.lineCap=X.lineJoin='round';
 function ln(p,w,c){X.strokeStyle=c;for(var i=1;i<p.length;i++){X.lineWidth=w[i-1];X.beginPath();X.moveTo(p[i-1][0],p[i-1][1]);X.lineTo(p[i][0],p[i][1]);X.stroke()}}
 function el(x,y,a,b,r,c){X.fillStyle=c;X.beginPath();X.ellipse(x,y,a,b,r,0,7);X.fill()}
 function leg(x,off,back,c,c2){var A=md?0:Math.sin(ph+off)*.36,lift=md?0:Math.max(0,Math.cos(ph+off))*.55,top=by-D*.3,l1=(top)*.5,l2=top*.5;
  var kx=x+Math.sin(A+(back?-.12:.04))*l1,ky=top-Math.cos(A)*l1,a2=A-lift+(back?.14:-.03),fx=kx+Math.sin(a2)*l2,fy=Math.max(.006,ky-Math.cos(a2)*l2);
  X.fillStyle=c;X.beginPath();var t=back?D*.62:D*.46;X.moveTo(x-t,by);X.quadraticCurveTo(x-t*.8,top-l1*.4,kx-.017,ky);X.lineTo(kx+.017,ky);X.quadraticCurveTo(x+t*.7,top-l1*.4,x+t,by);X.fill();
  ln([[kx,ky],[fx,fy]],[fox?.022:.027],c2);ln([[fx,fy],[fx+.012,fy]],[.03],'#1c1512')}
 el(0,.004,B*.75,.018,0,'rgba(0,0,0,.28)');var lc=k.lg||k.c,ld=k.lg?k.d:k.d;
 leg(-B*.4,Math.PI*.5+.4,1,k.d,ld);leg(B*.36,Math.PI*1.5+.4,0,k.d,ld);
 var g2=X.createLinearGradient(0,by+D,0,by-D);g2.addColorStop(0,k.c);g2.addColorStop(.55,k.c);g2.addColorStop(1,k.a==='moose'?k.d:k.b);
 var hump=k.a==='moose'?.05:k.a==='rein'?.015:0;
 if(fox){X.fillStyle=k.c;X.beginPath();X.moveTo(-B*.48,by+.03);X.quadraticCurveTo(-B*.85,by+.07,-B*1.22,by-.05);X.quadraticCurveTo(-B*.95,by-.1,-B*.48,by-.03);X.fill();el(-B*1.14,by-.035,.045,.024,.5,k.b)}
 // neck and head
 var na=md===2?-.75:k.n+(md?.08:Math.sin(ph*2)*.03),sx=B*.4,sy=by+D*.35,nx=sx+Math.cos(na)*k.N*(md===2?1.45:1),ny=sy+Math.sin(na)*k.N*(md===2?1.45:1),ha=md===2?-1.05:(k.a==='moose'?-.42:-.3),px=Math.cos(na+1.57),py=Math.sin(na+1.57);
 function neck(c,q){X.fillStyle=c;X.beginPath();X.moveTo(sx-B*.22+px*D*.3,sy+D*.45+hump);X.quadraticCurveTo(sx+(nx-sx)*.4+px*D*.55,sy+(ny-sy)*.4+py*D*.55,nx+px*.045,ny+py*.045);X.lineTo(nx-px*.045,ny-py*.045);X.quadraticCurveTo(sx+(nx-sx)*.4-px*D*q,sy+(ny-sy)*.4-py*D*q,sx+B*.1,by-D*.6);X.fill()}
 // body
 X.fillStyle=g2;X.beginPath();X.moveTo(-B*.54,by);X.bezierCurveTo(-B*.58,by+D*.95,-B*.3,by+D*.95,0,by+D*.78);X.bezierCurveTo(B*.2,by+D*.8+hump,B*.34,by+D*.95+hump*1.3,B*.46,by+D*.55);X.bezierCurveTo(B*.6,by+D*.1,B*.5,by-D*.75,B*.3,by-D*.85);X.bezierCurveTo(0,by-D*.95,-B*.2,by-D*.6,-B*.36,by-D*.62);X.bezierCurveTo(-B*.5,by-D*.5,-B*.54,by-D*.3,-B*.54,by);X.fill();
 neck(k.a==='stag'||k.a==='rein'?k.m:k.c,k.a==='stag'||k.a==='rein'?.85:.5);
 if(!fox)el(-B*.55,by+D*.3,.018,.045,.25,k.a==='moose'?k.d:k.b);
 leg(-B*.4,Math.PI*1.5,1,k.c,lc);leg(B*.36,Math.PI*.5,0,k.c,lc);
 X.save();X.translate(nx,ny);X.rotate(ha);var h=k.h,mo=k.a==='moose';
 function ant(dx,c){X.save();X.translate(dx,.03);X.rotate(-ha);
  if(k.a==='stag'){ln([[0,0],[-.05,.09],[-.045,.19],[.01,.27]],[.017,.014,.011],c);ln([[-.02,.035],[.055,.085]],[.011],c);ln([[-.05,.1],[.035,.155]],[.01],c);ln([[-.045,.19],[-.085,.265]],[.01],c);ln([[-.03,.22],[-.02,.29]],[.009],c)}
  if(k.a==='rein'){ln([[0,0],[-.085,.075],[-.095,.18],[-.02,.28],[.035,.3]],[.015,.013,.012,.01],c);ln([[-.01,.01],[.075,.055],[.1,.095]],[.011,.013],c);ln([[-.095,.17],[-.14,.2]],[.009],c);ln([[-.05,.24],[-.07,.31]],[.009],c);ln([[-.02,.28],[-.015,.34]],[.009],c)}
  if(mo){X.fillStyle=c;X.beginPath();X.moveTo(0,0);X.lineTo(-.05,.035);X.quadraticCurveTo(-.15,.05,-.2,.13);X.lineTo(-.165,.125);X.lineTo(-.17,.18);X.lineTo(-.13,.15);X.lineTo(-.115,.205);X.lineTo(-.085,.155);X.lineTo(-.05,.195);X.lineTo(-.045,.13);X.lineTo(.0,.15);X.quadraticCurveTo(-.03,.07,.01,.02);X.fill()}X.restore()}
 if(k.a&&!fox)ant(.012,'#6d543a');
 X.fillStyle=k.c;X.beginPath();X.moveTo(-.05,.0);X.quadraticCurveTo(-.03,.062,.03,.05);X.lineTo(h*.75,mo?.034:.014);X.quadraticCurveTo(h*1.08,mo?.035:.01,h*1.06,mo?-.03:-.016);X.quadraticCurveTo(h*1.02,mo?-.06:-.035,h*.75,-.036);X.quadraticCurveTo(.02,-.06,-.045,-.045);X.fill();
 if(fox||k.a==='rein'||!k.a)el(h*.72,-.022,h*.3,.014,.05,k.b);
 if(mo){X.fillStyle=k.d;X.beginPath();X.moveTo(.0,-.05);X.quadraticCurveTo(.02,-.12,.035,-.13);X.quadraticCurveTo(.05,-.09,.05,-.045);X.fill()}
 el(h*1.04,-.006,.013,.012,0,'#17110f');el(.04,.018,.0085,.0085,0,'#120d0b');
 if(fox){X.fillStyle=k.c;X.beginPath();X.moveTo(-.035,.03);X.lineTo(-.02,.105);X.lineTo(.022,.045);X.fill();X.fillStyle='#2b1a14';X.beginPath();X.moveTo(-.026,.075);X.lineTo(-.02,.105);X.lineTo(-.003,.08);X.fill()}
 else el(-.045,.052,.046,.018,-.5-ha*.5+3.14,k.d);
 if(k.a&&!fox)ant(-.012,'#a98a62');X.restore()}
K.forEach(function(k,r){for(var i=0;i<8;i++){X.save();X.beginPath();X.rect(i*256,r*256,256,256);X.clip();X.translate(i*256+(k.a==='fox'?136:116),r*256+256*.94);X.scale(238,-238);pose(k,i/6*Math.PI*2,i===6?1:i===7?2:0);X.restore()}});
var tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,sc);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
//       sheet row, season, distance, size, start, speed, walk seconds, rest seconds
var Z=[[1,0,13.5,2.5,.05,.42,5,5],[1,0,12.8,1.5,.3,.46,4.5,4],[2,1,15.5,3.9,.12,.4,7,5],[0,2,14.5,3.3,.1,.42,6,5],[4,2,10.5,1.35,-.35,.95,4,3],[3,3,14.5,2.7,.42,.4,5,6],[3,3,16.5,2.7,-.5,.4,7,4],[3,3,13,2.4,.72,.42,4,7],[4,3,9.2,1.5,.3,.9,5,3]]
 .map(function(a){return{r:a[0],s:a[1],z:a[2],h:a[3],x:a[4],v:a[5],w:a[6],i:a[7],d:R()<.5?-1:1,t:a[6]+R()*2,p:R()*6}});

//          top of sky        horizon          sun colour       x    y    size  strength
var C=[[[.2,.52,.78],[.84,.93,.95],[1,.96,.80],[.55,.34,.1,1]],
       [[.07,.43,.82],[.72,.9,.97],[1,.95,.62],[.86,.70,.1,1]],
       [[.17,.07,.2],[1,.56,.3],[1,.72,.34],[.42,.08,.2,1]],
       [[.015,.04,.11],[.30,.45,.62],[.6,.85,.9],[.6,.3,.1,0]]];
function lerp(a,b,t){return a.map(function(x,i){return x+(b[i]-x)*t})}
function cl(x){return x<0?0:x>1?1:x}function sm(a,b,x){x=cl((x-a)/(b-a));return x*x*(3-2*x)}
var dx=0,dy=0,last=0,res=small?1.5:1.5,slow=0,frames=0;
// Ducks: x, distance down the water (0 far shore, 1 near), size, heading, hen. They leave in late fall.
var WB=.13,DK=[[-.3,.78,1,1,0],[-.39,.86,.94,1,1],[-.17,.5,.8,-1,0],[-.09,.56,.76,-1,1],[-.45,.4,.7,1,1],[.15,.62,.84,-1,0]],away=0,home=1;
// s: 0-1 spring, 1-2 summer, 2-3 fall, 3-4 winter
function draw(s,now){
 var dt=Math.min((now-last)/1000,.05);last=now;
 if(++frames>20){slow=slow*.95+(dt>.03?.05:0);if(slow>.6&&res>.8){res=Math.max(.75,res-.25);slow=0}}
 var k=Math.min(devicePixelRatio||1,res),w=Math.round(cv.clientWidth*k),h=Math.round(cv.clientHeight*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 var b1=sm(.86,1.14,s),b2=sm(1.88,2.12,s),b3=sm(2.9,3.14,s);
 var S=[1-b1,b1-b2,b2-b3,b3],i=Math.min(2,b3>0?2:b2>0?1:0),t=[b1,b2,b3][i],c=C[i].map(function(x,j){return lerp(x,C[i+1][j],t)});
 dx+=dt*(S[0]*.5+S[1]*.15+S[3]*.35);dy+=dt*(S[0]*.35-S[1]*.12+S[3]*1.1);
 var U={uA:w/h,uT:now/1000,uGrow:.12+.88*sm(-.1,.95,s),uMow:cl((s-1.08)/.74),uFall:cl((s-1.92)/.6),uSweep:cl((s-2.5)/.42),uSnow:sm(2.95,3.32,s),uPlow:cl((s-3.36)/.5),uShift:w<h?-.12:-.06,uSz:h*.5};
 g.viewport(0,0,w,h);g.enable(g.DEPTH_TEST);g.depthMask(true);g.clear(g.DEPTH_BUFFER_BIT);
 function use(P){g.useProgram(P.p);for(var n in U)if(P.u[n])g.uniform1f(P.u[n],U[n]);var u=P.u;if(u.uS)g.uniform4fv(u.uS,S);if(u.uHor)g.uniform3fv(u.uHor,c[1]);if(u.uTop)g.uniform3fv(u.uTop,c[0]);if(u.uSunC)g.uniform3fv(u.uSunC,c[2]);if(u.uSun)g.uniform4fv(u.uSun,w<h?[c[3][0]*.95,Math.min(c[3][1],.3),c[3][2]*.8,c[3][3]]:c[3]);if(u.uD)g.uniform2f(u.uD,dx,dy);return u}
 var u,A=w/h;function mir(v){[mount,pine].forEach(function(P){g.useProgram(P.p);g.uniform1f(P.u.uMir,v)})}
 function range(){use(mount);g.bindVertexArray(vM);g.drawElements(g.TRIANGLES,mi.length,g.UNSIGNED_SHORT,0);
  u=use(pine);g.uniform1f(u.uFar,1);g.bindVertexArray(vT);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,ft.length)}
 g.depthMask(false);g.disable(g.DEPTH_TEST);use(sky);g.bindVertexArray(vS);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);g.depthMask(true);
 mir(-1);range();g.clear(g.DEPTH_BUFFER_BIT);
 g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);use(water);g.bindVertexArray(vQ2);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.disable(g.BLEND);g.depthMask(true);
 mir(1);range();
 if(s>2.42)away+=dt;else if(away>0){away=0;home=0}
 home=Math.min(1,home+dt*.8);var fly=[],T0=now/1000,ph=A<1;
 var da=home*(1-b3);if(da>.01){u=use(duck);g.bindVertexArray(vQ);g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.disable(g.DEPTH_TEST);
  DK.forEach(function(d,n){var sz=(ph?.034:.05)*d[2],x=(ph?d[0]*1.7+.25:d[0])+.035*Math.sin(T0*.11+n*2.1),y=U.uShift-.02-d[1]*WB+.0022*Math.sin(T0*1.5+n*1.9),f=(away-n*.22)/2.6;
   if(f<=0){g.uniform4f(u.uP,x,y,sz,da);g.uniform4f(u.uU,d[3],d[4],n*.37,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
   else if(f<1)fly.push(x+f*(.25+f*1.1)*(ph?.9:.55),y+sz+f*(.45+.75*f),sz*2.1*(1+f*.35),n*.31)});
  g.disable(g.BLEND);g.depthMask(true);g.enable(g.DEPTH_TEST)}
 use(land);g.bindVertexArray(vG);g.drawElements(g.TRIANGLES,gi.length,g.UNSIGNED_SHORT,0);
 u=use(pine);g.uniform1f(u.uFar,0);g.bindVertexArray(vN);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,nt.length);
 use(cabin);g.bindVertexArray(vQ);g.drawArrays(g.TRIANGLE_STRIP,0,4);
 if(U.uSnow<1){use(blade);g.bindVertexArray(vB);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,7,nB)}
 if(s<2){use(bloom);g.bindVertexArray(vF);g.drawArrays(g.POINTS,0,nF)}
 if(S[2]>0){use(leaf);g.bindVertexArray(vL);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,nL)}
 g.enable(g.BLEND);g.depthMask(false);
 g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);u=use(beast);g.bindVertexArray(vQ);
 Z.forEach(function(b){var al=S[b.s];if(al<.01)return;b.t-=dt;if(b.t<-b.i){b.t=b.w}var go=b.t>0,hw=b.z*A/1.5,lim=.74;
  if(go){b.x+=b.d*b.v*dt/hw;b.p+=dt*b.v*2.6/(b.h*.3)*.5;if(b.x>lim)b.d=-1;else if(b.x<(A>1?-.02:-lim))b.d=1}
  var fr=go?Math.floor(b.p/(Math.PI*2)*6)%6:(b.t<-1&&b.t>-b.i+.8&&b.r!==4?7:6);
  g.uniform4f(u.uP,b.x*hw,b.z,b.h,al);g.uniform4f(u.uU,0,0,1,1);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.uniform4f(u.uU,fr/8,b.r,b.d,0);g.drawArrays(g.TRIANGLE_STRIP,0,4)});
 g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);u=use(bird);var T=now/1000,a1=(S[0]+S[1])*.9;
 if(a1>.01){g.bindVertexArray(vE);g.uniform1f(u.uFl,1);g.uniform1f(u.uAl,a1);var ex=.3+.3*Math.cos(T*.13),ey=(A>1?.62:.1)+.05*Math.sin(T*.26);
  g.bindBuffer(g.ARRAY_BUFFER,vE.b);g.bufferSubData(g.ARRAY_BUFFER,0,new Float32Array([ex,ey,.11,.3,ex+.22,ey-.1,.065,.7]));g.drawArraysInstanced(g.TRIANGLE_STRIP,0,34,2)}
 if(S[2]>.01){var gx=((T*.035+.75)%1)*3-1.5,G=geese.slice();for(var n=0;n<G.length;n+=4){G[n]=gx-Math.abs(geese[n])*.9/Math.max(A,.7);G[n+1]=.34+geese[n]*.5+geese[n+1]+.01*Math.sin(T+n)}
  g.bindVertexArray(vW);g.uniform1f(u.uFl,0);g.uniform1f(u.uAl,S[2]);g.bindBuffer(g.ARRAY_BUFFER,vW.b);g.bufferSubData(g.ARRAY_BUFFER,0,G);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,34,11)}
 if(fly.length){g.bindVertexArray(vW);g.uniform1f(u.uFl,0);g.uniform1f(u.uAl,1-b3);g.bindBuffer(g.ARRAY_BUFFER,vW.b);g.bufferSubData(g.ARRAY_BUFFER,0,new Float32Array(fly));g.drawArraysInstanced(g.TRIANGLE_STRIP,0,34,fly.length/4)}
 use(dust);g.bindVertexArray(vD);g.drawArrays(g.POINTS,0,nD);g.disable(g.BLEND);g.depthMask(true);
}
return {draw:draw};
};
