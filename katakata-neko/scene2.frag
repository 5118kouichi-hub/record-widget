precision highp float;
uniform vec2 R;uniform float P;uniform int M;
#define TAU 6.2831853
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.;a*=.5;}return s;}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float cap(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}

float pn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mod(i.y,per),b=mod(i.y+1.,per);return mix(mix(hash(vec2(i.x,a)),hash(vec2(i.x+1.,a)),f.x),mix(hash(vec2(i.x,b)),hash(vec2(i.x+1.,b)),f.x),f.y);}
#define A (TAU*P)
vec3 ax(vec3 p){return vec3(abs(p.x),p.yz);}
// 3 エッホエッホ（走るフクロウのヒナ）
float grass(vec3 p){float z=p.z-1.6*P;return .2*pow(pn(vec2(p.x*17.+z*.0,z*5.),8.),2.)+.05*pn(vec2(p.x*31.,z*20.),32.);}
vec2 owl(vec3 p){
  vec2 r=vec2((p.y-grass(p)+.05)*.45,1.);
  vec3 q=p;q.y-=.05*abs(sin(A))+.02;q.x-=.03*sin(A);if(length(q-vec3(0,.85,0))>1.3)return U(r,vec2(length(q-vec3(0,.85,0))-1.,2.));
  float fl=.028*noise(q.xy*24.+q.z*17.)+.012*noise(q.zy*50.);
  vec3 b=q-vec3(0,.86,.04);b.yz*=rot(.3);b.xy*=rot(.07*sin(A));
  vec3 h=q-vec3(.02*sin(A),1.27,-.16);h.xy*=rot(-.08*sin(A));
  float d=smin(ell(b,vec3(.29,.36,.27)),ell(h,vec3(.28,.25,.22)),.09);
  for(int i=0;i<2;i++){float s=i==0?-1.:1.,a=A+(i==0?0.:3.14159);
    vec3 hp=vec3(s*.12,.62,.04),ft=vec3(s*.12,.08+.3*max(sin(a),0.),-.36*cos(a)),kn=mix(hp,ft,.5)+vec3(0,.03,.13);
    d=smin(d,cap(q,hp,mix(hp,kn,.9),.13,.075),.05);
    float l=cap(q,kn,ft,.05,.034);vec3 t=q-ft;l=min(l,cap(t,vec3(0),vec3(0,-.02,-.15),.03,.018));l=min(l,cap(ax(t),vec3(0),vec3(.08,-.02,-.11),.028,.016));
    r=U(r,vec2(l,4.));
    vec3 w=q-vec3(s*.3,.92,.1);w.xy*=rot(s*(.45+.25*sin(2.*A)));w.yz*=rot(.55);d=smin(d,ell(w-vec3(0,-.1,0),vec3(.075,.26,.15)),.03);}
  r=U(r,vec2((d-fl)*.7,2.));
  r=U(r,vec2(cap(h,vec3(0,.0,-.22),vec3(0,-.085,-.265),.034,.016),5.));
  return r;
}
vec3 owlc(float m,vec3 p,inout float gl){gl=.03;
  if(m<1.5){float g=clamp((p.y+.05)*5.,0.,1.),z=p.z-1.6*P;return mix(vec3(.06,.16,.02),vec3(.5,.72,.16),g)*(.65+.6*pn(vec2(p.x*9.,z*10.),16.));}
  if(m<4.5&&m>3.)return vec3(.86,.68,.6);if(m>4.5)return vec3(.93,.72,.66);
  vec3 q=p;q.y-=.05*abs(sin(A))+.02;q.x-=.03*sin(A);vec3 h=q-vec3(.02*sin(A),1.27,-.16);h.xy*=rot(-.08*sin(A));
  vec3 c=mix(vec3(.93,.88,.78),vec3(.74,.6,.42),smoothstep(.45,.8,noise(q.xy*7.+q.z*5.))*.55);
  if(h.z<-.02){vec2 f=vec2(abs(h.x),h.y);float ht=length((f-vec2(.09,.02))/vec2(.145,.17));ht=min(ht,length((f-vec2(.03,-.07))/vec2(.12,.13)));
    if(ht<1.12)c=vec3(.58,.4,.24);if(ht<1.)c=vec3(.99,.96,.93);c=mix(c,vec3(.75,.55,.42),smoothstep(.05,.02,f.x)*step(f.y,.12)*step(-.02,f.y)*.7);
    float e=length((f-vec2(.105,.015))/vec2(.042,.052));if(e<1.35)c=vec3(.35,.24,.18);if(e<1.){c=vec3(.01);gl=.9;}if(length(vec2(h.x-(h.x>0.?.09:-.12),h.y-.035))<.013)c=vec3(1.6);}
  return c;}
// 4 虚無ペンギン（山へ歩いていく後ろ姿）
vec2 peng(vec3 p){
  float z=p.z+P;vec2 r=vec2((p.y-.05*pn(vec2(p.x*3.,z*3.),3.)-.012*pn(vec2(p.x*12.,z*12.),12.)+.04)*.8,1.);
  vec3 q=p;q.xy*=rot(.11*sin(A));q.x+=.03*sin(A);
  float d=smin(ell(q-vec3(0,.52,0),vec3(.31,.48,.28)),ell(q-vec3(0,.95,.02),vec3(.17,.26,.17)),.16);
  vec3 h=q-vec3(0,1.17,.03);h.xz*=rot(.95+.5*sin(A));
  d=smin(d,ell(h,vec3(.15,.145,.17)),.07);
  r=U(r,vec2(d,2.));r=U(r,vec2(cap(h,vec3(0,-.02,.12),vec3(0,-.045,.29),.045,.016),3.));
  vec3 f=ax(q);float w=.05*sin(A)*sign(q.x);
  vec3 g=q-vec3(sign(q.x)*.4,.66+w,-.02);g.xy*=rot(-sign(q.x)*.55);r=U(r,vec2(ell(g,vec3(.05,.34,.12)),4.));
  r=U(r,vec2(ell(f-vec3(.14,.05+.07*max(sin(A)*sign(q.x),0.),.06),vec3(.1,.045,.16)),3.));
  r=U(r,vec2(cap(q,vec3(0,.2,-.2),vec3(0,.05,-.4),.07,.03),4.));return r;}
vec3 pengc(float m,vec3 p,inout float gl){gl=.05;
  if(m<1.5){float z=p.z+P;vec3 c=vec3(.86,.9,.97)*(.93+.07*pn(vec2(p.x*5.,z*4.),4.));
    if(p.z<.0){float zz=fract(z)-.5,s=zz<0.?-1.:1.;float e=length(vec2(p.x-s*.13,(zz-s*.25)*.7)/vec2(.085,.09));c=mix(c,vec3(.42,.52,.72),smoothstep(1.1,.7,e));}return c;}
  if(m<2.5){gl=.2;vec3 q=p;q.xy*=rot(.11*sin(A));return q.z>.12&&q.y<.98?vec3(.95):vec3(.035,.04,.055);}
  if(m<3.5)return vec3(.78,.42,.32);gl=.15;return p.z>.0?vec3(.9):vec3(.04,.045,.06);}
// 5 盾を叩くガイコツ
float hit(){return pow(.5+.5*cos(2.*A),2.5);}
vec2 skel(vec3 p){
  float s=hit();p.y-=.03*s;p.x+=.02*s;vec2 r=vec2(1e3,2.);
  vec3 h=p-vec3(0,1.62,-.08);h.yz*=rot(-.12+.2*(1.-s));
  float d=smin(ell(h-vec3(0,.04,.03),vec3(.2,.2,.23)),box(h-vec3(0,-.1,-.08),vec3(.125,.09,.11),.05),.06);
  vec3 f=ax(h);d=max(d,-ell(f-vec3(.082,-.01,-.2),vec3(.058,.056,.1)));d=max(d,-ell(f-vec3(0,-.09,-.21),vec3(.026,.04,.08)));
  d=min(d,box(h-vec3(0,-.27-.05*(1.-s),-.07),vec3(.105,.035,.1),.03));d=min(d,cap(f,vec3(.115,-.1,.02),vec3(.095,-.26-.05*(1.-s),-.02),.025,.025));
  // 歯
  vec3 t=h-vec3(0,-.195,-.165);t.x-=clamp(floor(t.x/.036+.5),-2.,2.)*.036;d=min(d,box(t,vec3(.013,.026,.016),.007));
  d=min(d,cap(p,vec3(0,.55,.06),vec3(0,1.45,.03),.045+.012*sin(p.y*70.),.045+.012*sin(p.y*70.)));
  float k=clamp(floor((p.y-.82+p.z*.25)/.105+.5),0.,4.);float y=p.y-.82+p.z*.25-k*.105,rr=.2+.03*sin(k*.9);
  d=min(d,length(vec2(length(p.xz*vec2(1.,1.35)-vec2(0,.02))-rr,y))-.024);
  vec3 a=ax(p);d=min(d,cap(a,vec3(0,1.37,-.1),vec3(.3,1.36,-.0),.03,.035));d=min(d,cap(p,vec3(0,.85,-.17),vec3(0,1.34,-.13),.03,.035));
  d=min(d,smin(ell(a-vec3(.12,.5,.02),vec3(.14,.12,.09)),ell(p-vec3(0,.48,.03),vec3(.09,.07,.07)),.04));
  d=min(d,cap(a,vec3(.16,.44,0),vec3(.2,-.1,-.05),.045,.045));
  vec3 e=vec3(-.52,1.02,-.12),w=vec3(-.36,.95,-.42);d=min(d,min(cap(p,vec3(-.3,1.35,0),e,.036,.03),cap(p,e,w,.03,.028)));
  vec3 hd=mix(vec3(.62,1.42,-.4),vec3(.3,1.08,-.72),s),el=mix(vec3(.58,1.12,-.05),vec3(.52,1.02,-.3),s);
  d=min(d,min(cap(p,vec3(.3,1.35,0),el,.036,.03),cap(p,el,hd,.03,.028)));d=min(d,ell(p-hd,vec3(.055)));
  r=U(r,vec2(d*.85,2.));
  vec3 dir=normalize(mix(vec3(.25,.9,-.1),vec3(-.93,.2,-.12),s));vec3 v=p-hd;float al=dot(v,dir);
  r=U(r,vec2(max(cap(p,hd+dir*.1,hd+dir*.8,.04,.022),-1.),3.));r=U(r,vec2(cap(p,hd-dir*.09,hd+dir*.09,.026,.026),4.));
  vec3 c=p-vec3(-.38,.93,-.56);c.xz*=rot(.32+.08*s);c.yz*=rot(.1*s);float rad=length(c.xy);
  float sh=max(rad-.44,abs(c.z+.06-rad*rad*.25)-.028);r=U(r,vec2(sh*.8,5.));
  r=U(r,vec2(length(vec2(rad-.44,c.z-.0))-.034,3.));r=U(r,vec2(ell(c-vec3(0,0,-.07),vec3(.12,.12,.07)),3.));return r;}
vec3 skelc(float m,vec3 p,inout float gl){gl=.08;
  if(m<2.5){vec3 c=mix(vec3(.88,.82,.66),vec3(.5,.4,.26),smoothstep(.45,.8,fbm(p.xy*9.+p.z*6.))*.8);return c;}
  if(m<3.5){gl=.9;return vec3(.42,.43,.46);}if(m<4.5)return vec3(.2,.1,.05);
  vec3 c=p-vec3(-.38,.93,-.56);float b=fract(c.x*7.);return mix(vec3(.38,.2,.09),vec3(.62,.36,.16),noise(vec2(floor(c.x*7.)*9.+c.x*20.,c.y*5.)))*(smoothstep(0.,.08,b)*.75+.25);}
// 6 シックスセブン
vec2 six(vec3 p){
  float s=sin(A);vec3 q=p;q.x-=.03*s;vec2 r;vec3 f=ax(q);
  float d=smin(cap(q,vec3(0,.0,0),vec3(0,.72,0),.36,.27),cap(f,vec3(0,.8,0),vec3(.24,.76,0),.12,.12),.08);r=vec2(d,1.);
  vec3 h=q-vec3(0,1.3,-.03);h.xy*=rot(-.12*s);h.y-=.02*cos(2.*A);
  d=smin(ell(h,vec3(.3,.31,.28)),ell(h-vec3(0,-.13,-.03),vec3(.23,.2,.22)),.06);d=min(d,ell(ax(h)-vec3(.3,-.03,0),vec3(.045,.07,.05)));d=min(d,cap(q,vec3(0,.8,0),vec3(0,1.1,0),.1,.1));
  d=smin(d,ell(h-vec3(0,-.05,-.28),vec3(.035,.035,.035)),.03);r=U(r,vec2(d,2.));
  float hr=max(ell(h-vec3(0,.05,.03),vec3(.335,.32,.31)),-(h.y-.1+(h.z<0.?.0:h.z*1.2)-.03*sin(h.x*26.)));r=U(r,vec2(hr*.7,3.));
  r=U(r,vec2(length(vec2(length(q.xz)-.2,(q.y-.92)*.8))-.075,1.));
  for(int i=0;i<2;i++){float g=i==0?-1.:1.;vec3 hd=vec3(g*.66,.86+g*.17*s,-.5),el=vec3(g*.58,.5+g*.05*s,-.1);
    r=U(r,vec2(min(cap(p,vec3(g*.3,.76,0),el,.13,.115),cap(p,el,mix(el,hd,.72),.115,.1)),1.));
    float hh=cap(p,mix(el,hd,.75),hd,.06,.06);vec3 t=p-hd;hh=smin(hh,ell(t-vec3(0,0,-.05),vec3(.12,.045,.13)),.03);
    for(int j=0;j<4;j++){float x=(float(j)-1.5)*.058;hh=min(hh,cap(t,vec3(x,0,-.12),vec3(x*1.25,.035,-.27),.028,.024));}hh=min(hh,cap(t,vec3(-g*.09,0,-.03),vec3(-g*.18,.05,-.1),.032,.026));
    r=U(r,vec2(hh,2.));
    vec3 n=t-vec3(0,.42,-.05);float k;if(i==0){k=length(vec2(length(n.xy-vec2(0,-.09))-.12,n.z))-.05;k=min(k,cap(n,vec3(-.12,-.07,0),vec3(-.05,.14,0),.05,.05));k=min(k,cap(n,vec3(-.05,.14,0),vec3(.09,.22,0),.05,.05));}
    else k=min(cap(n,vec3(-.14,.2,0),vec3(.14,.2,0),.05,.05),cap(n,vec3(.14,.2,0),vec3(-.04,-.21,0),.05,.05));
    r=U(r,vec2(k,i==0?5.:6.));}
  return r;}
vec3 sixc(float m,vec3 p,inout float gl){gl=.08;float s=sin(A);
  if(m<1.5){vec3 c=vec3(.1,.3,.85);if(abs(abs(p.x-.03*s)-.05)<.011&&p.y>.62&&p.y<.86&&p.z<-.15)c=vec3(.95);if(p.y<.42&&p.y>.1&&abs(p.x)<.22&&p.z<-.2)c=vec3(.08,.24,.72);return c;}
  if(m<2.5){vec3 c=vec3(.93,.68,.5);vec3 h=p-vec3(.03*s,1.3,-.03);h.xy*=rot(-.12*s);h.y-=.02*cos(2.*A);if(h.z<-.1&&h.y>-.4&&length(h)<.42){vec2 f=vec2(abs(h.x),h.y);
      float e=length((f-vec2(.11,.015))/vec2(.062,.075));if(e<1.15)c=vec3(.2,.12,.1);if(e<1.)c=vec3(1.1);if(length(f-vec2(.105,.01))<.03){c=vec3(.02);gl=.8;}
      if(abs(f.y-.125-.02*cos((f.x-.11)*18.))<.014&&abs(f.x-.11)<.07)c=vec3(.18,.1,.06);
      float mo=max(length((h.xy-vec2(0,-.13))/vec2(.12,.1)),(h.y+.115)*20.+.6);if(mo<1.)c=h.y>-.14?vec3(1.):vec3(.55,.08,.1);
      c=mix(c,vec3(1.,.45,.4),.5*smoothstep(1.,.3,length((f-vec2(.19,-.09))/vec2(.06,.04))));}return c;}
  if(m<3.5){gl=.2;return vec3(.16,.09,.05);}gl=.6;return m<5.5?vec3(1.,.82,.08):vec3(1.,.2,.45);}
// 7 カピバラ温泉
vec2 capy(vec3 p){
  vec3 q=p;q.y-=.02*sin(A);q.xz*=rot(-.55);vec3 f=ax(q);float fur=.012*noise(vec2(q.x*30.+q.y*9.,q.z*9.));
  float d=ell(q-vec3(0,-.02,.85),vec3(.5,.42,.85));
  float h=smin(ell(q-vec3(0,.4,-.02),vec3(.26,.25,.34)),box(q-vec3(0,.35,-.36),vec3(.175,.165,.2),.1),.1);h=smin(h,ell(f-vec3(.12,.27,-.42),vec3(.1,.1,.12)),.05);d=smin(d,h,.16);
  d=smin(d,ell(f-vec3(.19,.64,.14),vec3(.06,.08,.035)),.02);
  vec2 r=vec2((d-fur)*.85,2.);
  vec3 y=q-vec3(0,.78,-.03);r=U(r,vec2(ell(y,vec3(.155,.135,.155)),3.));r=U(r,vec2(min(cap(y,vec3(0,.12,0),vec3(.01,.18,0),.016,.012),ell(y-vec3(.07,.165,0),vec3(.07,.012,.035))),4.));
  for(int i=0;i<4;i++){vec3 c=i==0?vec3(-1.05,.03,-.35):i==1?vec3(.95,.03,-.65):i==2?vec3(1.25,.03,.7):vec3(-1.35,.03,.9);c.y+=.02*sin(A+float(i)*2.);r=U(r,vec2(ell(p-c,vec3(.145,.125,.145)),3.));}
  float rk=1e3;for(int i=0;i<7;i++){float g=float(i);rk=min(rk,ell(p-vec3((g-3.)*1.05,.1,2.9+.5*sin(g*4.)),vec3(.72,.55+.2*sin(g*7.),.5)));}r=U(r,vec2((rk-.1*fbm(p.xy*3.+p.z))*.7,5.));
  return r;}
vec3 capyc(float m,vec3 p,inout float gl){gl=.03;
  if(m<2.5){vec3 q=p;q.y-=.02*sin(A);q.xz*=rot(-.55);vec3 c=mix(vec3(.5,.29,.13),vec3(.72,.47,.24),noise(vec2(q.x*24.+q.y*14.,q.z*7.)));
    c=mix(c,vec3(.24,.14,.08),smoothstep(-.42,-.6,q.z)*.75);if(q.y<.09)c*=.55;vec2 f=vec2(q.z+.12,q.y-.47);
    if(abs(q.x)>.13&&length(f)<.12){float cl=f.y+.012-f.x*f.x*3.;if(abs(f.x)<.062&&cl<.012&&cl>-.022){c=vec3(.02);gl=.6;}else if(abs(f.x)<.07&&cl>.012&&cl<.04)c*=.62;}
    if(q.z<-.5&&length((vec2(abs(q.x),q.y)-vec2(.06,.42))/vec2(.026,.02))<1.)c=vec3(.03);if(q.z<-.45&&abs(q.y-.29+abs(q.x)*.25)<.009&&abs(q.x)<.13)c=vec3(.08,.04,.03);return c;}
  if(m<3.5){gl=.35;return vec3(1.,.66,.05)*(.9+.12*noise(p.xy*50.));}if(m<4.5)return vec3(.12,.4,.08);
  return mix(vec3(.2,.2,.23),vec3(.93,.95,1.),smoothstep(.42,.62,p.y+.15*fbm(p.xz*4.)));}
// 8 ドパガキ
vec3 hue(float h){return clamp(abs(fract(h+vec3(0,.667,.333))*6.-3.)-1.,0.,1.);}
vec2 kid(vec3 p){
  vec3 q=p;q.y-=.012*sin(3.*A);vec3 f=ax(q);
  float d=smin(cap(q,vec3(0,-.2,.05),vec3(0,.6,.05),.42,.26),cap(f,vec3(0,.68,.05),vec3(.27,.6,.05),.13,.14),.08);
  d=min(d,min(cap(f,vec3(.36,.6,.03),vec3(.5,.22,-.2),.14,.125),cap(f,vec3(.5,.22,-.2),vec3(.23,.36,-.62),.125,.1)));vec2 r=vec2(d,1.);
  r=U(r,vec2(length(vec2(length(q.xz-vec2(0,.05))-.21,(q.y-.8)*.7))-.085,1.));
  vec3 h=q-vec3(0,1.24,-.06);h.yz*=rot(-.12);
  d=smin(ell(h,vec3(.37,.36,.33)),ell(h-vec3(0,-.15,-.03),vec3(.29,.21,.26)),.07);d=min(d,ell(ax(h)-vec3(.37,-.05,.02),vec3(.05,.08,.05)));r=U(r,vec2(d,2.));
  float hr=max(ell(h-vec3(0,.06,.04),vec3(.405,.385,.37)),-(h.y-.15+max(h.z,0.)*1.4+.05*abs(sin(h.x*13.))));r=U(r,vec2(hr*.65,3.));
  vec3 s=q-vec3(0,.44,-.74);s.yz*=rot(-.45);r=U(r,vec2(box(s,vec3(.15,.27,.018),.03),4.));r=U(r,vec2(min(box(s-vec3(-.08,.19,-.025),vec3(.045,.05,.012),.015),1e3),7.));
  vec3 g=ax(s);float hd=ell(g-vec3(.18,-.1,.02),vec3(.06,.1,.065));for(int j=0;j<4;j++){float y=-.17+float(j)*.06;hd=min(hd,cap(g,vec3(.19,y,.0),vec3(.085,y+.01,-.04),.03,.026));}
  float th=fract(P*3.);hd=min(hd,cap(s,vec3(.19,.02,.04),vec3(.08,.02+.16*sin(th*3.14),.06),.034,.03));r=U(r,vec2(hd,2.));return r;}
vec3 kidc(float m,vec3 p,inout float gl){gl=.06;
  if(m<1.5)return vec3(.22,.23,.3);if(m>6.5){gl=.8;return vec3(.03);}if(m>3.5){gl=.6;return vec3(.75,.77,.82);}if(m>2.5){gl=.25;return vec3(.07,.05,.06);}
  vec3 c=vec3(.95,.74,.6);vec3 h=p-vec3(0,1.24+.012*sin(3.*A),-.06);h.yz*=rot(-.12);if(h.z<-.08&&h.y>-.35){vec2 f=vec2(abs(h.x),h.y);vec2 e=f-vec2(.155,-.01);if(h.x<0.)e.x=-e.x;float l=length(e);
    if(l<.135)c=vec3(.05);if(l<.122){float a=atan(e.y,e.x)/TAU;float sp=fract(a+l*23.+P*3.);c=sp<.42?vec3(.05,.03,.12):vec3(1.25);gl=.3;}
    if(abs(f.y-.165-.1*(f.x-.15))<.013&&abs(f.x-.15)<.075)c=vec3(.1,.06,.05);
    float mo=length((h.xy-vec2(0,-.215))/vec2(.075,.055));if(mo<1.15)c=vec3(.6,.25,.25);if(mo<1.)c=vec3(.25,.03,.06);
    float dr=length(vec2(h.x-.06,max(abs(h.y+.27)-.045,0.)));if(dr<.016){c=vec3(.7,.9,1.1);gl=1.;}
    if(f.x>.22&&f.x<.3&&abs(f.y+.15)<.02)c=mix(c,vec3(1.,.4,.4),.5);}
  return c;}
vec2 map(vec3 p){if(M==3)return owl(p);if(M==4)return peng(p);if(M==5)return skel(p);if(M==6)return six(p);if(M==7)return capy(p);return kid(p);}
vec3 mat(float m,vec3 p,inout float gl){if(M==3)return owlc(m,p,gl);if(M==4)return pengc(m,p,gl);if(M==5)return skelc(m,p,gl);if(M==6)return sixc(m,p,gl);if(M==7)return capyc(m,p,gl);return kidc(m,p,gl);}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
float snow(vec2 u){float s=0.;for(int i=0;i<3;i++){float k=4.+float(i)*3.;vec2 g=u*k;g.y+=P*4.;g.x+=.2*sin(A+g.y);vec2 id=floor(g);float per=4.;float hs=hash(vec2(id.x+float(i)*9.,mod(id.y,per)));s+=smoothstep(.09,.03,length(fract(g)-.5-.35*vec2(hs-.5,fract(hs*7.)-.5)))*step(.6,hs);}return s;}
vec3 sky(vec3 d,vec2 uv){
  if(M==3){float b=fbm(d.xy*vec2(5.,9.));vec3 c=mix(vec3(.2,.38,.08),vec3(.62,.78,.3),b);return mix(c,vec3(.85,.92,.6),smoothstep(.1,.6,d.y)*.6);}
  if(M==4){vec3 c=mix(vec3(.98,.84,.74),vec3(.34,.5,.78),clamp(d.y*1.9,0.,1.));float a=d.x/d.z;
    for(int i=0;i<2;i++){float fi=float(i);float hh=(i==0?.34:.17)*(1.-abs(fract(a*(i==0?.75:1.5)+(i==0?.4:.13))*2.-1.))+.1*fbm(vec2(a*5.+fi*9.,2.))-.0+(i==0?.02:.0);
      if(d.y<hh){float n=fbm(vec2(a*9.+d.y*8.+fi*5.,d.y*16.-a*5.)),k=smoothstep(.42,.56,n);vec3 rk=mix(vec3(.27,.31,.45),vec3(.96,.93,.95),k);c=mix(rk,vec3(.75,.77,.86),i==0?.38:.12);c=mix(c,vec3(.9,.92,.97),smoothstep(.09,.0,d.y)*.6);}}return c;}
  if(M==5){vec2 b=uv*vec2(5.,8.);b.x+=mod(floor(b.y),2.)*.5;vec2 f=abs(fract(b)-.5);float e=smoothstep(.5,.42,f.x)*smoothstep(.5,.4,f.y);float fk=.9+.1*sin(A*2.)+.05*sin(A*5.);
    return vec3(.3,.17,.09)*(.25+.75*e)*(.6+.7*fbm(uv*14.))*(1.7*fk*exp(-1.6*length(uv-vec2(.55,.35)))+.15);}
  if(M==6){float a=atan(uv.x,uv.y+.1)/TAU*16.+P*1.;return mix(vec3(.35,.12,.75),vec3(.5,.25,.95),step(.5,fract(a)))*(1.15-.5*length(uv));}
  if(M==7){vec3 c=mix(vec3(.3,.3,.5),vec3(.04,.07,.2),clamp(d.y*2.2+.1,0.,1.));return c+snow(uv)*.8;}
  vec2 g=uv*vec2(3.4,2.);float cx=floor(g.x);g.y-=P*4.*(mod(cx,2.)<.5?1.:2.)+0.;vec2 id=vec2(cx,mod(floor(g.y),4.));vec2 f=fract(g)-.5;float bx=max(abs(f.x)-.4,abs(f.y)-.44);vec3 cc=hue(hash(id+2.))*.8+.2;
  vec3 c=vec3(.02,.015,.04);if(bx<0.){c=mix(cc,cc.zxy,f.y+.5)*.34;if(length(f)<.13)c=vec3(.6);if(f.y<-.3&&abs(f.x)<.3&&abs(fract(f.y*14.)-.5)<.25)c=vec3(.5);}return c;}
float march(vec3 o,vec3 d,float mx,out float m){float t=.05;m=0.;for(int i=0;i<150;i++){vec2 h=map(o+d*t);if(h.x<.0009*t){m=h.y;return t;}t+=h.x*.87;if(t>mx)break;}return -1.;}
float shadow(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<30;i++){float h=map(o+d*t).x;r=min(r,8.*h/t);t+=clamp(h,.03,.25);if(r<.02||t>4.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.;for(int i=1;i<5;i++){float h=.06*float(i);s+=(h-map(p+n*h).x)/float(i);}return clamp(1.-1.5*s,0.,1.);}
vec3 shade(vec3 o,vec3 d,float t,float m,vec2 uv){
  vec3 p=o+d*t,n=nor(p);float gl;vec3 a=mat(m,p,gl);
  vec3 L=normalize(M==4?vec3(-.75,.45,-.25):M==5?vec3(.7,.6,-.65):M==7?vec3(-.5,.7,-.6):vec3(-.5,.75,-.6));
  vec3 kc=vec3(1.3,1.2,1.05),am=vec3(.45,.5,.55);
  if(M==4){kc=vec3(1.05,.88,.72);am=vec3(.4,.47,.64);}if(M==5){kc=vec3(1.5,.95,.5);am=vec3(.16,.17,.24);}if(M==6){kc=vec3(1.15);am=vec3(.5,.46,.6);}if(M==7){kc=vec3(1.15,.9,.65);am=vec3(.36,.38,.52);}if(M==8){kc=vec3(.28,.26,.4);am=vec3(.2,.18,.3);}
  float df=max(dot(n,L),0.)*shadow(p+n*.012,L),oc=ao(p,n);vec3 l=kc*df+am*oc*(.7+.3*n.y);
  if(M==8){vec3 pl=vec3(0,.6,-.62)-p;float dd=length(pl);l+=(hue(floor(P*6.)/6.+.55)*.55+.6)*max(dot(n,pl/dd),0.)*.95/(.45+dd*dd*1.6);}
  if(M==3&&m>1.5&&m<3.)l+=.12*pow(1.+dot(n,d),2.);
  vec3 c=a*l+gl*pow(max(dot(reflect(d,n),L),0.),36.)*df*kc;c+=pow(clamp(1.+dot(n,d),0.,1.),3.)*(M==6?vec3(.3,.2,.5):M==5?vec3(.1,.08,.14):M==4?(m>1.5?vec3(.35,.3,.35):vec3(0)):vec3(.1))*oc;
  if(M==4)c=mix(c,vec3(.88,.88,.94),1.-exp(-t*t*.0025));if(M==3&&m<1.5)c=mix(c,vec3(.45,.62,.2),smoothstep(5.,12.,t));
  return c;}
void main(){
  vec3 tot=vec3(0);vec3 ro=vec3(0,1.1,-4),ta=vec3(0,.9,0);float fl=1.7;
  if(M==3){ro=vec3(-1.35,.95,-2.75);ta=vec3(0,.8,0);fl=1.62;}if(M==4){ro=vec3(.0,.95,-5.6);ta=vec3(-.6,1.3,0);fl=1.75;}
  if(M==5){float s=hit();ro=vec3(.1+.03*s*sin(A*9.+1.),1.35+.03*s,-3.3);ta=vec3(.03,1.24+.02*s,-.2);fl=1.65;}
  if(M==6){ro=vec3(0,1.25,-4);ta=vec3(0,.98,0);fl=2.1;}if(M==7){ro=vec3(-.2,1.0,-3.2);ta=vec3(.05,.36,0);fl=1.95;}if(M==8){ro=vec3(.35,1.15,-3.4);ta=vec3(0,.95,0);fl=1.95;}
  for(int ay=0;ay<2;ay++)for(int ax_=0;ax_<2;ax_++){
    vec2 uv=((gl_FragCoord.xy+vec2(ax_,ay)*.5)-.5*R)/R.y;
    vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r),d=normalize(uv.x*r+uv.y*u+fl*f);
    float m;float t=march(ro,d,M==4||M==3?26.:9.,m);vec3 c;float tw=M==7&&d.y<0.?-ro.y/d.y:-1.;
    if(t>0.&&(tw<0.||t<tw))c=shade(ro,d,t,m,uv);
    else if(tw>0.&&tw<20.){vec3 p=ro+d*tw;vec2 w=vec2(0);for(int i=1;i<5;i++){float fi=float(i);vec2 k=vec2(sin(fi*2.4),cos(fi*1.7))*(2.+fi*2.);w+=k*cos(dot(k,p.xz)+A*(mod(fi,2.)+1.)+fi)*.007;}
      float rr=length(p.xz-vec2(-.2,.1));w+=normalize(p.xz+.001)*.05*sin(rr*13.-A*2.)*exp(-rr*1.2);
      vec3 n=normalize(vec3(w.x,1.,w.y)),rf=reflect(d,n);rf.y=abs(rf.y);float m2;float t2=march(p+n*.02,rf,5.,m2);float g;vec3 rc=t2>0.?mat(m2,p+rf*t2,g)*.75:sky(rf,vec2(9.));
      float fr=.2+.8*pow(1.-max(dot(-d,n),0.),4.);c=mix(vec3(.2,.5,.5),rc,clamp(fr,0.,1.));c+=pow(max(dot(rf,normalize(vec3(-.5,.6,.6))),0.),50.)*.5;}
    else c=sky(d,uv);
    if(M==7){float st=pn(vec2(uv.x*3.5+1.,uv.y*4.-P*4.),4.)*.6+.4*pn(vec2(uv.x*7.,uv.y*8.-P*8.+4.),8.);c=mix(c,vec3(.9,.93,1.),smoothstep(.45,.9,st)*.5*smoothstep(.45,-.1,uv.y));}
    if(M==5){vec2 k=uv-vec2(-.13,.0);float s=hit(),an=atan(k.x,k.y),l=length(k);c+=smoothstep(.75,1.,s)*(vec3(1.6,1.1,.5)*exp(-l*22.)+vec3(1.5,.9,.3)*pow(max(cos(an*9.+sin(an*4.)),0.),20.)*smoothstep(.24,.05,l));c*=1.05-.45*dot(uv,uv);}
    if(M==4)c+=snow(uv*1.4)*.25;
    tot+=c;}
  tot/=4.;tot=pow(clamp(tot,0.,1.),vec3(.4545*1.5));gl_FragColor=vec4(tot,1);}
