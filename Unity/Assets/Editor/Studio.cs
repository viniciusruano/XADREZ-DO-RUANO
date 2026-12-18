using UnityEditor;
using UnityEngine;

public class Studio:EditorWindow {
 [MenuItem("Xadrezim/Estúdio")]
 static void Open()=>GetWindow<Studio>("Xadrezim");
 int actor,tab;
 Editor preview;
 float speed=1;
 void OnDisable(){if(preview)DestroyImmediate(preview);if(Application.isPlaying)Time.timeScale=1;}
 void OnGUI(){
  tab=GUILayout.SelectionGrid(tab,new[]{"Personagens","Animação","Interações","Tabuleiro","Áudio","Desempenho"},3);
  if(tab==0){
   actor=EditorGUILayout.Popup("Peça",actor,new[]{"Caramelo","Motoboy","Espada-de-são-jorge","Filtro","Onça","Arara"});
   var obj=Resources.Load<GameObject>("pnbrqk"[actor].ToString());
   if(!obj)return;
   Editor.CreateCachedEditor(obj,null,ref preview);
   int tris=0;foreach(var mesh in obj.GetComponentsInChildren<MeshFilter>())tris+=mesh.sharedMesh.triangles.Length/3;
   GUILayout.Label(obj.transform.childCount+" partes • "+tris+" triângulos");
   if(GUILayout.Button("Selecionar prefab"))Selection.activeObject=obj;
   preview.OnInteractivePreviewGUI(GUILayoutUtility.GetRect(120,300,GUILayout.ExpandWidth(true)),GUIStyle.none);
   return;
  }
  var table=Object.FindFirstObjectByType<TableGame>();
  if(!Application.isPlaying||!table){EditorGUILayout.HelpBox("Abra Partida e pressione Play.",MessageType.Info);return;}
  switch(tab){
   case 1:
    speed=EditorGUILayout.Slider("Velocidade",speed,.1f,2);
    Time.timeScale=speed;
    if(GUILayout.Button("Velocidade normal"))speed=Time.timeScale=1;break;
   case 2:
    GUILayout.Label("Usa a posição atual e registra o lance.");
    if(GUILayout.Button("Motoboy • g1 → f3"))table.TryStudioMove(6,21);
    if(GUILayout.Button("Caramelo • e2 → e4"))table.TryStudioMove(12,28);
    if(GUILayout.Button("Resposta • d7 → d5"))table.TryStudioMove(51,35);
    if(GUILayout.Button("Captura • e4 → d5"))table.TryStudioMove(28,35);break;
   case 3:if(GUILayout.Button("Alternar azul e clássico"))table.ChangeBoard();break;
   case 4:
    AudioListener.volume=EditorGUILayout.Slider("Volume do jogo",AudioListener.volume,0,1);
    if(GUILayout.Button("Notificação"))table.Tone(1100);
    if(GUILayout.Button("Buzina"))table.Tone(490);break;
   case 5:
    GUILayout.Label(Mathf.RoundToInt(1/Time.smoothDeltaTime)+" FPS");
    GUILayout.Label(UnityStats.triangles+" triângulos");Repaint();break;
  }
 }
}

