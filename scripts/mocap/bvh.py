import numpy as np, sys, json
def load(path):
    L=open(path).read().split('\n'); i=0
    names=[];parent=[];offs=[];chans=[];stack=[]
    while not L[i].startswith('MOTION'):
        t=L[i].split()
        if not t: i+=1; continue
        if t[0] in('ROOT','JOINT'):
            names.append(t[1]);parent.append(stack[-1] if stack else -1);stack.append(len(names)-1);chans.append([])
        elif t[0]=='End':
            names.append(names[stack[-1]]+'_end');parent.append(stack[-1]);stack.append(len(names)-1);chans.append([])
        elif t[0]=='OFFSET': offs.append([float(x) for x in t[1:4]])
        elif t[0]=='CHANNELS': chans[stack[-1]]=t[2:]
        elif t[0]=='}': stack.pop()
        i+=1
    n=int(L[i+1].split()[1]); dt=float(L[i+2].split()[2])
    D=np.array([[float(x) for x in l.split()] for l in L[i+3:i+3+n] if l.strip()])
    offs=np.array(offs)
    def rot(ax,a):
        c,s=np.cos(a),np.sin(a); R=np.zeros(a.shape+(3,3))
        if ax=='X': R[...,0,0]=1;R[...,1,1]=c;R[...,1,2]=-s;R[...,2,1]=s;R[...,2,2]=c
        if ax=='Y': R[...,1,1]=1;R[...,0,0]=c;R[...,0,2]=s;R[...,2,0]=-s;R[...,2,2]=c
        if ax=='Z': R[...,2,2]=1;R[...,0,0]=c;R[...,0,1]=-s;R[...,1,0]=s;R[...,1,1]=c
        return R
    F=len(D); P=np.zeros((F,len(names),3)); G=[None]*len(names); col=0
    for j,nm in enumerate(names):
        R=np.tile(np.eye(3),(F,1,1)); T=np.tile(offs[j],(F,1))
        for c in chans[j]:
            v=D[:,col]; col+=1
            if c.endswith('position'): T=T.copy(); T[:,'XYZ'.index(c[0])]=v if parent[j]<0 else T[:,'XYZ'.index(c[0])]
            else: R=R@rot(c[0],np.radians(v))
        if parent[j]<0: P[:,j]=T; G[j]=R
        else:
            p=parent[j]; P[:,j]=P[:,p]+np.einsum('fij,fj->fi',G[p],T); G[j]=G[p]@R
    return names,P,dt
if __name__=='__main__':
    for p in sys.argv[1:]:
        try:
            n,P,dt=load(p); h=P[:,n.index('Hips')]; v=np.linalg.norm(np.diff(h[:,[0,2]],axis=0),axis=1)/dt
            k=max(1,len(v)//6); hand=P[:,n.index('RightHand'),1]-P[:,n.index('Head'),1]
            print(p.split('/')[-1],'frames',len(P),'dur %.1f'%(len(P)*dt),'speed',[int(v[i*k:(i+1)*k].mean()) for i in range(6)],'hand-head max %.0f'%hand.max(),'hipY %.0f-%.0f'%(h[:,1].min(),h[:,1].max()))
        except Exception as e: print(p,'ERR',e)
