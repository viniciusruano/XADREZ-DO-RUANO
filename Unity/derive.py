import bpy,sys,pathlib,struct
root=pathlib.Path(sys.argv[-1])
for key,name in zip("pnbrqk","PEAO CAVALO BISPO TORRE RAINHA REI".split()):
 bpy.ops.wm.read_factory_settings(use_empty=True)
 path=sorted(root.glob(name+"/*_v*_partes.glb"))[-1]
 bpy.ops.import_scene.gltf(filepath=str(path))
 with open("Derived/"+key+".bytes","wb") as f:
  for o in list(bpy.context.scene.objects):
   if o.type!="MESH":continue
   mod=o.modifiers.new("Mobile","DECIMATE")
   mod.ratio=min(1,1500/len(o.data.polygons))
   ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
   m=ob.to_mesh()
   m.calc_loop_triangles()
   print(key,o.name,len(m.loop_triangles),flush=True)
   f.write(o.name.encode()+b"\n"+struct.pack("<ii",len(m.vertices),len(m.loop_triangles)))
   for v in m.vertices:
    x,y,z=ob.matrix_world@v.co
    f.write(struct.pack("<fff",x,z,y))
   for t in m.loop_triangles:f.write(struct.pack("<iii",*t.vertices))
   ob.to_mesh_clear()

