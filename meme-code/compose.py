# ミームコードの動く絵を作ったスクリプトの控え。元写真（CC BY 2.0、一覧は index.html の #credits）と切り抜き画像は含まない
import cv2,sys,os,math,random,warnings
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
warnings.filterwarnings('ignore')
S='/tmp/claude-0/s/842945147550/scratchpad/';K=2.048;N=12;W,H=640,480;TAU=math.tau
os.makedirs(S+'ph',exist_ok=True)
raw=lambda n:Image.open(S+n+'.png').convert('RGB')
def cut(n,g=1.):
    a=np.array(Image.open(S+'cut/'+n+'.png').convert('RGBA')).astype(float);a[...,3]=255*np.clip(a[...,3]/255,0,1)**g;return Image.fromarray(a.astype('uint8'),'RGBA')
P=lambda pts:[(x*K,y*K) for x,y in pts]
def part(im,pts,feather=2,inv=False):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(P(pts),fill=255);m=m.filter(ImageFilter.GaussianBlur(feather))
    a=np.array(im);mm=np.array(m)/255.;a[...,3]=(a[...,3]*(1-mm if inv else mm)).astype('uint8');return Image.fromarray(a,'RGBA')
def put(bg,im,piv,at,s=1.,ang=0.,sx=1.,sy=1.):
    # im の piv（元画像の座標）を bg の at に合わせ、s 倍・ang 度まわして貼る
    a=math.radians(ang);c,n=math.cos(a),math.sin(a);X,Y=s*sx,s*sy
    M=np.array([[c*X,-n*Y,0],[n*X,c*Y,0]],float);M[:,2]=np.array(at)-M[:,:2]@np.array(piv,float)
    p=np.array(im).astype(np.float32);p[...,:3]*=p[...,3:]/255.
    if s<.6:p=cv2.GaussianBlur(p,(0,0),.45/s)
    q=cv2.warpAffine(p,M,bg.size,flags=cv2.INTER_LINEAR);b=np.array(bg).astype(np.float32);b=b*(1-q[...,3:]/255.)+q[...,:3];return Image.fromarray(np.clip(b,0,255).astype('uint8'))
def crop(im,x,y,w,ang=0):
    h=w*.75;return im.transform((W,H),Image.AFFINE,(w/W,0,x,0,h/H,y),Image.BICUBIC)
def inpaint(im,cutim,grow=25,sc=.25,blur=0):
    a=np.array(cutim)[...,3];s=(int(im.width*sc),int(im.height*sc));m=(cv2.resize(a,s)>20).astype('uint8')*255;m=cv2.dilate(m,np.ones((int(grow*sc*2)|1,)*2))
    f=cv2.inpaint(cv2.resize(np.array(im),s,interpolation=cv2.INTER_AREA),m,5,cv2.INPAINT_TELEA);f=cv2.GaussianBlur(cv2.resize(f,im.size,interpolation=cv2.INTER_CUBIC),(0,0),4)
    M=cv2.GaussianBlur(cv2.resize(m,im.size),(0,0),6)[...,None]/255.;return Image.fromarray((np.array(im)*(1-M)+f*M).astype('uint8'))
def warp(im,fs):
    a=np.array(im);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32);dx=np.zeros_like(x);dy=np.zeros_like(x)
    for cx,cy,rx,ry,ax,ay in fs:
        g=np.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2)**1.5);dx+=ax*g;dy+=ay*g
    return Image.fromarray(cv2.remap(a,x-dx,y-dy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT))
def bright(im,b=1,c=1,s=1):
    if im.mode=='RGBA':
        r=bright(im.convert('RGB'),b,c,s).convert('RGBA');r.putalpha(im.getchannel('A'));return r
    return ImageEnhance.Color(ImageEnhance.Contrast(ImageEnhance.Brightness(im).enhance(b)).enhance(c)).enhance(s)
def tile(im,axis):
    a=np.array(im);return np.concatenate([a,a[:,::-1] if axis else a[::-1]],axis)
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def scenes(k):
    t=[i/N for i in range(N)]
    if k=='ehho':
        o=bright(cut('owl40'),1.45,1.05,1.15);g=raw('raw/penguin55');g=inpaint(g,cut('penguin55'))
        back=crop(bright(g,1.15,1.1,1.2),0,250,685);tb=tile(back,1);fr=bright(g,1.15,1.1,1.2).crop((0,560,685,760)).resize((W,190));tf=tile(fr,1)
        L=[(148,425),(192,425),(194,500),(148,500)];R=[(194,425),(246,425),(250,500),(194,500)]
        body=part(part(o,L,3,True),R,3,True);lg,rg=part(o,L,3),part(o,R,3)
        for p in t:
            i=int(p*W*2);b=np.roll(tb,i//2 if 0 else i,1)[:,:W];b=cv2.blur(b,(37,1));f=Image.fromarray(b.copy());a=TAU*p
            y=368-24*abs(math.sin(a));x=325+8*math.sin(a);tl=-9+7*math.sin(a);s=.385
            piv=(195*K,435*K)
            for im,q,ph in((lg,(172,428),0),(rg,(215,428),math.pi)):
                r=math.radians(tl);d=((q[0]*K-piv[0])*s,(q[1]*K-piv[1])*s);at=(x+d[0]*math.cos(r)-d[1]*math.sin(r),y+d[0]*math.sin(r)+d[1]*math.cos(r))
                f=put(f,im,(q[0]*K,q[1]*K),at,s*1.05,38*math.sin(a+ph),1,1.75)
            f=put(f,body,piv,(x,y),s,tl)
            q=np.roll(tf,int(p*W*2),1)[:,:W].astype(float);q=cv2.blur(q,(45,1));al=np.clip((np.arange(190)-20)/60.,0,1)[:,None,None];F=np.array(f).astype(float);F[H-120:]=F[H-120:]*(1-al[:120])+q[:120]*al[:120];yield Image.fromarray(F.astype('uint8'))
    if k=='penguin':
        m=raw('raw/antarc14');sky=bright(m.crop((60,0,900,212)).resize((900,250)),.9,1.15,1.1).crop((130,0,770,250));s3=raw('raw/antarc3').crop((8,130,225,860))
        st=np.array(bright(s3.resize((217,560)),1.25,.8,.55));st=np.concatenate([st,st[:,::-1]]*2,1)[:, :W];st=np.concatenate([st,st[::-1]],0)
        pg=bright(cut('penguin55'),1.05,1.15,.55);Lf=[(80,190),(122,188),(140,205),(133,235),(112,290),(80,295)];Rf=[(203,200),(222,196),(280,250),(280,290),(255,275),(207,238)]
        pg2=part(part(pg,Lf,2,True),Rf,2,True);lf,rf=part(pg,Lf,2),part(pg,Rf,2);rnd=random.Random(3);fl=[(rnd.random(),rnd.random(),rnd.choice((1,2)),rnd.uniform(1,2.6)) for _ in range(70)]
        for p in t:
            a=TAU*p;g=np.roll(st,int(p*st.shape[0]),0)[:300]
            yy,xx=np.mgrid[0:H-235,0:W].astype(np.float32);z=1/(yy/(H-235)*.85+.15);g=cv2.remap(np.roll(st,int(p*st.shape[0]),0),np.mod((xx-W/2)*z*.62+W/2,W-1).astype(np.float32),np.mod(560-z*150,st.shape[0]-1).astype(np.float32),cv2.INTER_LINEAR)
            f=Image.new('RGB',(W,H));f.paste(sky,(0,0));f.paste(Image.fromarray(g),(0,235));f=f.filter(ImageFilter.GaussianBlur(.6))
            d=Image.new('L',(W,H));ImageDraw.Draw(d).ellipse((385,392,520,420),fill=120);f=Image.composite(Image.new('RGB',(W,H),(70,90,130)),f,d.filter(ImageFilter.GaussianBlur(7)))
            tl=7*math.sin(a);x,y,s=430+5*math.sin(a),405-5*abs(math.cos(a)),.53;piv=(182*K,335*K);r=math.radians(tl)
            def J(q):dx,dy=(q[0]*K-piv[0])*s,(q[1]*K-piv[1])*s;return x+dx*math.cos(r)-dy*math.sin(r),y+dx*math.sin(r)+dy*math.cos(r)
            f=put(f,lf,(138*K,200*K),J((138,200)),s,tl+12*math.sin(a));f=put(f,rf,(206*K,208*K),J((206,208)),s,tl+12*math.sin(a));f=put(f,pg2,piv,(x,y),s,tl)
            D=ImageDraw.Draw(f)
            for u,v,sp,rr in fl:
                X,Y=(u*W-60*math.sin(a+u*9)*.2)%W,((v+p*sp)%1)*H;D.ellipse((X-rr,Y-rr,X+rr,Y+rr),fill=(250,252,255))
            yield f
    if k=='skeleton':
        sk=bright(cut('skeleton0'),1.1,1.15,.8);bg=crop(raw('raw/skeleton0').filter(ImageFilter.GaussianBlur(14)),0,200,573);v=np.array(bg).astype(float)*np.array([.75,.42,.22]);yy,xx=np.mgrid[0:H,0:W];v*=np.exp(-(((xx-430)/330)**2+((yy-170)/300)**2))[...,None]*1.5+.12;bg=Image.fromarray(np.clip(v,0,255).astype('uint8'))
        Ru=[(229,100),(252,100),(252,183),(226,183),(226,125)];Rl=[(224,181),(256,181),(256,285),(218,285)];La=[(122,104),(146,104),(152,130),(147,185),(140,240),(122,240)]
        leg=[(200,225),(238,225),(238,330),(200,330)]
        body=part(sk,[(140,20),(236,20),(233,126),(222,130),(222,240),(148,240),(152,130),(140,122)],1);ru,rl,la=part(sk,Ru,1),part(sk,Rl,1),part(sk,La,1);bone=part(sk,leg,1)
        sh=raw('raw/shield22').convert('RGBA');m=Image.new('L',sh.size);ImageDraw.Draw(m).ellipse((30,18,998,952),fill=255);sh.putalpha(m);sh=bright(sh,1.9,1.1,1.2)
        for p in t:
            h=(.5+.5*math.cos(2*TAU*p))**2.2;s=1.02;x,y=330+4*h,452-5*h;piv=(190*K,235*K)
            J=lambda q:(x+(q[0]*K-piv[0])*s,y+(q[1]*K-piv[1])*s)
            f=bg.copy();f=put(f,la,(143*K,112*K),J((143,112)),s,22);f=put(f,body,piv,(x,y),s,0)
            au=-128*(1-h)+-10*h+(0);au=(-62)*(1-h)+(38)*h;al=(-188)*(1-h)+(92)*h
            S0=J((239,110));f=put(f,ru,(239*K,110*K),S0,s,au);L1=72*K*s;r=math.radians(au);E=(S0[0]-L1*math.sin(r),S0[1]+L1*math.cos(r))
            r2=math.radians(al);L2=78*K*s*.8;Hn=(E[0]-L2*math.sin(r2),E[1]+L2*math.cos(r2))
            f=put(f,sh,(512,487),(165-7*h,335+5*h),.27,-6*h)
            f=put(f,bone,(217*K,322*K),Hn,s*.95,(28)*(1-h)+(-62)*h);f=put(f,rl,(240*K,184*K),E,s*.8,al)
            if h>.8:
                D=Image.new('RGB',(W,H));d=ImageDraw.Draw(D);c=(225,275);rr=random.Random(int(p*9))
                for i in range(14):
                    an=rr.random()*TAU;l=rr.uniform(35,85);d.line((c[0]+10*math.cos(an),c[1]+10*math.sin(an),c[0]+l*math.cos(an),c[1]+l*math.sin(an)),fill=(255,200,90),width=4)
                d.ellipse((c[0]-20,c[1]-20,c[0]+20,c[1]+20),fill=(255,240,190));f=Image.fromarray(np.clip(np.array(f).astype(int)+np.array(D.filter(ImageFilter.GaussianBlur(1.5))),0,255).astype('uint8'));f=f.transform((W,H),Image.AFFINE,(1,0,5,0,1,-5))
            yield f
    if k=='sixseven':
        b=bright(raw('raw/paws39'),1.25,1.12,1.25);fo=ImageFont.truetype(FB,120)
        for p in t:
            s=math.sin(TAU*p);f=warp(b,[(75*K,195*K,95*K,95*K,0,-34*K*s*.8),(345*K,215*K,70*K,85*K,0,34*K*s*.8),(305*K,100*K,110*K,100*K,5*s*K,4*K*math.cos(2*TAU*p))])
            f=crop(f,0,0,893);D=ImageDraw.Draw(f);
            for ch,x,y,c in(('6',107,112-36*s,(255,225,30)),('7',505,158+42*s,(255,60,130))):D.text((x,y),ch,font=fo,fill=c,anchor='mm',stroke_width=9,stroke_fill=(20,10,30))
            yield f
    if k=='capybara':
        b=raw('raw/capybara28');c=cut('capybara28',1.3);o=raw('raw/orange1').convert('RGBA');m=Image.new('L',o.size);ImageDraw.Draw(m).ellipse((8,30,588,582),fill=255);o.putalpha(m.filter(ImageFilter.GaussianBlur(2)));o=bright(o,1.05,1.05,1.15)
        # 上に余白を足す
        a=np.array(inpaint(b,cut('capybara28')));b2=Image.fromarray(cv2.copyMakeBorder(a,150,0,0,0,cv2.BORDER_REFLECT));c2=Image.new('RGBA',b2.size);c2.paste(c,(0,150))
        rr=random.Random(5);R=[(x,rr.random(),rr.choice((-1,1)),rr.uniform(.09,.13)) for x in(45,120,195,560,610,255)]
        for p in t:
            a=TAU*p;f=crop(b2,60,60,964*.9)
            for i,(x,v,sp,s) in enumerate(R[:]):
                yv=((v+p)%1)*(H+140)-70;f=put(f,o,(298,306),(x,yv),s,360*p*sp)
            z=W/(964*.9);f=put(f,c2,(640,830),((640-60)*z,(830-60)*z),z,0,1+.012*math.sin(a),1-.012*math.sin(a))
            f=put(f,o,(298,560),(((655-60)*z),(195-60)*z+2*math.sin(a)),.17,3*math.sin(a));yield f
    if k=='dopagaki':
        b=bright(raw('raw/paws16'),1.15,1.05,1.1)
        for i,p in enumerate(t):
            f=b.convert('RGBA');q=Image.new('RGBA',(400,400))
            y,x=np.mgrid[0:400,0:400]-199.5;r=np.hypot(x,y);th=np.arctan2(y,x)/TAU
            for (cx,cy,rad,d) in((193.5,153,27,1),(302,161,27,-1)):
                sp=((d*th+r/62.+p*2)%1)<.45;A=np.zeros((400,400,4),'uint8');A[...,:3]=np.where(sp[...,None],[25,10,45],[255,250,225]);A[r>178,:3]=20;A[...,3]=np.clip((198-r)*40,0,255);e=Image.fromarray(A)
                f=put(f.convert('RGB'),e,(200,200),(cx*K,cy*K),rad*K/200)
            f=crop(f.convert('RGB'),0,0,893);c=[(255,90,140),(90,220,255),(255,220,70),(120,255,130),(190,110,255),(255,140,60)][i//2]
            yy,xx=np.mgrid[0:H,0:W];g=np.clip(1.15-np.hypot((xx-300)/420,(yy-470)/430),0,1)[...,None]*.6;F=np.array(f).astype(float);F=F*(1-g)+np.minimum(255,F*(np.array(c)/150.)+np.array(c)*.12)*g;f=Image.fromarray(np.clip(F,0,255).astype('uint8'))
            D=ImageDraw.Draw(f,'RGBA')
            for col,(x,sp) in enumerate(((8,1),(548,2))):
                for j in range(-1,5):
                    y=(j*160-(p*sp*480))%640-160;h=int((j%3)*2+col)%6;cc=[(255,90,140),(90,220,255),(255,220,70),(120,255,130),(190,110,255),(255,140,60)][h];D.rounded_rectangle((x,y,x+84,y+146),10,fill=cc+(205,));D.polygon([(x+30,y+48),(x+30,y+90),(x+62,y+69)],fill=(255,255,255,235));D.rectangle((x+10,y+118,x+70,y+124),fill=(255,255,255,210))
            yield f
    if k=='odoriko':
        b=raw('raw/boat10');pg=bright(cut('penguin40',.75),1.05,1.1,1.1)
        Lf=[(20,210),(150,198),(160,215),(152,262),(60,325),(20,330)];Rf=[(288,180),(400,200),(400,290),(360,285),(290,250)];pg=part(pg,[(262,92),(290,92),(290,122),(272,124)],1,True)
        body=part(part(pg,Lf,2,True),Rf,2,True);lf,rf=part(pg,Lf,2),part(pg,Rf,2)
        for p in t:
            a=TAU*p;f=crop(b,300+5*math.sin(a),40+7*math.sin(2*a),720);bob=-7*math.sin(2*a)*W/720
            s=.36;tl=9*math.sin(a);x=432+13*math.sin(a);y=476+bob-14*abs(math.sin(a));y=min(y,470)-18;piv=(226*K,455*K);r=math.radians(tl)
            J=lambda q:(x+((q[0]*K-piv[0])*math.cos(r)-(q[1]*K-piv[1])*math.sin(r))*s,y+((q[0]*K-piv[0])*math.sin(r)+(q[1]*K-piv[1])*math.cos(r))*s)
            f=put(f,rf,(293*K,205*K),J((293,205)),s,tl-30+42*math.sin(a));f=put(f,body,piv,(x,y),s,tl);f=put(f,lf,(154*K,218*K),J((154,218)),s,tl+30+42*math.sin(a))
            g=Image.new('RGBA',pg.size);d=ImageDraw.Draw(g);d.rounded_rectangle((200*K,118*K,241*K,147*K),20,fill=(8,8,12,255),outline=(255,215,60,255),width=8);d.rounded_rectangle((246*K,117*K,274*K,143*K),18,fill=(8,8,12,255),outline=(255,215,60,255),width=8);d.line((238*K,127*K,250*K,126*K),fill=(8,8,12,255),width=9);d.line((202*K,126*K,186*K,120*K),fill=(255,215,60,255),width=8);d.line((209*K,138*K,219*K,125*K),fill=(230,235,245,255),width=9);d.line((254*K,137*K,261*K,124*K),fill=(230,235,245,255),width=8);f=put(f,g,piv,(x,y),s,tl);yield f
    if k=='spiki':
        c=bright(cut('r_pumpkin'),1.35,1.05,1.1);yy,xx=np.mgrid[0:H,0:W];g=np.exp(-(((xx-320)/330)**2+((yy-230)/260)**2))[...,None];bg=Image.fromarray((np.array([95,45,150])*g+np.array([18,8,38])).astype('uint8'))
        for p in t:
            a=TAU*p;m=math.sin(2*a);q=warp(c,[(310*K,315*K,95*K,60*K,0,0)]) if 0 else c
            arr=np.array(c);h,w=arr.shape[:2];Y,X=np.mgrid[0:h,0:w].astype(np.float32);G=np.exp(-(((X-310*K)/(95*K))**2+((Y-312*K)/(55*K))**2)**2);mp=Y-(Y-312*K)*G*(.3*m);c2=Image.fromarray(cv2.remap(arr,X,mp,cv2.INTER_LINEAR))
            piv=(250*K,425*K);tl=6*math.sin(a);x,y,s=320+10*math.sin(a),468-16*abs(math.sin(a)),.505;f=put(bg,c2,piv,(x,y),s,tl,1+.02*m,1-.02*m)
            T=Image.new('RGBA',c.size);d=ImageDraw.Draw(T)
            for ex,ey in((185,232),(345,190)):
                for j in range(3):
                    u=(j/3+p)%1;Y0=ey*K+30+u*u*380+u*60;R=(20+34*min(1,u*2.2));X0=ex*K+(ex-265)*.5*u
                    d.ellipse((X0-R,Y0-R,X0+R,Y0+R),fill=(120,205,255,245));d.polygon([(X0-R*.92,Y0-R*.4),(X0,Y0-R*2.5),(X0+R*.92,Y0-R*.4)],fill=(120,205,255,245));d.ellipse((X0-R*.55,Y0-R*.2,X0-R*.1,Y0+R*.45),fill=(245,252,255,255))
            f=put(f,T,piv,(x,y),s,tl);yield f
    if k=='dam':
        b=raw('r_dam');A=np.array(b).astype(np.float32);h,w=A.shape[:2];y,x=np.mgrid[0:h,0:w].astype(np.float32)
        L=A.min(2);m=((L>150)&(y>250)).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),7);rng=np.random.RandomState(2);nz=cv2.GaussianBlur(np.tile(rng.rand(512,1024).astype(np.float32),(3,1)),(0,0),4,sigmaY=26)[512:1024];nz=(nz-nz.min())/(nz.max()-nz.min())
        for i,p in enumerate(t):
            n1=np.roll(nz,int(p*512),0);n=np.concatenate([n1,n1],0)[:h,:w];n2=np.concatenate([np.roll(nz[:,::-1],int(p*1024),0)]*2,0)[:h,:w]
            fall=((n*.6+n2*.4)-.5)*2;d=26*m*fall;F=cv2.remap(A,x+d,y-d*1.6,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);F*=1-(m*np.clip(.5-n*n2*1.5,0,.34))[...,None]*np.array([1,.8,.62])
            sx,sy=[(0,0),(9,-6),(-8,7),(6,8),(-9,-5),(4,-8)][i%6];z=940-18*math.sin(TAU*p*2);f=crop(Image.fromarray(np.clip(F,0,255).astype('uint8')),(1024-z)/2+sx,(768-z*.75)/2-10+sy,z);yield f
    if k=='ikebukuro':
        b=raw('raw/yama5');bg=b.copy()
        for i,p in enumerate(t):
            j=[0,-5,-1,0,-4,0,0,-5,-1,0,-4,0][i];q=crop(b,0,0,886)
            # 奥の一点へ向かって流れる = 電車が入ってくる
            z=1-.05*(1-math.cos(TAU*p))/2;c=(790,235);A=np.array(b);acc=0
            for u in(0,.012,.024):
                M=np.array([[z-u,0,c[0]*(1-z+u)],[0,z-u,c[1]*(1-z+u)+j]]);acc=acc+cv2.warpAffine(A,np.array(M,float),b.size,flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(float)/3
            f=crop(Image.fromarray(acc.astype('uint8')),0,0,886)
            f=put(f,cut('yama5',1.1),(c[0],c[1]),(c[0]*W/886,(c[1]+j*1.6)*W/886),W/886*(1.12-.16*(1+math.cos(TAU*p))/2),.8*math.sin(2*TAU*p));yield f
    if k=='shake':
        b=raw('r_salmon');c=cut('r_salmon',1.2);c=part(c,[(75,0),(200,0),(195,60),(150,32),(90,28)],3,True);bg=inpaint(b,cut('r_salmon'));h=raw('raw/hat1').convert('RGBA');h=part(h,[(272,152),(326,60),(342,60),(352,82),(334,100),(326,178),(300,160)],2);h=bright(h,1.5,1.1,1.2);C=np.array(c).astype(np.float32);C[...,:3]*=C[...,3:]/255;hh,w=C.shape[:2];y,x=np.mgrid[0:hh,0:w].astype(np.float32)
        for p in t:
            a=TAU*p;f=lambda X:78*(X/870.)**1.5*math.sin(a)+16*np.sin(a*2-X/170.);oy=70
            dy=78*(x/870.)**1.5*math.sin(a)+16*np.sin(a*2-x/170.);q=cv2.remap(C,x,y-dy-oy,cv2.INTER_LINEAR);wb=warp(bg,[(600,350,400,300,18*math.sin(a),14*math.cos(a))]);F=np.array(wb).astype(np.float32);F=F*(1-q[...,3:]/255)+q[...,:3];im=Image.fromarray(np.clip(F,0,255).astype('uint8'))
            X=560.;Y=237+oy+float(f(X));ang=math.degrees(math.atan2(float(f(X+20)-f(X-20)),40));im=put(im,h,(305*K,163*K),(X,Y),1.5,ang+22)
            rr=random.Random(4);D=ImageDraw.Draw(im,'RGBA')
            for _ in range(22):
                u=rr.random();vx,vy=rr.uniform(-160,240),rr.uniform(230,430);T=(u+p)%1;px,py=560+vx*T*1.6,560-vy*T*2+620*T*T;R=rr.uniform(4,11);D.ellipse((px-R,py-R,px+R,py+R),fill=(225,240,250,210))
            yield crop(im,30,0,885)
    if k=='neko':
        b=raw('r_neko');c=cut('r_neko');a=np.array(b);bg=inpaint(b,c,40).filter(ImageFilter.GaussianBlur(9))
        for p in t:
            a=TAU*p;s=math.sin(a);f=bg.copy();f=put(f,c,(330,860),(400+22*s,950-10*abs(s)),1.17,-7+9*s,1,1+.025*math.cos(2*a));yield crop(f,0,15,1024)
A='ehho penguin skeleton sixseven capybara dopagaki odoriko spiki dam ikebukuro shake neko'.split()
if __name__=='__main__':
    for k in sys.argv[1:]:
        for i,f in enumerate(scenes(k)):f.save(f'{S}ph/{k}_{i}.png')
        print(k)
