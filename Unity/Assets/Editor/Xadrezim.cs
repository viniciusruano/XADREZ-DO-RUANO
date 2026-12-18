using UnityEditor;
using UnityEngine;
using System.IO;
using System;
using UnityEditor.SceneManagement;

public static class Xadrezim {
 [Serializable] class Packed {public string[] data;}
 static Material Paint(Color color){
  var mat=new Material(Shader.Find("Universal Render Pipeline/Lit")??Shader.Find("Standard"));
  mat.color=color;return mat;
 }
 static Mesh Read(char id){
  var path=Path.Combine(Application.dataPath,"..","..","src",id+".json");
  var raw=JsonUtility.FromJson<Packed>("{\"data\":"+File.ReadAllText(path)+"}").data;
  byte[] xyz=Convert.FromBase64String(raw[0]),idx=Convert.FromBase64String(raw[1]),rgb=Convert.FromBase64String(raw[2]);
  var vertices=new Vector3[xyz.Length/6];var colors=new Color32[vertices.Length];var faces=new int[idx.Length/2];
  for(int i=0;i<vertices.Length;i++){
   vertices[i]=new Vector3(BitConverter.ToInt16(xyz,6*i),BitConverter.ToInt16(xyz,6*i+2),-BitConverter.ToInt16(xyz,6*i+4))/24000f;
   colors[i]=new Color32(rgb[i*3],rgb[i*3+1],rgb[i*3+2],255);
  }
  for(int i=0;i<faces.Length;i+=3){
   faces[i]=BitConverter.ToUInt16(idx,2*i);faces[i+1]=BitConverter.ToUInt16(idx,2*i+4);faces[i+2]=BitConverter.ToUInt16(idx,2*i+2);
  }
  var mesh=new Mesh{name="Xadrezim "+id,vertices=vertices,colors32=colors,triangles=faces};mesh.RecalculateNormals();mesh.RecalculateBounds();return mesh;
 }
 [MenuItem("Xadrezim/Prévia da coleção")]
 public static void Preview(){
  var root=new GameObject("Xadrezim • Brazilian Core");Undo.RegisterCreatedObjectUndo(root,"Prévia Xadrezim");
  var navy=Paint(new Color32(17,44,89,255));var cream=Paint(new Color32(244,226,190,255));
  for(int z=0;z<8;z++)for(int x=0;x<8;x++){
   var tile=GameObject.CreatePrimitive(PrimitiveType.Cube);tile.transform.parent=root.transform;
   tile.transform.localScale=new Vector3(.99f,.1f,.99f);tile.transform.position=new Vector3(x-3.5f,-.05f,z-3.5f);
   tile.GetComponent<Renderer>().sharedMaterial=(x+z)%2==0?navy:cream;
  }
  int i=0;
  foreach(char k in "pnqk"){
   var obj=new GameObject(k.ToString());obj.transform.parent=root.transform;obj.transform.position=new Vector3(i++-1.5f,0,-.5f);
   obj.AddComponent<MeshFilter>().sharedMesh=Read(k);obj.AddComponent<MeshRenderer>().sharedMaterial=cream;
  }
  Selection.activeObject=root;if(SceneView.lastActiveSceneView!=null)SceneView.lastActiveSceneView.FrameSelected();
 }
 [MenuItem("Xadrezim/Abrir jogo web")]
 public static void Play(){Application.OpenURL("https://brazilian-core-ruano.ardentchicory8.chatgpt.site/");}
}
