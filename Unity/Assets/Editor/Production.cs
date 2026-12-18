using UnityEngine;
using UnityEditor;
using UnityEditor.SceneManagement;
using System.IO;
using System.Collections.Generic;
public static class Production {
 static Dictionary<string,Material> paints=new Dictionary<string,Material>();
 static Material Paint(string hex){
  if(paints.TryGetValue(hex,out var mat))return mat;
  string path="Assets/Resources/M"+hex+".mat";
  mat=AssetDatabase.LoadAssetAtPath<Material>(path);
  if(!mat){mat=new Material(Shader.Find("Universal Render Pipeline/Lit"));AssetDatabase.CreateAsset(mat,path);}
  ColorUtility.TryParseHtmlString("#"+hex,out var color);mat.color=color;mat.enableInstancing=true;
  EditorUtility.SetDirty(mat);return paints[hex]=mat;
 }
 static string Palette(string s,char id){
  foreach(var entry in "base:243554 coroa:FFC538 coleira:D33132 lingua:EF6472 nariz:241720 olho:231B22 orelha:914725 folha:37965C terra:482D25 torneira:ECEADE tampa:923D24 galho:824524 bico:222334 asa:176DBA cauda:25A692 roda:202331 escapamento:8998AB motor:596579 viseira:163645 perna:284478 farol:FFE790 caixa:E53132 capacete:FFBD25 mao:AC6035 toco:633522 focinho:FFDB94".Split(' ')){
   var pair=entry.Split(':');if(s.Contains(pair[0]))return pair[1];
  }
  return id=='p'?"DC8734":id=='q'?"F1A123":id=='k'||id=='n'?"DF3529":"C36139";
 }
 static void Import(char id){
  var root=new GameObject(id.ToString());
  using var f=new BinaryReader(File.OpenRead("Derived/"+id+".bytes"));
  Bounds bounds=default;int count=0;
  while(f.BaseStream.Position<f.BaseStream.Length){
   string name="";char c;while((c=f.ReadChar())!='\n')name+=c;
   var v=new Vector3[f.ReadInt32()];var t=new int[3*f.ReadInt32()];
   for(int i=0;i<v.Length;i++)v[i]=new Vector3(f.ReadSingle(),f.ReadSingle(),f.ReadSingle());
   for(int i=0;i<t.Length;i++)t[i]=f.ReadInt32();
   string path="Assets/Meshes/"+id+count+".asset";
   var mesh=AssetDatabase.LoadAssetAtPath<Mesh>(path);
   if(!mesh){mesh=new Mesh();AssetDatabase.CreateAsset(mesh,path);}
   mesh.Clear();mesh.vertices=v;mesh.triangles=t;mesh.RecalculateNormals();mesh.RecalculateBounds();EditorUtility.SetDirty(mesh);
   if(count++==0)bounds=mesh.bounds;else bounds.Encapsulate(mesh.bounds);
   var part=new GameObject(name);part.transform.parent=root.transform;
   part.AddComponent<MeshFilter>().sharedMesh=mesh;
   part.AddComponent<MeshRenderer>().sharedMaterial=Paint(Palette(name,id));
  }
  float scale=Mathf.Min(.84f/Mathf.Max(bounds.size.x,bounds.size.z),(id=='p'?.83f:1.32f)/bounds.size.y);
  foreach(Transform child in root.transform){
   child.localScale=Vector3.one*scale;child.localPosition=-new Vector3(bounds.center.x,bounds.min.y,bounds.center.z)*scale;
  }
  Debug.Log($"Piece {id}: {count} parts, size {bounds.size*scale}");
  PrefabUtility.SaveAsPrefabAsset(root,"Assets/Resources/"+id+".prefab");Object.DestroyImmediate(root);
 }
 [MenuItem("Xadrezim/Validar regras")]
 public static void Test(){
  var game=new Chess();
  foreach(var pair in new[]{(1,20),(2,400),(3,8902),(4,197281)})
   if(game.Count(pair.Item1)!=pair.Item2)throw new System.Exception("perft "+pair.Item1);
  game=game.Apply(13,21).Apply(52,36).Apply(14,30).Apply(59,31);
  if(!game.Check()||game.Count(1)!=0)throw new System.Exception("mate");
  Debug.Log("PASS perft 197281 + mate");
 }
 public static void Prepare(){
  Test();Directory.CreateDirectory("Assets/Meshes");AssetDatabase.Refresh();
  var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
  foreach(char id in "pnbrqk")Import(id);
  var go=new GameObject("XADREZIM");go.AddComponent<TableGame>().paint=Paint("FFFFFF");
  EditorSceneManager.SaveScene(scene,"Assets/Partida.unity");
  EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(scene.path,true)};
  PlayerSettings.productName="Xadrezim";PlayerSettings.companyName="Vinicius Ruano";PlayerSettings.bundleVersion="0.1.1";
  AssetDatabase.SaveAssets();
 }
 public static void Web(){
  Test();
  var result=BuildPipeline.BuildPlayer(new[]{"Assets/Partida.unity"},"Builds/Web",BuildTarget.WebGL,BuildOptions.Development);
  if(result.summary.result!=UnityEditor.Build.Reporting.BuildResult.Succeeded)throw new System.Exception("Web build failed");
 }
 public static void Player(){
  Test();
  PlayerSettings.bundleVersion="0.1.1";
  var result=BuildPipeline.BuildPlayer(new[]{"Assets/Partida.unity"},"Builds/Windows/Xadrezim.exe",BuildTarget.StandaloneWindows64,BuildOptions.Development);
  if(result.summary.result!=UnityEditor.Build.Reporting.BuildResult.Succeeded)throw new System.Exception("Build failed");
 }
 public static void Build(){
  Prepare();
  var report=BuildPipeline.BuildPlayer(new[]{"Assets/Partida.unity"},"Builds/Windows/Xadrezim.exe",BuildTarget.StandaloneWindows64,BuildOptions.Development);
  if(report.summary.result!=UnityEditor.Build.Reporting.BuildResult.Succeeded)throw new System.Exception("Build failed");
 }
}



