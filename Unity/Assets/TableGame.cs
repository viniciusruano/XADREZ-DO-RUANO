using UnityEngine;
using UnityEngine.InputSystem;
using System.Collections;
using System.Collections.Generic;
using System.Linq;

public class TableGame:MonoBehaviour {
 public Material paint;
 Camera cam;
 Chess game=new Chess();
 List<Chess> past=new List<Chess>();
 List<string> history=new List<string>();
 GameObject[] pieces=new GameObject[64];
 Renderer[] tiles=new Renderer[64];
 List<int> moves=new List<int>();
 int lastA=-1,lastB=-1,king=-1;
 string shown="";
 List<GameObject> dots=new List<GameObject>();
 int selected=-1,pending=-1;
 bool claim;
 bool wood,busy,over,quick,stats;
 string status,caption="";
 AudioSource sound;
 Vector3 Pos(int i)=>new Vector3(i%8-3.5f,0,i/8-3.5f);
 Color C(string value){ColorUtility.TryParseHtmlString("#"+value,out var c);return c;}
 Dictionary<string,Material> mats=new Dictionary<string,Material>();
 Material Mat(string value){
  if(!mats.ContainsKey(value))mats[value]=new Material(paint){color=C(value)};
  return mats[value];
 }
 GameObject Block(Vector3 pos,Vector3 size,string color,PrimitiveType type=PrimitiveType.Cube){
  var obj=GameObject.CreatePrimitive(type);
  obj.transform.position=pos;obj.transform.localScale=size;
  obj.GetComponent<Renderer>().sharedMaterial=Mat(color);return obj;
 }
 void Start(){
  Application.targetFrameRate=60;
  cam=new GameObject("Camera").AddComponent<Camera>();cam.orthographic=true;
  cam.transform.position=new Vector3(0,14,-8);cam.transform.LookAt(Vector3.up*.25f);
  cam.clearFlags=CameraClearFlags.SolidColor;cam.backgroundColor=C("091B30");
  cam.gameObject.AddComponent<AudioListener>();sound=gameObject.AddComponent<AudioSource>();
  var sun=new GameObject("Sol").AddComponent<Light>();sun.type=LightType.Directional;
  sun.transform.rotation=Quaternion.Euler(52,-37,0);sun.intensity=1.12f;sun.shadows=LightShadows.Soft;
  RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;RenderSettings.ambientLight=Color.white*.53f;
  Block(Vector3.down*.23f,new Vector3(8.42f,.28f,8.42f),"142B47");
  Block(Vector3.down*.13f,new Vector3(8.24f,.12f,8.24f),"DBA64A");
  for(int i=0;i<64;i++)tiles[i]=Block(Pos(i)-Vector3.up*.05f,new Vector3(.992f,.1f,.992f),"FFFFFF").GetComponent<Renderer>();
  Refresh();
  if(System.Environment.GetCommandLineArgs().Contains("-demoTest"))StartCoroutine(Demo());
 }
 IEnumerator Demo(){
  yield return new WaitForSeconds(2);ScreenCapture.CaptureScreenshot("Partida.png");
  yield return new WaitForSeconds(.5f);Pick(cam.WorldToScreenPoint(Pos(6)));
  yield return new WaitForSeconds(.3f);ScreenCapture.CaptureScreenshot("Selecao.png");
  yield return new WaitForSeconds(.4f);Pick(cam.WorldToScreenPoint(Pos(21)));
  yield return new WaitForSeconds(1.1f);ScreenCapture.CaptureScreenshot("Moto.png");
  yield return new WaitForSeconds(2);Debug.Log("DEMO "+history.Count+" "+game.board[21]);
  quick=true;ChangeBoard();
  foreach(int i in new[]{51,35,12,28,35,28}){
   Pick(cam.WorldToScreenPoint(Pos(i)));yield return new WaitForSeconds(.35f);
  }
  Debug.Log("CAPTURE "+history.Count+" "+game.board[28]);
  ScreenCapture.CaptureScreenshot("Classico.png");yield return new WaitForSeconds(.6f);
  game=new Chess();past.Clear();history.Clear();Refresh();
  for(int cycle=1;cycle<=4;cycle++){
   foreach(int i in new[]{6,21,62,45,21,6,45,62}){
    Tap(i);while(busy)yield return null;
   }
   Debug.Log($"REPEAT {cycle} claim={claim} over={over}");
  }
  Application.Quit();
 }
 void Highlight(){
  foreach(var dot in dots)Destroy(dot);
  dots.Clear();
  for(int i=0;i<64;i++){
   bool dark=(i/8+i%8)%2==0;
   string color=wood?(dark?"975B3A":"F3D6A7"):(dark?"235277":"BBD3D9");
   if(i==lastA||i==lastB)color=dark?"328681":"89CABA";
   if(selected==i)color="FFC44D";
   if(moves.Contains(i)){
    bool capture=game.board[i]!='.'||(char.ToUpperInvariant(game.board[selected])=='P'&&i%8!=selected%8);
    color=capture?"FF694C":"55DBB2";
    if(!capture)dots.Add(Block(Pos(i)+Vector3.up*.012f,new Vector3(.23f,.012f,.23f),"104B52",PrimitiveType.Cylinder));
   }
   tiles[i].sharedMaterial=Mat(i==king?"ED4355":color);
  }
 }
 void MarkLast(){
  lastA=lastB=-1;
  if(history.Count==0)return;
  var h=history.Last();
  lastA=h[0]-'a'+8*(h[1]-'1');lastB=h[3]-'a'+8*(h[4]-'1');
 }
 void Refresh(){
  selected=pending=-1;moves.Clear();MarkLast();king=game.Check()?game.board.IndexOf(game.white?'K':'k'):-1;Highlight();
  for(int i=0;i<64;i++){
   if(shown.Length==64&&shown[i]==game.board[i])continue;
   if(pieces[i])Destroy(pieces[i]);
   pieces[i]=null;
   char p=game.board[i];if(p=='.')continue;
   bool w=char.IsUpper(p);
   var obj=pieces[i]=Instantiate(Resources.Load<GameObject>(char.ToLowerInvariant(p).ToString()),Pos(i)+Vector3.up*.08f,Quaternion.Euler(0,w?0:180,0));
   string team=w?"FFE4A6":"183058";
   foreach(var r in obj.GetComponentsInChildren<Renderer>())if(r.name.Contains("base"))r.sharedMaterial=Mat(team);
   Block(Pos(i)+Vector3.up*.04f,new Vector3(.74f,.04f,.74f),team,PrimitiveType.Cylinder).transform.SetParent(obj.transform,true);
  }
  shown=game.board;over=!Enumerable.Range(0,64).Any(i=>game.Legal(i).Any());
  status=over?game.Check()?"Xeque-mate • "+(game.white?"Azuis":"Marfim")+" venceram":"Empate por afogamento":(game.white?"Marfim":"Azuis")+(game.Check()?" • Xeque!":" joga");
  claim=false;
  if(over)return;
  var key=game.PositionKey();
  int times=1+past.Count(g=>g.PositionKey()==key);
  if(game.Insufficient()||times>=5||game.HalfMoves>=150){
   over=true;status=game.Insufficient()?"Empate • material insuficiente":times>=5?"Empate • repetição":"Empate • 75 lances";
  }else claim=times>=3||game.HalfMoves>=100;
 }
 float H=>Mathf.Clamp(Screen.height*.073f,24,110);
 void Update(){
  cam.orthographicSize=Mathf.Max(5.65f,4.65f/cam.aspect);
  var p=Pointer.current;if(p==null||!p.press.wasPressedThisFrame||busy||over||pending>=0)return;
  Vector2 pt=p.position.ReadValue();if(pt.y<H*1.4f||pt.y>Screen.height-H*1.4f)return;
  Pick(pt);
 }
 void Pick(Vector2 pt){
  var ray=cam.ScreenPointToRay(pt);
  if(!new Plane(Vector3.up,Vector3.zero).Raycast(ray,out float d))return;
  var v=ray.GetPoint(d);
  int cell=Mathf.Abs(v.x)<4&&Mathf.Abs(v.z)<4?Mathf.FloorToInt(v.x+4)+8*Mathf.FloorToInt(v.z+4):-1;
  if(moves.Contains(cell)){Tap(cell);return;}
  // Include raised silhouettes when the pointer lands just beyond the base.
  float best=float.PositiveInfinity;int hit=-1;
  for(int i=0;i<64;i++){
   if(!pieces[i]||(!game.Mine(i)&&!moves.Contains(i)))continue;
   foreach(var r in pieces[i].GetComponentsInChildren<Renderer>())
    if(r.bounds.IntersectRay(ray,out float t)&&t<best){hit=i;best=t;}
  }
  if(hit>=0)Tap(hit);
  else if(cell>=0)Tap(cell);
 }
 void Tap(int i){
  if(moves.Contains(i)){
   if(char.ToUpperInvariant(game.board[selected])=='P'&&(i<8||i>=56))pending=i;
   else StartCoroutine(Move(i,'Q'));
  }else{selected=game.Mine(i)&&selected!=i?i:-1;moves=selected<0?new List<int>():game.Legal(i).ToList();Highlight();}
 }
 string Square(int i)=>""+(char)('a'+i%8)+(i/8+1);
 public void ChangeBoard(){wood=!wood;Highlight();}
 public void TryStudioMove(int a,int b){
  if(!busy&&!over&&pending<0&&game.Legal(a).Contains(b)){selected=a;StartCoroutine(Move(b,'Q'));}
 }
 public void Tone(int hz){
  var clip=AudioClip.Create("Bip",4800,1,44100,false);float[] data=new float[4800];
  for(int i=0;i<data.Length;i++)data[i]=.19f*Mathf.Sin(6.283f*hz*i/44100)*Mathf.Sin(Mathf.PI*i/data.Length);
  clip.SetData(data,0);sound.PlayOneShot(clip);Destroy(clip,1);
 }
 IEnumerator Move(int b,char promo){
  busy=true;pending=-1;moves.Clear();Highlight();int a=selected;
  var tr=pieces[a].transform;var from=tr.position;var to=Pos(b)+Vector3.up*.08f;
  char id=char.ToUpperInvariant(game.board[a]);bool moto=id=='N';
  var corner=Mathf.Abs(to.z-from.z)>1?new Vector3(from.x,from.y,to.z):new Vector3(to.x,from.y,from.z);var rot=tr.rotation;
  var road=new List<GameObject>();
  var parts=tr.GetComponentsInChildren<MeshRenderer>();
  var wheels=parts.Where(r=>r.name.Contains("roda")).ToArray();
  var wings=parts.Where(r=>r.name.Contains("asa")).ToArray();
  var target=pieces[b];
  if(!target&&id=='P'&&a%8!=b%8)target=pieces[a/8*8+b%8];
  bool capture=target!=null;
  float turn=Vector3.Cross(corner-from,to-corner).y>0?1:-1;
  Transform dog=null;Vector3 home=default;
  if(moto&&!quick){
   Tone(1100);caption="Pedido recebido!";
   var head=parts.FirstOrDefault(r=>r.name.Contains("capacete"));
   for(float t=0;t<.35f;t+=Time.deltaTime){
    if(head)head.transform.RotateAround(head.bounds.center,tr.forward,Mathf.Sin(t*18)*Time.deltaTime*105);
    yield return null;
   }
   foreach(var end in new[]{from,to}){
    var size=end-corner;size=new Vector3(Mathf.Abs(size.x)+.42f,.022f,Mathf.Abs(size.z)+.42f);
    road.Add(Block((end+corner)/2-Vector3.up*.065f,size,"374150"));
    for(int j=0;j<Mathf.RoundToInt((end-corner).magnitude*4);j++){
     var dash=Vector3.MoveTowards(corner,end,j*.25f+.12f);
     road.Add(Block(dash-Vector3.up*.05f,size.x>size.z?new Vector3(.14f,.01f,.034f):new Vector3(.034f,.01f,.14f),"FFD064"));
    }
   }
   for(int j=0;j<64;j++)if(char.ToUpperInvariant(game.board[j])=='P'&&j!=b&&Vector3.Distance(Pos(a),Pos(j))<1.5f){dog=pieces[j].transform;home=dog.position;break;}
   for(float t=0;t<.4f;t+=Time.deltaTime){
    for(int j=0;j<road.Count;j++)road[j].SetActive(t*road.Count/.38f>=j);
    yield return null;
   }
   foreach(var part in road)part.SetActive(true);
   caption="A caminho!";
  }
  float duration=quick?.12f:moto?1.1f:.54f;
  for(float t=0;t<1;t+=Time.deltaTime/duration){
   float s=Mathf.SmoothStep(0,1,t),arc=Mathf.Sin(Mathf.PI*s);
   tr.position=moto&&!quick?(s<.666667f?Vector3.Lerp(from,corner,s*1.5f):Vector3.Lerp(corner,to,3*s-2)):Vector3.Lerp(from,to,s);
   if(capture)target.transform.localScale=Vector3.one*(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.64f,1,s)));
   if(!quick){
    tr.position+=Vector3.up*(id=='K'?1.2f*arc:id=='Q'?.68f*arc:id=='P'?.25f*Mathf.Abs(Mathf.Sin(2*Mathf.PI*s)):moto?.78f*arc:.04f*arc);
    tr.rotation=rot*Quaternion.Euler(moto?-20*arc:0,id=='B'?360*s:0,(moto?19:8)*Mathf.Sin(s*6.28f));
    if(moto){
     float bend=Mathf.SmoothStep(0,1,Mathf.InverseLerp(.55f,.77f,s));
     var direction=Vector3.Lerp((corner-from).normalized,(to-corner).normalized,bend);
     var steering=Quaternion.FromToRotation(Vector3.right,direction);
     tr.rotation=Quaternion.Slerp(rot,steering,Mathf.Clamp01(arc*3))*Quaternion.Euler(turn*26*Mathf.Sin(Mathf.PI*bend),0,12*arc);
     foreach(var wheel in wheels)wheel.transform.RotateAround(wheel.bounds.center,tr.forward,-Time.deltaTime*740*arc);
    }
    foreach(var wing in wings)wing.transform.RotateAround(wing.bounds.center,tr.forward,(wing.name.Contains("dir")?1:-1)*Mathf.Cos(t*12.56f)*Time.deltaTime*420);
    if(dog){
     dog.position=Vector3.Lerp(home,tr.position,.42f*arc)+Vector3.up*.13f*Mathf.Abs(Mathf.Sin(t*12.56f));
     dog.rotation=Quaternion.Euler(0,(game.board[System.Array.IndexOf(pieces,dog.gameObject)]=='P'?0:180)+arc*36,0);
    }
   }
   yield return null;
  }
  if(dog){dog.position=home;dog.rotation=Quaternion.Euler(0,game.board[System.Array.IndexOf(pieces,dog.gameObject)]=='P'?0:180,0);}
  if(!moto&&!quick)Tone(capture?245:370);
  tr.position=to;tr.rotation=rot;
  if(moto&&!quick){foreach(var part in road)Destroy(part);road.Clear();Tone(490);yield return new WaitForSeconds(.17f);Tone(590);caption="Olha a estrega!";yield return new WaitForSeconds(.65f);}
  foreach(var o in road)Destroy(o);
  caption="";past.Add(game);history.Add(Square(a)+"–"+Square(b));game=game.Apply(a,b,promo);Refresh();busy=false;
 }
 void OnGUI(){
  float w=Screen.width,h=H,y=Screen.height-h*1.15f;
  var style=new GUIStyle(GUI.skin.label){alignment=TextAnchor.MiddleCenter,fontSize=(int)Mathf.Min(h*.42f,w/31)};
  if(Event.current.type==EventType.Repaint){
   for(int i=0;i<8;i++){
    var file=cam.WorldToScreenPoint(Pos(i)+Vector3.back*1.12f);
    var rank=cam.WorldToScreenPoint(Pos(i*8)+Vector3.left*.93f);
    style.fontSize=(int)Mathf.Min(h*.29f,w/36);
    GUI.Label(new Rect(file.x-15,Screen.height-file.y-12,30,24),((char)('a'+i)).ToString(),style);
    GUI.Label(new Rect(rank.x-15,Screen.height-rank.y-12,30,24),(i+1).ToString(),style);
   }
  }
  style.fontSize=(int)Mathf.Min(h*.42f,w/31);
  GUI.Label(new Rect(0,0,w,h),"XADREZIM    •    "+(caption!=""?caption:status),style);
  style.fontSize=(int)Mathf.Min(h*.29f,w/41);
  GUI.Label(new Rect(0,h*.77f,w,h*.55f),pending>=0?"Escolha a promoção":claim?"Você pode solicitar empate":stats?Mathf.RoundToInt(1/Time.smoothDeltaTime)+" FPS   •   "+Screen.width+" × "+Screen.height:history.Count==0&&caption==""?(selected<0?"Selecione uma peça marfim":moves.Count==0?"Sem lances legais para esta peça":"Escolha uma casa destacada"):string.Join("     ",history.Skip(Mathf.Max(0,history.Count-5))),style);
  var button=new GUIStyle(GUI.skin.label){fontSize=(int)Mathf.Min(h*.32f,w/49)};
  GUI.enabled=!busy;
  button.alignment=TextAnchor.MiddleCenter;
  button.normal.textColor=Color.white;button.hover.textColor=C("FFD36F");
  int cols=pending>=0?4:5;
  for(int i=0;i<cols;i++){
   GUI.color=C(i==1&&past.Count>0?"167C79":"163653");
   GUI.DrawTexture(new Rect(i*w/cols+3,y,w/cols-6,h),Texture2D.whiteTexture);
  }
  GUI.color=Color.white;
  if(pending>=0){
   for(int j=0;j<4;j++)if(GUI.Button(new Rect(j*w/4,y,w/4,h),new[]{"Dama","Torre","Bispo","Cavalo"}[j],button))StartCoroutine(Move(pending,"QRBN"[j]));
  }else{
   for(int i=0;i<5;i++)if(GUI.Button(new Rect(i*w/5+2,y,w/5-4,h),new[]{"Reiniciar","Desfazer",wood?"Azul":"Clássico",quick?"Animar":"Rápido",claim?"Empatar":"FPS"}[i],button)){
    if(i==0){game=new Chess();past.Clear();history.Clear();Refresh();}
    if(i==1&&past.Count>0){game=past.Last();past.RemoveAt(past.Count-1);history.RemoveAt(history.Count-1);Refresh();}
    if(i==2){wood=!wood;Highlight();}
    if(i==3)quick=!quick;
    if(i==4){
     if(claim){claim=false;over=true;status="Empate solicitado";selected=-1;moves.Clear();Highlight();}
     else stats=!stats;
    }
   }
  }
  GUI.enabled=true;
 }
}



