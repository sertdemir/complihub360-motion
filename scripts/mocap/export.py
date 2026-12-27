import numpy as np, json, sys
sys.path.insert(0,'/tmp/sf/mocap/code'); from bvh import load
J={'hip':'Hips','sp1':'LowerBack','sp2':'Spine','sp3':'Spine1','neck':'Neck1','head':'Head','top':'Head_end',
   'shL':'LeftArm','elL':'LeftForeArm','wrL':'LeftHand','shR':'RightArm','elR':'RightForeArm','wrR':'RightHand',
   'hjL':'LeftUpLeg','knL':'LeftLeg','anL':'LeftFoot','toL':'LeftToeBase','teL':'LeftToeBase_end',
   'hjR':'RightUpLeg','knR':'RightLeg','anR':'RightFoot','toR':'RightToeBase','teR':'RightToeBase_end'}
def clip(id,a=0,b=None,fps=60):
    n,P,dt=load(f'/tmp/sf/mocap/data/{id}.bvh'); P=P[a:b]
    up=np.array([0,1,0.]); r=(P[:,n.index('RightUpLeg')]-P[:,n.index('LeftUpLeg')]).mean(0); r[1]=0; r/=np.linalg.norm(r)
    f=np.cross(up,r)
    trav=P[-1,0]-P[0,0]; trav[1]=0
    if np.linalg.norm(trav)>20: f=trav/np.linalg.norm(trav); r=np.cross(f,up)
    idx=[n.index(v) for v in J.values()]
    X=P[:,idx]@f; Y=P[:,idx,1]; Z=P[:,idx]@r
    floor=np.percentile(np.minimum(Y[:,list(J).index('toL')],Y[:,list(J).index('toR')]),2)
    H=np.percentile(Y[:,list(J).index('top')],90)-floor
    X/=H; Y=(Y-floor)/H; Z/=H
    step=round(1/dt/fps); X=X[::step];Y=Y[::step];Z=Z[::step]
    hx=X[:,0].copy(); X=X-hx[:,None]
    return dict(x=X,y=Y,z=Z,hx=hx)
def loop(c):
    # Periode über Fußabstand finden, Enden überblenden
    k=list(J); d=c['x'][:,k.index('anL')]-c['x'][:,k.index('anR')]; F=len(d)
    best=min(range(25,F-8),key=lambda p:np.abs(d[p:]-d[:F-p]).mean()+0.002*abs(p-40)*0) if F>40 else F
    w=min(8,F-best)
    for a in 'xyz':
        A=c[a][:best].copy()
        for i in range(w):
            m=(i+1)/(w+1); A[i]=c[a][best+i]*(1-m)+A[i]*m
        c[a]=A
    v=np.diff(c['hx'])[:best].mean(); c['hx']=np.arange(best)*v; c['period']=best; return c
out={}
out['run']=loop(clip('09_01'))
out['stop']=clip('16_08')
out['jump']=clip('13_40')
out['start']=clip('127_03')
out['walk']=loop(clip('08_01'))
res={'joints':list(J)}
for k,c in out.items():
    res[k]={'n':len(c['x']),'x':np.round(c['x'],4).tolist(),'y':np.round(c['y'],4).tolist(),'z':np.round(c['z'],3).tolist(),'hx':np.round(c['hx'],4).tolist()}
    print(k,len(c['x']),'speed/s %.2f'%((c['hx'][-1]-c['hx'][0])/len(c['hx'])*60), 'hipY %.2f-%.2f'%(c['y'][:,0].min(),c['y'][:,0].max()), c.get('period'))
json.dump(res,open('/home/user/complihub360-motion/sims/trailer-kit/mocap.json','w'),separators=(',',':'))
# Debug-Strichbild
from PIL import Image, ImageDraw
B=[('hip','sp3'),('sp3','neck'),('neck','top'),('shR','elR'),('elR','wrR'),('shL','elL'),('elL','wrL'),('hjR','knR'),('knR','anR'),('anR','teR'),('hjL','knL'),('knL','anL'),('anL','teL')]
k=list(J)
for name,c in out.items():
    N=10; im=Image.new('RGB',(N*220,260),'white'); d=ImageDraw.Draw(im)
    for i in range(N):
        fr=int(i*(len(c['x'])-1)/(N-1))
        for a,b in B:
            col=(200,60,60) if a.endswith('L') else (20,60,50)
            d.line([i*220+110+c['x'][fr,k.index(a)]*200,240-c['y'][fr,k.index(a)]*200,i*220+110+c['x'][fr,k.index(b)]*200,240-c['y'][fr,k.index(b)]*200],fill=col,width=4)
    im.save(f'/tmp/sf/mocap/{name}.png')
