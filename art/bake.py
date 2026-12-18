import sys, pathlib, math, bpy, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
root,out=map(pathlib.Path,sys.argv[-2:])
for key,prefix,budget in zip('pnbrq','PEAO CAVALO BISPO TORRE RAINHA'.split(),[11000,21600,13300,10800,26800]):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 source=sorted(root.glob(prefix+'/*_v*_partes.glb'))[-1]
 bpy.ops.import_scene.gltf(filepath=str(source))
 objects=sorted([o for o in bpy.context.scene.objects if o.type=='MESH'],key=lambda o:o.name)
 weights=[len(o.data.polygons)**.71 for o in objects]
 P=[];F=[];N=[];names=[];start=0
 for o,weight in zip(objects,weights):
  mod=o.modifiers.new('Silhouette','DECIMATE')
  mod.ratio=min(1,max(300,budget*weight/sum(weights))/len(o.data.polygons))
  mod.use_collapse_triangulate=True
  ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get());m=ob.to_mesh();m.calc_loop_triangles()
  pos=np.array([ob.matrix_world@v.co for v in m.vertices])[:,[0,2,1]]*[1000,1000,-1000]
  if key=='n':pos=pos[:,[2,1,0]]*[-1,1,1]
  tri=np.array([t.vertices[:] for t in m.loop_triangles],dtype=np.int32)
  F.append(tri+start);P.append(pos);start+=len(pos)
  names.extend([o.name.split('_',1)[1]]*len(pos));ob.to_mesh_clear()
 pos=np.vstack(P);tri=np.vstack(F)
 a,b,c=pos[tri].transpose(1,0,2)
 f=np.cross(b-a,c-a)
 normal=np.zeros_like(pos)
 for j in range(3):np.add.at(normal,tri[:,j],f)
 normal/=np.maximum(1e-12,np.linalg.norm(normal,axis=1)[:,None])
 tree=BVHTree.FromPolygons(pos.tolist(),tri.tolist(),all_triangles=True)
 dirs=[]
 for i in range(44):
  z=(i+.5)/22-1;r=math.sqrt(1-z*z);theta=i*2.399963
  dirs.append(Vector((r*math.sin(theta),z,r*math.cos(theta))))
 ao=[]
 for v,n in zip(pos,normal):
  n=Vector(n);v=Vector(v)+n*.09
  shade=0
  for d in dirs:
   co=d.dot(n)
   if co<.07:continue
   hit=tree.ray_cast(v,d,12)[3]
   if hit is not None:shade+=co*(1-hit/12)
  ao.append(min(shade/11,1))
 ao=np.array(ao)
 for j in range(3):
  v=tri.ravel();faces=np.mean(ao[tri],axis=1)
  ao=ao*.55+.45*np.bincount(v,np.repeat(faces,3),minlength=len(pos))/np.maximum(1,np.bincount(v,minlength=len(pos)))
 np.savez(out/(key+'.npz'),xyz=pos,tri=tri,names=np.array(names),normal=normal,ao=ao)
 print(key,len(pos),len(tri),ao.mean(),flush=True)
