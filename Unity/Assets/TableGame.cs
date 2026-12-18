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
 int selected=-1,pending=-1;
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
  cam=new GameObject("Camera").AddComponent<Camera>();cam.orthographic=true;
  cam.transform.position=new Vector3(0,14,-8);cam.transform.LookAt(Vector3.up*.25f);
  cam.clearFlags=CameraClearFlags.SolidColor;cam.backgroundColor=C("091B30");
  cam.gameObject.AddComponent<AudioListener>();sound=gameObject.AddComponent<AudioSource>();
  var sun=new GameObject("Sol").AddComponent<Light>();sun.type=LightType.Directional;
  sun.transform.rotation=Quaternion.Euler(52,-37,0);sun.intensity=1.55f;sun.shadows=LightShadows.Soft;
  RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;RenderSettings.ambientLight=Color.white*.68f;
  Block(Vector3.down*.23f,new Vector3(8.42f,.28f,8.42f),"142B47");
  Block(Vector3.down*.13f,new Vector3(8.24f,.12f,8.24f),"DBA64A");
  for(int i=0;i<64;i++)tiles[i]=Block(Pos(i)-Vector3.up*.05f,new Vector3(.992f,.1f,.992f),"FFFFFF").GetComponent<Renderer>();
  Refresh();
  if(System.Environment.GetCommandLineArgs().Contains("-demoTest"))StartCoroutine(Demo());
 }
 IEnumerator Demo(){
  yield return new WaitForSeconds(2);ScreenCapture.CaptureScreenshot("Partida.png");
  yield return new WaitForSeconds(.5f);Tap(6);Tap(21);
  yield return new WaitForSeconds(1.1f);ScreenCapture.CaptureScreenshot("Moto.png");
  yield return new WaitForSeconds(2);Debug.Log("DEMO "+history.Count+" "+game.board[21]);Application.Quit();
 }
 void Highlight(){
  for(int i=0;i<64;i++)tiles[i].sharedMaterial=Mat(selected==i?"F6B442":moves.Contains(i)?game.board[i]=='.'?"43CBA9":"FF705F":(i/8+i%8)%2==0?wood?"905238":"214777":wood?"F5DDAF":"BCD7E5");
 }
 void Refresh(){
  selected=pending=-1;moves.Clear();Highlight();
  for(int i=0;i<64;i++){
   if(pieces[i])Destroy(pieces[i]);
   char p=game.board[i];if(p=='.')continue;
   bool w=char.IsUpper(p);
   var obj=pieces[i]=Instantiate(Resources.Load<GameObject>(char.ToLowerInvariant(p).ToString()),Pos(i)+Vector3.up*.08f,Quaternion.Euler(0,w?180:0,0));
   string team=w?"FFF1CA":"162137";
   foreach(var r in obj.GetComponentsInChildren<Renderer>())if(r.name.Contains("base"))r.sharedMaterial=Mat(team);
   Block(Pos(i)+Vector3.up*.04f,new Vector3(.88f,.04f,.88f),team,PrimitiveType.Cylinder).transform.SetParent(obj.transform,true);
  }
  over=game.Count(1)==0;
  status=over?game.Check()?"Xeque-mate • "+(game.white?"Azuis":"Marfim")+" venceram":"Empate por afogamento":(game.white?"Marfim":"Azuis")+(game.Check()?" • Xeque!":" joga");
 }
 float H=>Mathf.Clamp(Screen.height*.073f,32,110);
 void Update(){
  cam.orthographicSize=Mathf.Max(5.5f,4.5f/cam.aspect);
  var p=Pointer.current;if(p==null||!p.press.wasPressedThisFrame||busy||over||pending>=0)return;
  Vector2 pt=p.position.ReadValue();if(pt.y<H*1.4f||pt.y>Screen.height-H*1.4f)return;
  var ray=cam.ScreenPointToRay(pt);
  if(new Plane(Vector3.up,Vector3.zero).Raycast(ray,out float d)){
   var v=ray.GetPoint(d);if(Mathf.Abs(v.x)<4&&Mathf.Abs(v.z)<4)Tap(Mathf.FloorToInt(v.x+4)+8*Mathf.FloorToInt(v.z+4));
  }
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
  busy=true;pending=-1;int a=selected;
  var tr=pieces[a].transform;var from=tr.position;var to=Pos(b)+Vector3.up*.08f;
  char id=char.ToUpperInvariant(game.board[a]);bool moto=id=='N';
  var corner=new Vector3(from.x,from.y,to.z);var rot=tr.rotation;
  var road=new List<GameObject>();Transform dog=null;Vector3 home=default;
  if(moto&&!quick){
   Tone(1100);caption="Pedido recebido!";
   yield return new WaitForSeconds(.35f);
   foreach(var end in new[]{from,to}){
    var size=end-corner;size=new Vector3(Mathf.Abs(size.x)+.42f,.022f,Mathf.Abs(size.z)+.42f);
    road.Add(Block((end+corner)/2-Vector3.up*.065f,size,"374150"));
   }
   for(int j=0;j<64;j++)if(char.ToUpperInvariant(game.board[j])=='P'&&j!=b&&Vector3.Distance(Pos(a),Pos(j))<1.5f){dog=pieces[j].transform;home=dog.position;break;}
   yield return new WaitForSeconds(.4f);
  }
  float duration=quick?.12f:moto?1.1f:.54f;
  for(float t=0;t<1;t+=Time.deltaTime/duration){
   float s=Mathf.SmoothStep(0,1,t),arc=Mathf.Sin(Mathf.PI*s);
   tr.position=moto&&!quick?(s<.5f?Vector3.Lerp(from,corner,s*2):Vector3.Lerp(corner,to,s*2-1)):Vector3.Lerp(from,to,s);
   if(!quick){
    tr.position+=Vector3.up*(id=='K'?1.2f*arc:id=='Q'?.68f*arc:id=='P'?.25f*Mathf.Abs(Mathf.Sin(2*Mathf.PI*s)):moto?.33f*arc:.04f*arc);
    tr.rotation=rot*Quaternion.Euler(moto?-20*arc:0,id=='B'?360*s:0,(moto?19:8)*Mathf.Sin(s*6.28f));
    if(dog)dog.position=Vector3.Lerp(home,tr.position,.32f*arc)+Vector3.up*.16f*arc;
   }
   yield return null;
  }
  if(dog)dog.position=home;tr.position=to;tr.rotation=rot;
  if(moto&&!quick){Tone(490);yield return new WaitForSeconds(.17f);Tone(590);caption="Olha a estrega!";yield return new WaitForSeconds(.65f);}
  foreach(var o in road)Destroy(o);
  caption="";past.Add(game);history.Add(Square(a)+"–"+Square(b));game=game.Apply(a,b,promo);Refresh();busy=false;
 }
 void OnGUI(){
  float w=Screen.width,h=H,y=Screen.height-h*1.15f;
  var style=new GUIStyle(GUI.skin.label){alignment=TextAnchor.MiddleCenter,fontSize=(int)Mathf.Min(h*.42f,w/31)};
  GUI.Label(new Rect(0,0,w,h),"XADREZIM    •    "+(caption!=""?caption:status),style);
  style.fontSize=(int)Mathf.Min(h*.29f,w/41);
  GUI.Label(new Rect(0,h*.77f,w,h*.55f),stats?Mathf.RoundToInt(1/Time.smoothDeltaTime)+" FPS   •   "+Screen.width+" × "+Screen.height:string.Join("     ",history.Skip(Mathf.Max(0,history.Count-5))),style);
  var button=new GUIStyle(GUI.skin.button){fontSize=(int)Mathf.Min(h*.32f,w/49)};
  GUI.enabled=!busy;
  if(pending>=0){
   for(int j=0;j<4;j++)if(GUI.Button(new Rect(j*w/4,y,w/4,h),new[]{"Dama","Torre","Bispo","Cavalo"}[j],button))StartCoroutine(Move(pending,"QRBN"[j]));
  }else{
   for(int i=0;i<5;i++)if(GUI.Button(new Rect(i*w/5+2,y,w/5-4,h),new[]{"Reiniciar","Desfazer",wood?"Azul":"Clássico",quick?"Animar":"Rápido","FPS"}[i],button)){
    if(i==0){game=new Chess();past.Clear();history.Clear();Refresh();}
    if(i==1&&past.Count>0){game=past.Last();past.RemoveAt(past.Count-1);history.RemoveAt(history.Count-1);Refresh();}
    if(i==2){wood=!wood;Highlight();}
    if(i==3)quick=!quick;
    if(i==4)stats=!stats;
   }
  }
  GUI.enabled=true;
 }
}

