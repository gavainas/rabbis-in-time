import numpy as np, scipy.signal as sig, json, wave
sr=48000
a=np.zeros((sr*30,2))
rng=np.random.default_rng(4)
def mix(t,w,lvl,pan=0):
 k=round(sr*t);n=min(len(w),len(a)-k)
 if n<=0:return
 a[k:k+n]+=w[:n,None]*lvl*np.sqrt([1-pan,1+pan])
def hz(k):return 146.832*2**(k/12)
def tone(t,f,d,v,kind='sine',end=None,pan=0):
 x=np.arange(int(sr*d))/sr
 p=np.cumsum(f*((end or f)/f)**(x/d))/sr
 s=np.sin(2*np.pi*p)
 if kind=='reed':
  p=2*np.pi*p+.05*np.sin(x*36)
  w=np.sin(p)+.4*np.sin(3*p)+.19*np.sin(5*p)+.1*np.sin(2*p)+.07*np.sin(7*p)
  w*=np.minimum(1,x*110)*np.minimum(1,(d-x)*40)*np.exp(-x/d*1.35)
 elif kind=='bass':w=np.tanh(1.6*(s+.27*np.sin(p*4*np.pi)+.15*np.sin(p*6*np.pi)))*np.minimum(1,x*350)*np.minimum(1,(d-x)*45)*np.exp(-x/d*.84)
 elif kind=='bell':w=(s+.39*np.sin(2*np.pi*p*2.002)+.15*np.sin(2*np.pi*p*3.984))*np.exp(-x/d*5)
 else:
  w={'sine':s,'triangle':np.arcsin(s)*.6366,'square':np.tanh(4*s),'sawtooth':(2*(p%1)-1)}[kind]*np.exp(-6*x/d)
 w*=np.minimum(1,x*2000)*np.minimum(1,(d-x)*320)
 mix(t,w,v,pan)
def noise(t,d,lo,hi,v,rev=False,pan=0):
 x=np.arange(int(sr*d))/sr
 w=sig.sosfilt(sig.butter(3,[lo,hi],fs=sr,btype='band',output='sos'),rng.normal(size=len(x)))
 w=w/(np.std(w)+1e-8)*np.exp(-5*x/d)*np.minimum(1,x*650)
 mix(t,w[::-1] if rev else w,v,pan)
dt=30/288
for k in range(0,288):
 t=k*dt;j=k%16;q=k//16
 if k<24:
  if k in [0,4,8,10,12,16,20]:tone(t,hz({0:12,4:13,8:16,10:17,12:19,16:16,20:13}[k]),1.1,.14,'bell',pan=.25*(-1)**(k//4))
  if k%4==0:noise(t,.07,980,2300,.036)
  continue
 if 108<=k<140:
  if k%4==0:tone(t,hz([0,7,12,13,16,17,19,24][(k-108)//4]),1.68,.17,'bell',pan=.4*(-1)**(k//4))
  continue
 if k>=280:break
 j=(k-24)%16;q=(k-24)//16
 base=[0,0,1,0,5,7,1,0,0,5,1,7,0,1,7,0][q]
 if j in [0,6,8,11] or j==14 and q%2:
  tone(t,158,.33,.54,'sine',24);noise(t,.033,1650,6100,.077)
 if j in [4,12] or (k>248 and k<260 and k%2==0):
  tone(t,252,.19,.26,'sine',102);noise(t,.22,950,9700,.145);noise(t+.014,.13,400,3400,.067)
 if j%2==0:noise(t,.155 if j in [6,14] else .061,7300,14900,.041,pan=.33*(-1)**(j//2))
 if j%2==0:tone(t,hz(-12+base+[0,0,7,12,0,7,0,12][j//2]),.194,.212,'bass')
 if j%4==2:
  for n in [0,7,4 if base==0 else 3]:tone(t,hz(base+n),.148,.068,'reed',pan=-.41)
 motifs=[[0,1,4,None,5,4,1,None,0,None,7,None,5,4,1,None],[7,None,8,7,5,None,4,5,7,None,12,None,10,None,8,7],[8,None,7,5,4,5,7,None,5,None,4,1,4,None,1,None],[0,None,4,5,7,None,5,4,1,None,0,None,None,None,-2,1]]
 n=motifs[q%4][j]
 if n!=None:
  f=hz(n+12)
  dur=.172 if j<15 and motifs[q%4][j+1] is None else .094
  tone(t,f,dur,.127,'reed',f*(1.008 if j%2 else .996),.17)
  tone(t,f*1.004,dur+.02,.047,'reed',pan=-.36)
  tone(t+.31,f,.19,.021,'bell',pan=.58)
  if q>=10:tone(t,f/2,dur,.071,'reed',pan=-.22)
a=a[int(2.5*sr):int(11.7*sr)]*.52
for start,rate in [(2,1),(4.4,2)]:
 for i in [19,34,40]:
  t=start+rate*i/30
  noise(t-.21,.21,430,2180,.102,True)
  tone(t,154,.37,.45,'sine',33)
  noise(t,.26,73,2240,.22)
a=np.tanh(a*1.5)*.92
a[-17000:]*=np.linspace(1,0,17000)[:,None]
with wave.open('/tmp/jabad/combo.wav','wb') as w:
 w.setparams((2,2,sr,0,'NONE','none'));w.writeframes(np.int16(a*32767).tobytes())
