import bpy,numpy as np,sys,json,base64,pathlib
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.obj_import(filepath=sys.argv[-2])
root=pathlib.Path(sys.argv[-1])
objects=sorted([o for o in bpy.context.scene.objects if o.type=='MESH'],key=lambda o:int(o.name.rsplit('_',1)[1]))
weights=[len(o.data.polygons)**.62 for o in objects]
P=[];F=[];C=[];parts=[];start=0
for o,weight in zip(objects,weights):
 i=int(o.name.rsplit('_',1)[1])
 # Keep original sculpted spots and silhouette; use a smaller budget per surface.
 mod=o.modifiers.new('Web silhouette','DECIMATE');mod.ratio=min(1,max(160,34000*weight/sum(weights))/len(o.data.polygons));mod.use_collapse_triangulate=True
 ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ob.to_mesh();me.calc_loop_triangles()
 pos=np.array([ob.matrix_world@v.co for v in me.vertices])[:,[0,2,1]]*[1,1,-1]
 tri=np.array([t.vertices[:] for t in me.loop_triangles],dtype=np.int32)
 keep,idx=np.unique(tri.ravel(),return_inverse=True);pos=pos[keep];tri=idx.reshape(-1,3)
 group='torso';name='spot';color=[58,32,27]
 if i==0: name='onca_corpo';color=[233,149,56]
 elif i==1:group='stand';name='base';color=[145,66,37]
 elif i in (2,4):group='pawL' if i==2 else 'pawR';name='pata';color=[235,156,64]
 elif i in (3,6):name='onca_corpo';color=[219,126,42]
 elif i in (7,10,11,15,16,17,18,22,24,47):group='stand';name='toco';color=[136,75,44]
 elif i==23:group='head';name='onca_cabeca';color=[239,159,69]
 elif i==5:group='crown';name='coroa';color=[255,190,37]
 elif i==13:group='head';name='focinho';color=[247,205,145]
 elif i==29:group='head';name='nariz';color=[42,24,25]
 elif i in (40,44):group='head';name='olho';color=[42,25,16]
 elif i==41:group='head';name='spot'
 # Allow original sculpted details to follow the head and forelegs.
 elif pos[:,1].mean()>.71:group='head'
 elif pos[:,1].mean()<.6 and abs(pos[:,0].mean())<.12 and pos[:,2].mean()>.10:group='pawL' if pos[:,0].mean()>0 else 'pawR'
 col=np.tile(color,(len(pos),1)).astype(float)
 shade=.91+.09*np.clip((pos[:,1]-.1)/.8,0,1)
 col*=shade[:,None];P.append(pos);F.append(tri+start);C.append(col);parts.append([group,len(pos),name]);start+=len(pos);ob.to_mesh_clear()
 print(i,group,len(pos),flush=True)
pos=np.vstack(P);tri=np.vstack(F);colors=np.vstack(C)
assert len(pos)<65536
def enc(x):return base64.b64encode(x.tobytes()).decode()
(root/'src/q.json').write_text(json.dumps([enc(np.rint(pos*24000).astype('<i2')),enc(tri.astype('<u2')),enc(colors.astype('u1'))],separators=(',',':')),encoding='utf8')
f=root/'src/parts.json';data=json.loads(f.read_text());data['q']=parts;f.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf8')
print('COMPLETE',len(pos),len(tri),flush=True)
