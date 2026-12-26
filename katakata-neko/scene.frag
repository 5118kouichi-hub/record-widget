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
float lift(float z){float t=clamp((1.4-z)/2.6,0.,1.);return .62*t*t;}
// 船首で踊る子
vec2 dancer(vec3 p){
  float s=.5-.5*cos(TAU*P),bob=.035*cos(2.*TAU*P),sway=.07*sin(TAU*P);
  p.y-=lift(-.25)+.2;vec3 q=p;
  if(length(q-vec3(0,.8,0))>1.6)return vec2(length(q-vec3(0,.8,0))-1.3,0.);
  vec3 hip=vec3(sway,.62+bob,0),ch=vec3(sway*.5,1.02+bob,0),hd=vec3(sway*.3,1.38+bob,-.02);
  vec3 kl=vec3(-.15+sway*.6,.34+bob*.5,-.1),kr=vec3(.15+sway*.6,.34+bob*.5,-.1);
  float leg=min(min(cap(q,hip+vec3(-.08,0,0),kl,.115,.1),cap(q,kl,vec3(-.15,.05,0),.1,.085)),min(cap(q,hip+vec3(.08,0,0),kr,.115,.1),cap(q,kr,vec3(.15,.05,0),.1,.085)));
  float tor=smin(cap(q,hip,ch,.145,.16),ell(q-ch-vec3(0,.06,0),vec3(.235,.12,.13)),.06);
  vec3 sl=ch+vec3(-.2,.08,0),sr=ch+vec3(.2,.08,0);
  vec3 hl=mix(vec3(.1,.98,-.42),vec3(-.74,1.3,-.16),s)+vec3(0,bob+.1*sin(2.*TAU*P),0),hr=mix(vec3(.74,1.3,-.16),vec3(-.1,.98,-.42),s)+vec3(0,bob-.1*sin(2.*TAU*P),0);
  vec3 el=mix(sl,hl,.5)+vec3(-.06,-.14,-.02),er=mix(sr,hr,.5)+vec3(.06,-.14,-.02);
  float arm=min(min(cap(q,sl,el,.085,.075),cap(q,el,mix(el,hl,.82),.075,.085)),min(cap(q,sr,er,.085,.075),cap(q,er,mix(er,hr,.82),.075,.085)));
  vec2 r=vec2(min(leg,smin(tor,arm,.03)),1.);
  vec3 dl=normalize(hl-el),dr=normalize(hr-er);
  float hand=min(min(ell(q-hl,vec3(.06)),cap(q,hl,hl+dl*.13,.036,.022)),min(ell(q-hr,vec3(.06)),cap(q,hr,hr+dr*.13,.036,.022)));
  r=U(r,vec2(hand,2.));
  r=U(r,vec2(min(ell(q-vec3(-.15,.03,-.05),vec3(.07,.045,.12)),ell(q-vec3(.15,.03,-.05),vec3(.07,.045,.12))),2.));
  vec3 h=q-hd;h.xz*=rot(.35-.5*s);
  float head=smin(ell(h,vec3(.135,.165,.145)),ell(h-vec3(0,-.07,-.03),vec3(.1,.1,.105)),.04);
  head=min(head,cap(q,ch+vec3(0,.1,0),hd,.06,.06));head=min(head,ell(vec3(abs(h.x)-.138,h.y+.01,h.z),vec3(.022,.042,.03)));
  head=smin(head,ell(h-vec3(0,-.025,-.15),vec3(.022,.03,.025)),.02);
  r=U(r,vec2(head,2.));
  // 頭の布（前が高い）
  vec3 t=h-vec3(0,.085,.0);t.yz*=rot(-.18);
  float cl=max(ell(t,vec3(.158,.13,.165)),-t.y);cl=min(cl,ell(h-vec3(.03,.2,-.05),vec3(.075,.13,.05)));
  r=U(r,vec2(cl,3.));
  // サングラス
  vec3 g=vec3(abs(h.x)-.062,h.y-.012,h.z+.135);g.xz*=rot(-.3);
  r=U(r,vec2(min(box(g,vec3(.056,.038,.018),.016),box(h-vec3(0,.025,-.06),vec3(.145,.009,.085),.006)),4.));
  // 腰布
  float sar=max(length(vec2((q.x-hip.x)*.92,q.z))-(.205-.06*(q.y-.45)),abs(q.y-(.56+bob))-.17);
  r=U(r,vec2(sar*.8,5.));
  return r;
}
vec2 rowers(vec3 p){
  vec2 r=vec2(1e3,0);
  float k=clamp(floor((p.z-1.7)/.82+.5),0.,8.);
  for(int j=-1;j<=1;j++){
    float n=clamp(k+float(j),0.,8.);vec3 q=p-vec3(0,.16,1.7+n*.82);
    float sd=mod(n,2.)<.5?-1.:1.,st=sin(TAU*P*2.);q.x*=sd;q.x-=.1;
    float ln=.12*st;
    r=U(r,vec2(cap(q,vec3(0,.1,.05),vec3(.02,.5,-.02-ln),.15,.17),6.+mod(n,3.)*.1));
    r=U(r,vec2(ell(q-vec3(.02,.8,-.06-ln),vec3(.11,.135,.12)),2.));
    r=U(r,vec2(max(ell(q-vec3(.02,.84,-.05-ln),vec3(.128,.13,.14)),-(q.y-.83)),7.));
    vec3 h1=vec3(.24,.62,-.3-ln),h2=vec3(.42,.32,-.28-ln*2.);
    r=U(r,vec2(min(cap(q,vec3(-.14,.58,-.02-ln),h1,.06,.045),cap(q,vec3(.18,.56,-.02-ln),h2,.06,.045)),2.));
    vec3 a=vec3(.17,.78,-.3-ln),b=vec3(.72,-.26,-.24-ln*3.);
    r=U(r,vec2(min(cap(q,a,b,.018,.018),box(q-mix(a,b,.88),vec3(.03,.17,.075),.02)),8.));
  }
  return r;
}
vec2 boat(vec3 p){
  float w=.05+.4*smoothstep(-1.5,1.6,p.z);vec3 q=p;q.y-=lift(p.z);
  float d=box(q-vec3(0,0,5.),vec3(w,.2,6.4),.07);
  float in_=box(q-vec3(0,.22,6.),vec3(w-.07,.22,5.2),.04);d=max(d,-in_);
  vec2 r=vec2(d*.8,9.);
  // 船首の飾り
  r=U(r,vec2(cap(p,vec3(0,lift(-1.3)+.05,-1.3),vec3(0,.98,-1.62),.07,.03),10.));
  return r;
}
vec2 ghost(vec3 p){
  float b=.05*sin(TAU*P);p.y-=b;vec2 r;
  vec3 h=p-vec3(0,1.25,0);
  float wave=.05*sin(atan(p.x,p.z)*7.+TAU*P);
  float body=max(cap(p,vec3(0,.95,0),vec3(0,.05,.0),.46,.66),-(p.y-.08-wave));
  float d=smin(body,ell(h,vec3(.74,.66,.64)),.08);
  r=vec2(d*.8,20.);
  float veil=max(ell(h-vec3(0,.05,.07),vec3(.83,.75,.72)),-ell(h-vec3(0,-.13,-.5),vec3(.68,.6,.62)));
  veil=max(veil,-(h.y+.62));r=U(r,vec2(veil*.75,21.));
  vec3 a=vec3(.42,.72,-.2),e=vec3(.86,.62+.06*sin(TAU*P),-.42);
  r=U(r,vec2(min(cap(p,a,e,.13,.09),cap(vec3(-p.x,p.yz),a,vec3(.62,.95,-.5),.13,.09)),20.));
  vec3 u=p-vec3(1.02,.2+.05*sin(TAU*P),-.5);float an=atan(u.x,u.z);
  r=U(r,vec2((ell(u,vec3(.38,.31,.38))-.018*abs(sin(an*4.)))*.75,22.));
  vec3 t=u-vec3(-.02,.24,0);r=U(r,vec2(length(vec2(length(t.xy)-.24,t.z))-.02,23.));
  r=U(r,vec2(cap(u,vec3(0,.28,0),vec3(.05,.42,.02),.045,.035),24.));
  return r;
}
vec2 map(vec3 p){if(M==2)return ghost(p);vec2 r=boat(p);r=U(r,dancer(p));if(p.z>.7&&p.z<9.8)r=U(r,rowers(p));else r.x=min(r.x,max(.7-p.z,.0)+.25);return r;}
vec3 nor(vec3 p){vec2 e=vec2(.0012,0);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
vec3 sun=normalize(vec3(-.55,.75,-.6));
vec3 sky(vec3 d){
  if(M==2){vec3 c=mix(vec3(.10,.06,.2),vec3(.02,.02,.07),clamp(d.y*1.5+.3,0.,1.));c+=vec3(.25,.14,.4)*exp(-6.*dot(d.xy,d.xy));return c;}
  vec3 c=mix(vec3(.93,.96,.98),vec3(.35,.62,.93),clamp(d.y*1.7,0.,1.));
  c=mix(c,vec3(1),smoothstep(.5,.78,fbm(d.xy/(d.z+.4)*vec2(2.,5.)+3.))*.75);
  float a=atan(d.x,d.z),hh=.15+.11*fbm(vec2(a*7.,1.))+.035*noise(vec2(a*46.,2.));
  if(d.y<hh){float l=fbm(vec2(a*42.,d.y*70.));c=mix(vec3(.05,.17,.05),vec3(.36,.6,.17),l*smoothstep(-.05,hh,d.y)*1.5);
    if(d.y<.045){float id=floor(a*95.);c=mix(vec3(.55,.46,.32),vec3(.3,.24,.17),fbm(vec2(a*60.,d.y*90.)));
      vec2 f=vec2(fract(a*95.)-.5,(d.y-.018)*55.);float hs=hash(vec2(id,3.));vec3 cc=hs<.25?vec3(.9,.15,.12):hs<.5?vec3(.97,.85,.2):hs<.75?vec3(.95):vec3(.15,.35,.8);
      if(abs(f.x)<.34&&f.y>-.4&&f.y<.75)c=cc;if(length(f-vec2(0,1.05))<.3)c=vec3(.45,.28,.18);}}
  return c;
}
float march(vec3 o,vec3 d,float mx,out float m){float t=.02;m=0.;for(int i=0;i<170;i++){vec2 h=map(o+d*t);if(h.x<.0009*t){m=h.y;return t;}t+=h.x*.85;if(t>mx)break;}return -1.;}
float shadow(vec3 o,vec3 d){float r=1.,t=.03;for(int i=0;i<40;i++){float h=map(o+d*t).x;r=min(r,9.*h/t);t+=clamp(h,.02,.25);if(r<.02||t>5.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float s=0.;for(int i=1;i<5;i++){float h=.06*float(i);s+=(h-map(p+n*h).x)/float(i);}return clamp(1.-1.8*s,0.,1.);}
vec3 mat(float m,vec3 p,inout float gl){
  gl=.05;
  if(m<1.5){gl=.25;return vec3(.035,.035,.05);}
  if(m<2.5)return vec3(.62,.38,.24);
  if(m<3.5){vec3 c=vec3(.08,.05,.06);return fract((p.x+p.y*1.2)*11.)<.3?vec3(.95,.68,.15):c;}
  if(m<4.5){gl=1.;return vec3(.008);}
  if(m<5.5){gl=.3;return mod(floor(p.y*22.)+floor(atan(p.x,p.z)*7.),2.)<.5?vec3(.85,.1,.12):vec3(.98,.72,.14);}
  if(m<6.95)return m<6.05?vec3(.92,.12,.1):vec3(.96,.3,.06);
  if(m<7.5)return vec3(.98,.82,.12);
  if(m<8.5)return vec3(.97,.75,.2);
  if(m<9.5){gl=.35;float y=p.y-lift(p.z);vec3 c=vec3(.85,.08,.07);if(y>.1)c=vec3(.99,.8,.12);float z=abs(fract(p.z*1.4)-.5)*.42;if(y<.07&&abs(y+.03)<.09-z*.6)c=vec3(.98);if(y<-.13)c=vec3(.08,.2,.6);if(y>.13&&abs(p.x)<.36)c=vec3(.55,.34,.18);return c;}
  if(m<10.5){gl=.4;return vec3(.99,.76,.12);}
  return vec3(.5);
}
vec3 gmat(float m,vec3 p,inout float gl){
  p.y-=.05*sin(TAU*P);gl=.25;
  if(m<20.5){vec3 c=vec3(.93,.92,1.);vec2 f=vec2(abs(p.x),p.y-1.2);
    if(p.z<-.1&&p.y>.65){
      float tr=fract(p.y*2.2+P);if(abs(f.x-.31+.02*sin(p.y*20.))<.085&&f.y<-.03){c=mix(vec3(.2,.62,1.),vec3(.8,.96,1.),smoothstep(.55,.9,tr));gl=.9;}
      vec2 e=(f-vec2(.3,.06))/vec2(.15,.2);float el=length(e);
      if(el<1.12)c=vec3(.03,.02,.08);if(el<1.){c=mix(vec3(.5,.35,.95),vec3(.06,.03,.18),smoothstep(-.9,.5,e.y));gl=.9;}
      if(length((vec2(p.x+(p.x>0.?-.3:.3),f.y)-vec2(-.05,.14))/vec2(.05,.06))<1.)c=vec3(1.6);if(length((vec2(p.x+(p.x>0.?-.3:.3),f.y)-vec2(.05,-.03))/vec2(.032,.036))<1.)c=vec3(1.4);
      float br=abs(f.y-.36+(f.x-.3)*.55);if(br<.026&&abs(f.x-.3)<.15)c=vec3(.12,.07,.25);
      float mo=length((vec2(p.x,f.y)-vec2(0,-.27))/vec2(.15,.145+.03*sin(TAU*P*2.)));if(mo<1.13)c=vec3(.1,.02,.06);if(mo<1.)c=mix(vec3(.96,.4,.48),vec3(.4,.05,.12),smoothstep(-.32,-.2,f.y));
      float bl=length((f-vec2(.52,-.17))/vec2(.1,.06));c=mix(c,vec3(1.,.55,.65),.8*smoothstep(1.,.4,bl));}
    return c;}
  if(m<21.5){vec3 h=p-vec3(0,1.25,0);float rim=ell(h-vec3(0,-.13,-.5),vec3(.68,.6,.62));return rim<.06?vec3(.95,.93,.98):vec3(.13,.1,.33);}
  if(m<22.5){vec3 u=p-vec3(1.02,.2,-.5);u.xz*=rot(-.25);if(u.z<0.){vec2 f=vec2(abs(u.x),u.y);
      if(f.y>.03&&f.y<.15&&abs(f.x-.13)<(.15-f.y)*.62)return vec3(1.7,1.15,.2);
      float mm=f.y+.12-.5*f.x*f.x;if(abs(mm)<.05+.022*sign(sin(u.x*42.))&&f.x<.22)return vec3(1.7,1.15,.2);}
    return vec3(.98,.42,.05);}
  if(m<23.5)return vec3(.75,.62,.2);return vec3(.25,.45,.12);
}
vec3 shade(vec3 o,vec3 d,float t,float m){
  vec3 p=o+d*t,n=nor(p);float gl;vec3 a=M==2?gmat(m,p,gl):mat(m,p,gl);
  vec3 L=M==2?normalize(vec3(-.5,.7,-.8)):sun;float df=max(dot(n,L),0.)*shadow(p+n*.01,L),oc=ao(p,n);
  vec3 lit=M==2?vec3(.95,.92,1.)*df*.85+vec3(.36,.3,.55)*oc*(.7+.3*n.y)+vec3(.35,.2,.6)*pow(1.+dot(n,d),3.):vec3(1.35,1.24,1.05)*df+vec3(.42,.52,.66)*oc*(.6+.4*n.y)+vec3(.25,.2,.12)*max(-n.y,0.);
  vec3 c=a*lit,rf=reflect(d,n);float fr=pow(clamp(1.+dot(n,d),0.,1.),4.);
  c+=gl*(pow(max(dot(rf,L),0.),40.)*df*1.2+(M==2?0.:1.)*(.1+.6*fr)*sky(rf)*oc*.55);
  if(M==1&&m<1.5)c+=vec3(.3,.36,.45)*fr*.8;
  return c;
}
void main(){
  vec3 tot=vec3(0);
  for(int ay=0;ay<2;ay++)for(int ax=0;ax<2;ax++){
    vec2 uv=((gl_FragCoord.xy+vec2(ax,ay)*.5)-.5*R)/R.y;
    vec3 ro=M==2?vec3(.12,1.15,-4.2):vec3(-1.85,1.5,-3.15),ta=M==2?vec3(.3,.9,0):vec3(.12,1.2,.1);
    vec3 f=normalize(ta-ro),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r),d=normalize(uv.x*r+uv.y*u+(M==2?1.62:1.78)*f);
    float m;float t=march(ro,d,24.,m);vec3 c;
    float tw=M==1&&d.y<0.?(-.12-ro.y)/d.y:-1.;
    if(t>0.&&(tw<0.||t<tw))c=shade(ro,d,t,m);
    else if(tw>0.){
      vec3 p=ro+d*tw;float fall=1./(1.+tw*.12);
      vec2 w=vec2(0);for(int i=1;i<6;i++){float fi=float(i);vec2 k=vec2(sin(fi*2.4),cos(fi*1.7))*(1.6+fi*1.9);w+=k*cos(dot(k,p.xz)+TAU*P*(mod(fi,2.)+1.)+fi)*.012;}
      w+=(vec2(noise(p.xz*9.),noise(p.xz*9.+40.))-.5)*.08;
      vec3 n=normalize(vec3(w.x*fall,1.,w.y*fall)),rf=reflect(d,n);rf.y=abs(rf.y);
      float m2;float t2=march(p+n*.02,rf,9.,m2);vec3 rc=t2>0.?mat(m2,p+rf*t2,m2)*.8:sky(rf);
      float fr=.12+.88*pow(1.-max(dot(-d,n),0.),4.);
      c=mix(vec3(.23,.27,.19),rc,clamp(fr+.18,0.,1.));
      float e=abs(abs(p.x)-(.5+.12*max(p.z+1.2,0.)*.6));if(p.z>-1.3)c=mix(c,vec3(.95),smoothstep(.16,.0,e)*smoothstep(.42,.7,noise(p.xz*14.+P*0.))*.9);
      c+=pow(max(dot(rf,sun),0.),90.)*.7;
    }else c=sky(d);
    tot+=c;
  }
  tot/=4.;tot=pow(clamp(tot,0.,1.),vec3(.4545*1.55));gl_FragColor=vec4(tot,1);
}
