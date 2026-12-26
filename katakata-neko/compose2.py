# compose.py の続き（2026年の上位ネタ）。comp は compose.py のこと。元写真・持ち込み画像は含まない
import sys,math,random,cv2,numpy as np
sys.path.insert(0,'/tmp/claude-0/s/842945147550/scratchpad')
from comp import *
from PIL import Image,ImageDraw,ImageFilter
def px(im,pts,f=2):return part(im,[(x/K,y/K) for x,y in pts],f)
def npx(im,pts,f=2):return part(im,[(x/K,y/K) for x,y in pts],f,True)
def add(f,g,k=1.):return Image.fromarray(np.clip(np.array(f).astype(float)+np.array(g).astype(float)*k,0,255).astype('uint8'))
def bunny():
    c=cut('rabbit53');a=np.array(c);m=np.zeros(a.shape[:2],'uint8');cv2.ellipse(m,(362,415),(40,62),0,0,360,255,-1);a[...,:3]=cv2.inpaint(a[...,:3].copy(),m,9,cv2.INPAINT_TELEA);return Image.fromarray(a,'RGBA')
def scenes2(k):
    T=[i/N for i in range(N)];r=random.Random(5)
    if k=='kaguya':
        m=raw('raw/moon6');rb=bright(bunny(),1.05,1,.6);st=[(r.random()*W,r.random()*H*.9,r.random(),r.uniform(.8,2.4)) for _ in range(90)]
        a=np.array(m).astype(float);yy,xx=np.mgrid[0:966,0:1024];al=np.clip((233-np.hypot(xx-562,yy-442))/8,0,1);l=a.max(2);l=np.clip((l-20)/170,0,1)**.55
        im=Image.fromarray(np.dstack([l*255,l*238,l*175,al*255]).clip(0,255).astype('uint8'),'RGBA')
        for p in T:
            q=np.linspace(0,1,H)[:,None,None];f=Image.fromarray((np.array([18,14,62])*(1-q)+np.array([92,40,120])*q+np.zeros((H,W,3))).astype('uint8'));d=ImageDraw.Draw(f)
            for x,y,h,s in st:
                b=.35+.65*abs(math.sin(math.pi*(p+h)));d.ellipse((x-s,y-s,x+s,y+s),fill=(int(255*b),int(250*b),int(235*b)))
            g=Image.new('RGB',(W,H));ImageDraw.Draw(g).ellipse((320-215,195-215,320+215,195+215),fill=(120,95,50));f=add(f,g.filter(ImageFilter.GaussianBlur(28)))
            f=put(f,im,(562,442),(320,195),.82+.015*math.sin(TAU*p));j=abs(math.sin(TAU*p));y=425-110*j;sq=1+.12*(j-.4);x=320+70*math.sin(TAU*p+math.pi/2)
            yield put(f,rb,(400,900),(x,y),.24,6*math.cos(TAU*p),1/sq,sq)
    if k=='bbq':
        b=bright(raw('raw/bbq3'),1.3,1.1,1.2);n=np.random.default_rng(3).random((H//8,W//8)).astype(np.float32)
        z=sum(cv2.resize(np.tile(np.random.default_rng(i).random((6*2**i,5*2**i)).astype(np.float32),(2,1)),(W,2*H),interpolation=cv2.INTER_CUBIC)*w for i,w in((0,.5),(1,.3),(2,.2)))
        for i,p in enumerate(T):
            f=crop(b,95-8*math.cos(TAU*p),130-5*math.cos(TAU*p),850+16*math.cos(TAU*p));o=int(p*H);s=cv2.blur(z[o:o+H],(9,31));s=np.clip((s-.47)*3.4,0,1)*np.clip(1.15-np.arange(H)/H*1.1,0,1)[:,None]*.8
            F=np.array(f).astype(float);F=F*(1-s[...,None])+np.array([225,222,218])*s[...,None];g=Image.new('RGB',(W,H));d=ImageDraw.Draw(g);rr=random.Random(i)
            for x in range(20,W,34):
                h=rr.uniform(25,95);d.polygon([(x-22,H),(x+rr.uniform(-9,9),H-h),(x+22,H)],fill=(255,130,20));d.polygon([(x-10,H),(x,H-h*.55),(x+10,H)],fill=(255,225,110))
            yield add(Image.fromarray(F.clip(0,255).astype('uint8')),g.filter(ImageFilter.GaussianBlur(5)),.9)
    if k=='usagi':
        c=cut('rabbit53');a=np.array(c);m=np.zeros(a.shape[:2],'uint8');cv2.ellipse(m,(362,415),(40,62),0,0,360,255,-1);a[...,:3]=cv2.inpaint(a[...,:3],m,9,cv2.INPAINT_TELEA)
        v=a[...,:3].astype(float);l=v.min(2)/255;l=np.clip((l-.45)/.55,0,1)**1.7;red=np.clip((v[...,0]-v[...,1]-28)/40,0,1)[...,None]
        t=np.dstack([95+110*l,40+105*l,150+100*l]);ey=np.zeros_like(red)
        t2=t.copy();
        for (ex,ey_) in((252,478),(470,460)):cv2.ellipse(t2,(ex,ey_),(23,30),0,0,360,(35,8,50),-1);cv2.ellipse(t2,(ex,ey_),(20,27),0,0,360,(255,214,40),-1);cv2.ellipse(t2,(ex,ey_),(7,20),0,0,360,(25,5,35),-1);cv2.circle(t2,(ex-7,ey_-11),4,(255,255,255),-1)
        c=Image.fromarray(np.dstack([t2,a[...,3]]).clip(0,255).astype('uint8'),'RGBA')
        E1=[(200,0),(345,0),(345,300),(225,330)];E2=[(355,290),(460,60),(560,30),(560,130),(480,310)];body=npx(npx(c,E1,3),E2,3);e1,e2=px(c,E1,3),px(c,E2,3);bb=[(r.random()*W,r.random(),r.uniform(7,24)) for _ in range(26)]
        for p in T:
            yy,xx=np.mgrid[0:H,0:W];g=np.exp(-(((xx-320)/330)**2+((yy-250)/260)**2))[...,None];f=Image.fromarray((np.array([12,30,18])*(1-g)+np.array([90,190,70])*g).astype('uint8'));d=ImageDraw.Draw(f)
            for x,h,s in bb:
                y=((h-p)%1)*(H+60)-30;d.ellipse((x-s,y-s,x+s,y+s),outline=(190,255,130),width=3,fill=(70,160,60));d.ellipse((x-s*.5,y-s*.5,x-s*.15,y-s*.15),fill=(230,255,200))
            s=.52+.02*math.sin(TAU*p);tl=4*math.sin(TAU*p);pv=(400,900);at=(322,492);ra=math.radians(tl)
            J=lambda q:(at[0]+s*((q[0]-pv[0])*math.cos(ra)-(q[1]-pv[1])*math.sin(ra)),at[1]+s*((q[0]-pv[0])*math.sin(ra)+(q[1]-pv[1])*math.cos(ra)))
            w=11*math.sin(2*TAU*p);f=put(f,e1,(290,310),J((290,310)),s,tl+w);f=put(f,e2,(425,300),J((425,300)),s,tl-w);yield put(f,body,pv,at,s,tl)
    if k=='metsu':
        c=bright(cut('kitten5'),1.08,1.05,1.1);bs=8
        th=np.random.default_rng(2).random((H//bs,W//bs))*.55+np.linspace(.45,0,W//bs)[None]
        for p in T:
            d=(.5-.5*math.cos(TAU*p));q=np.linspace(0,1,H)[:,None,None];bg=Image.fromarray((np.array([255,150,190])*(1-q)+np.array([150,50,130])*q+np.zeros((H,W,3))).astype('uint8'))
            base=Image.new('RGB',(W,H));A=put(base,c,(540,430),(320,235),.62,2*math.sin(TAU*p));w=c.copy();w.paste((255,255,255),(0,0)+c.size);w.putalpha(c.getchannel('A'));M=np.array(put(base,w,(540,430),(320,235),.62,2*math.sin(TAU*p)))[...,0]
            G=np.array(bg).astype(float);A=np.array(A);u=np.clip((d*1.25-th)/.45,0,1);rr=np.random.default_rng(9)
            ang=rr.uniform(-1.1,.1,u.shape);sp=rr.uniform(70,230,u.shape)
            for pas in(0,1):
                for y in range(u.shape[0]):
                    for x in range(u.shape[1]):
                        h=u[y,x]
                        if (h>0)!=bool(pas) or h>=1:continue
                        Y,X=y*bs,x*bs;m=M[Y:Y+bs,X:X+bs]/255.
                        if m.max()<.05:continue
                        if not pas:G[Y:Y+bs,X:X+bs]=G[Y:Y+bs,X:X+bs]*(1-m[...,None])+A[Y:Y+bs,X:X+bs];continue
                        n=max(2,int(bs*(1-h*.7)));yy=int(Y+math.sin(ang[y,x])*sp[y,x]*h);xx=int(X+math.cos(ang[y,x])*sp[y,x]*h)
                        if 0<=yy<H-n and 0<=xx<W-n:G[yy:yy+n,xx:xx+n]=A[Y:Y+n,X:X+n]*(1-h*.3)+np.array([255,225,240])*h*.3
            yield Image.fromarray(G.clip(0,255).astype('uint8'))
    if k=='jimothy':
        g=raw('raw/raccoon1').crop((0,60,150,683)).resize((160,480));g=np.array(tile(bright(g,1.02,1.05,1.2),1));tl=np.concatenate([g]*4,1);c=bright(cut('raccoon1'),1.1,1.1,1.05)
        FL=[(395,455),(480,455),(480,610),(385,610)];FR=[(530,470),(640,470),(640,640),(530,640)];body=npx(npx(c,FL,4),FR,4);fl,fr=px(c,FL,4),px(c,FR,4)
        for p in T:
            a=TAU*p;f=Image.fromarray(cv2.blur(np.roll(tl,int(p*tl.shape[1]),1)[:,:W].copy(),(23,1)));d=Image.new('L',(W,H));ImageDraw.Draw(d).ellipse((170,385,490,440),fill=130);f=Image.composite(Image.new('RGB',(W,H),(30,22,18)),f,d.filter(ImageFilter.GaussianBlur(9)))
            j=abs(math.sin(a));sy=.9+.07*j;y=300-24*j;x=325;s=.62;w=22*math.sin(a)
            f=put(f,fl,(440,455),(x-52,y+62),s,w,1.35,.78);f=put(f,fr,(585,475),(x+70,y+66),s,-w,1.35,.78);yield put(f,body,(460,320),(x,y),s,5*math.sin(a),1.38,sy)
    if k=='hi':
        b=bright(raw('raw/kitten6'),1.45,1.1,1.25)
        for p in T:
            z=.5-.5*math.cos(TAU*p);w=620-270*z;cx,cy=485,300-10*z;im=crop(b,cx-w/2,cy-w*.375,w);yy,xx=np.mgrid[0:H,0:W];v=1-.45*z*np.clip(np.hypot((xx-320)/400,(yy-240)/300)-.3,0,1)[...,None];yield Image.fromarray((np.array(im)*v).astype('uint8'))
    if k=='waho':
        b=bright(raw('raw/polar10'),1.02,1.12,1.1);fl=[(r.random(),r.random(),r.choice((1,2)),r.uniform(1.5,4)) for _ in range(80)]
        for i,p in enumerate(T):
            o=max(0,math.sin(TAU*p));f=warp(b,[(640,790,170,170,0,-95*(1-o)),(655,400,190,190,0,-14*o)]);sh=7*o;f=crop(f,130+sh*math.sin(i*2.3)-20*o,120+sh*math.cos(i*3.1),860-40*o);d=ImageDraw.Draw(f)
            for u,v,n,s in fl:x=((u-p*n)%1)*W;y=((v+p*n)%1)*H;d.ellipse((x-s,y-s,x+s,y+s),fill=(245,250,255))
            yield f
    if k=='ehho2':
        c=cut('uehho');R=raw('raw/uehho');g=np.array(inpaint(R,c,34));t=np.concatenate([g,g[:,::-1]],1);L=[(230,470),(400,520),(410,700),(270,700)];Rr=[(505,490),(690,455),(690,710),(505,710)];body=npx(npx(c,L,9),Rr,9);l,rg=px(c,L,7),px(c,Rr,7);wd=t.shape[1]
        for p in T:
            q=np.roll(t,-int(p*wd),1)[60:861,:1068];q=cv2.blur(cv2.resize(q,(W,H),interpolation=cv2.INTER_AREA),(27,1));f=Image.fromarray(q);d=Image.new('L',(W,H));ImageDraw.Draw(d).ellipse((225,412,425,446),fill=110);f=Image.composite(Image.new('RGB',(W,H),(30,45,15)),f,d.filter(ImageFilter.GaussianBlur(8)))
            a=TAU*p;s=.74;tl=6*math.sin(a);at=(325,255-20*abs(math.sin(a)));pv=(465,430);ra=math.radians(tl)
            J=lambda z:(at[0]+s*((z[0]-pv[0])*math.cos(ra)-(z[1]-pv[1])*math.sin(ra)),at[1]+s*((z[0]-pv[0])*math.sin(ra)+(z[1]-pv[1])*math.cos(ra)))
            up=lambda v:1-.24*max(0,v)
            f=put(f,l,(345,500),J((345,500)),s,20*math.sin(a),1,up(math.cos(a)));f=put(f,rg,(585,490),J((585,490)),s,-20*math.sin(a),1,up(-math.cos(a)));yield put(f,body,pv,at,s,tl)
    if k=='skel2':
        b=Image.open(S+'up/skel.jpg').convert('RGB');B=np.array(b).astype(float);col=tuple(int(x) for x in np.median(B[170:300,20:200].reshape(-1,3),0));al=np.clip((B.max(2)-38)/34,0,1)*255;al[:47]=0;al[313:]=0
        c=Image.fromarray(np.dstack([np.clip(B*1.4,0,255),al]).astype('uint8'),'RGBA');F=[(0,40),(125,40),(125,100),(212,140),(216,162),(180,160),(85,126),(48,162),(0,162)];U=[(196,140),(300,136),(328,148),(344,161),(326,163),(300,152),(196,162)];K0=[(370,70),(450,70),(450,150),(396,166),(372,164)]
        rest=npx(npx(npx(c,F,1),U,1),K0,1);fo,u,sk=px(c,F,1),px(c,U,1),px(c,K0,1);e=1.52
        for i,p in enumerate(T):
            h=(.5+.5*math.cos(2*TAU*p))**2.4;dx,dy=-72+5*h,4+7*h;J=lambda q:(q[0]*e+dx,q[1]*e+dy);f=Image.new('RGB',(W,H),col)
            f=put(f,sk,(385,160),J((385,160)),e,-9*h+3);f=put(f,rest,(0,0),J((0,0)),e);S0=J((332,157));au=-22*h+8*(1-h);f=put(f,u,(332,157),S0,e,au);ra=math.radians(au);v=((205-332)*e,(150-157)*e);E=(S0[0]+v[0]*math.cos(ra)-v[1]*math.sin(ra),S0[1]+v[0]*math.sin(ra)+v[1]*math.cos(ra))
            f=put(f,fo,(205,150),E,e*.92,-165*h+12*(1-h))
            if h>.8:
                D=Image.new('RGB',(W,H));d=ImageDraw.Draw(D);x,y=430,335;rr=random.Random(i)
                for _ in range(16):an=rr.random()*TAU;l=rr.uniform(40,100);d.line((x,y,x+l*math.cos(an),y+l*math.sin(an)),fill=(255,205,110),width=4)
                d.ellipse((x-22,y-22,x+22,y+22),fill=(255,240,200));f=add(f,D.filter(ImageFilter.GaussianBlur(1.5)))
            yield f
if __name__=='__main__':
    for k in sys.argv[1:]:
        for i,f in enumerate(scenes2(k)):f.save(f'{S}ph/{k}_{i}.png')
        print(k)
