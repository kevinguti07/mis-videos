"""Limpia la voz y la mezcla con efectos y musica a -14 LUFS.
Uso: python3 scripts/mezcla.py <carpeta_proyecto> [musica.mp3 segundo_inicial]   ->  <carpeta_proyecto>/final.wav"""
import json,subprocess,numpy as np,sys
from pathlib import Path
P=Path(sys.argv[1]).resolve();R=Path(__file__).resolve().parents[1];SFX=R.parent/'assets/sfx'
SR=48000;E=json.load(open(R/'src/edl.json'));N=E['total']*SR//30
def dec(f,af='anull',ss=None):
    r=subprocess.run(['ffmpeg','-v','error']+(['-ss',str(ss)] if ss else [])+['-i',f,'-vn','-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).copy()
db=lambda x:10**(x/20)
AF='highpass=f=85,afftdn=nr=8:nf=-50,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1.2:g=2.5,deesser=i=0.25,acompressor=threshold=-22dB:ratio=3:attack=8:release=140:makeup=2'
W={}
voz=np.zeros((N,2),np.float32);fd=int(.018*SR);act=np.zeros(N,np.float32)
for c,a,o,n in E['voice']:
    V=W[c] if c in W else W.setdefault(c,dec(P/f'src/{c}.mp4',AF))
    L=n*SR//30;i=round(a*SR);s=V[i:i+L].copy();q=np.sqrt((s**2).mean());s*=np.clip(.1/max(q,1e-4),.6,1.9);r=np.linspace(0,1,fd)[:,None];s[:fd]*=r;s[-fd:]*=r[::-1]
    p=o*SR//30;voz[p:p+len(s)]+=s;act[p:p+L]=1
if act.any():voz*=db(-17)/max(1e-6,np.sqrt((voz[act>0]**2).mean()))
fx=np.zeros((N,2),np.float32)
def put(name,fr,g,off=0,cut=None,ss=None,fade=0):
    x=dec(SFX/f'{name}.mp3',ss=ss)
    if cut:x=x[:int(cut*SR)]
    x*=db(g)/max(1e-4,np.abs(x).max())
    if fade:k=int(fade*SR);x[-k:]*=np.linspace(1,0,k)[:,None]
    p=int(fr/30*SR+off*SR)
    if p<0:x=x[-p:];p=0
    x=x[:N-p];fx[p:p+len(x)]+=x
sh=E['shots'];pk=lambda n:np.abs(dec(SFX/f'{n}.mp3')).max(1).argmax()/SR
w=pk('whoosh-short')
put('impact-bass-1',0,-9)
h=E['gancho']['hasta'];post=[q for q in sh if q['from_']>=h]
for q in sh[1:]:
    if q['from_']<=h:put('whoosh-short',q['from_'],-15,-w)
put('riser',h,-15,-1.95,1.95,10.03-2.05)
for s in post:
    if s['flash']:put('whoosh',s['from_'],-13,-w)
imp=0;lp=-99
for c in E['caps']:
    for q in c['words']:
        if q['text'].isupper():
            g=q['size']>=180;put('impact-bass-1' if g else 'pop',q['at'],-13 if g else -17)
        elif q['accent'] and q['at']-lp>60:put('click-soft',q['at'],-19);lp=q['at']
for l in E['lists']:
    for k in l['at']:put('ping',k,-20)
for q in sh:
    if q['speed']>=3:put('sparkle',q['from_']+4,-17);put('whoosh-cinematic',q['from_'],-17,0,2.3,None,.6)
put('impact-bass-1',E['cierre']['desde']+8,-9);put('chime',E['cierre']['desde']+16,-17);E['cierre']['contacto'] and put('pop',E['cierre']['desde']+28,-14)
mix=voz+fx
if len(sys.argv)>2:
    m=dec(sys.argv[2],ss=float(sys.argv[3]) if len(sys.argv)>3 else None)[:N];m=np.pad(m,((0,N-len(m)),(0,0)))
    m/=np.sqrt((m**2).mean());g=np.where(act>0,-17-20.,-17-9.)
    k=int(.35*SR);c=np.cumsum(np.pad(g,(k,k),'edge'));g=((c[2*k:]-c[:-2*k])/(2*k))[:N]
    fi=np.minimum(1,np.arange(N)/(.15*SR))*np.minimum(1,(N-np.arange(N))/(1.4*SR));mix=mix+m*(db(g)*fi)[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',str(P/'mezcla.wav')],input=mix.astype(np.float32).tobytes(),check=True)
L='loudnorm=I=-14:TP=-1.5:LRA=9'
o=subprocess.run(['ffmpeg','-hide_banner','-i',str(P/'mezcla.wav'),'-af',L+':print_format=json','-f','null','-'],capture_output=True,text=True).stderr
j=json.loads(o[o.rindex('{'):o.rindex('}')+1])
# ganancia + limitador: conserva la dinamica
G=-14-float(j['input_i'])
subprocess.run(['ffmpeg','-v','error','-y','-i',str(P/'mezcla.wav'),'-af',f'volume={G}dB,alimiter=limit=0.8:attack=4:release=60:level=0','-ar','48000',str(P/'final.wav')],check=True)
print('entrada',j['input_i'],'pico',j['input_tp'])
