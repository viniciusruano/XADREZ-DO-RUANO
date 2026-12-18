"""Convert Blender intermediates to the indexed, quantized web format. Run from project root."""
import base64,json,sys,pathlib
import numpy as np
def rgb(h):return np.array(list(bytes.fromhex(h)),float)
def paint(k,name,x,y,z,n):
 c={'p':'DC8034','q':'F4A13B','b':'C15D34','r':'CE653B','n':'E84320'}[k]
 group='torso'
 if name=='base':
  c='AF5030';group='stand'
 elif k=='n':
  if 'roda' in name:
   c='262131';group='front' if 'dianteira' in name else 'rear'
  elif 'capacete' in name or 'viseira' in name:
   c='202333' if 'viseira' in name else 'F14A20';group='helmet'
  elif 'caixa' in name:group='bag'
  elif 'poeira' in name:c='E5B06B';group='stand'
  elif 'farol' in name:c='FFDE89'
  elif 'garfo' in name:c='F8AB30'
  elif any(t in name for t in ['mao','painel','balanca']):c='272336'
  elif 'perna' in name:c='354158'
  elif 'motor' in name or 'escapamento' in name:c='5F5351'
 elif k=='p':
  if 'orelha' in name:
   group='earL' if 'dir' in name else 'earR';c='B35424'
  elif name=='coleira':c='FFB913'
  elif 'olho' in name or name=='nariz':group='head';c='27171A'
  elif name=='lingua':group='head';c='FB7062'
  elif name=='cabeca':group='head'
  elif name=='rabo':group='tail'
  elif 'dianteira' in name:group='pawL' if 'dir' in name else 'pawR'
 elif k=='q':
  if 'coroa' in name:group='crown';c='FFBD26'
  elif 'coleira' in name:c='FFBE27'
  elif 'orelha' in name or name=='focinho':group='head';c='452023'
  elif 'cabeca' in name:group='head'
  elif name=='toco':group='stand';c='8C462B'
  elif name=='rabo':group='tail'
  elif 'dianteira' in name:group='pawL' if 'dir' in name else 'pawR'
 elif k=='b':
  if 'folha' in name:group='leaf'+str(int(name[-2:]));c='337244'
  if 'terra' in name:c='4C2B23'
  if 'borda' in name:c='D87945'
 elif k=='r':
  if name in ('tampa','botao'):group='lid';c='C85B31'
  if name=='torneira':group='tap';c='91291A'
 colors=np.tile(rgb(c),(len(x),1))
 if k=='p' and group=='head' and name=='cabeca':
  mask=np.exp(-((x-4)**2+(y-39.6)**2+(z-13)**2)/11)
  colors+=mask[:,None]*[24,36,32]
 if k=='b' and 'folha' in name:
  pts=np.array([x,z]).T;pts-=pts.mean(axis=0)
  axis=np.linalg.eigh(pts.T@pts)[1][:,-1]
  u=pts@axis
  # Estimate leaf edge in horizontal bands so the trim narrows at the tip.
  for j in range(len(u)):
   sl=u[np.abs(y-y[j])<1.1]
   if min(u[j]-sl.min(),sl.max()-u[j])<.72:colors[j]=rgb('E4B537')
   elif np.sin(y[j]*1.24+.35*np.sin(x[j]*1.3)+z[j]*.35)>.05:colors[j]=rgb('729641')
 if k=='q' and name=='toco':
  colors*=(1+.12*np.sin(29*np.arctan2(x,z)+.32*y))[:,None]
 if k=='q' and 'cabeca' in name:
  colors+=np.exp(-((x+1)**2+(y-59.5)**2+(z-17)**2)/13)[:,None]*[12,43,53]
 if k=='n' and group in ('rear','front'):
  cy,cz=(19.2,-5.7) if group=='rear' else (36.6,16.1)
  colors[(z-cz)**2+(y-cy)**2<4.6**2]=rgb('F5A22C')
 return group,colors
def encode(x):return base64.b64encode(x.tobytes()).decode()
parts={}
for k,height in zip('pnbrq',(50,58,64,58,76)):
 data=np.load(pathlib.Path(sys.argv[1])/(k+'.npz'))
 pos,tri,ao,names=[data[i] for i in ('xyz','tri','ao','names')]
 keep,idx=np.unique(tri.ravel(),return_inverse=True)
 pos=pos[keep];names=names[keep];ao=ao[keep]
 colors=np.zeros_like(pos);spans=[]
 for name in dict.fromkeys(names.tolist()):
  mask=names==name
  group,col=paint(k,name,*pos[mask].T,data['normal'][keep][mask])
  colors[mask]=col
  spans.append([group,int(mask.sum()),name])
 colors*=np.clip(1-.57*ao[:,None],.46,1)
 if len(keep)>65535:raise ValueError("Index buffer overflow")
 parts[k]=spans
 output=[encode(np.rint(pos/height*24000).astype('<i2')),encode(idx.astype('<u2')),encode(np.clip(colors,0,255).astype('u1'))]
 pathlib.Path('src',k+'.json').write_text(json.dumps(output,separators=(',',':')),encoding='utf8')
 print(k,len(keep),len(tri))
pathlib.Path('src','parts.json').write_text(json.dumps(parts,separators=(',',':'))+'\n',encoding='utf8')
