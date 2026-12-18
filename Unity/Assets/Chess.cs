using System;
using System.Collections.Generic;
public class Chess {
 public string board="RNBQKBNRPPPPPPPP................................pppppppprnbqkbnr";
 public bool white=true;
 int ep=-1;
 public int HalfMoves {get; private set;}
 public string PositionKey(){
  int legalEp=-1;
  if(ep>=0)for(int i=0;i<64;i++){
   if(board[i]!=(white?'P':'p')||Math.Abs(i%8-ep%8)!=1)continue;
   foreach(int dest in Legal(i))if(dest==ep)legalEp=ep;
  }
  return board+(white?"w":"b")+rights+":"+legalEp;
 }
 public bool Insufficient(){
  int bishops=0,knights=0,colors=0;
  for(int i=0;i<64;i++){
   switch(char.ToUpperInvariant(board[i])){
    case '.':case 'K':break;
    case 'B':bishops++;colors|=1<<((i%8+i/8)%2);break;
    case 'N':knights++;break;
    default:return false;
   }
  }
  return knights==0?colors!=3:knights==1&&bishops==0;
 }
 string rights="KQkq";
 public bool Mine(int i)=>board[i]!='.' && char.IsUpper(board[i])==white;
 bool Reach(int a,int b,bool attack){
  if(a==b)return false;
  int x=b%8-a%8,y=b/8-a/8,u=Math.Abs(x),v=Math.Abs(y),d=char.IsUpper(board[a])?1:-1;
  switch(char.ToUpperInvariant(board[a])){
   case 'P':return u==1 && y==d && (attack||board[b]!='.'||b==ep) ||
    !attack && x==0 && board[b]=='.' && (y==d||y==2*d && a/8==(d==1?1:6)&&board[a+d*8]=='.');
   case 'N':return u*v==2;
   case 'K':
    if(Math.Max(u,v)==1)return true;
    if(attack||a!=(white?4:60)||u!=2||v!=0)return false;
    int z=Math.Sign(x);
    return rights.Contains((white?"KQ":"kq")[z>0?0:1].ToString())&&board[a+z]=='.'&&board[b]=='.'&&(z>0||board[a-3]=='.')&&!Check()&&!Apply(a,a+z).Threat(a+z,!white);
   case 'B':if(u!=v)return false;break;
   case 'R':if(u*v!=0)return false;break;
   case 'Q':if(u*v!=0&&u!=v)return false;break;
   default:return false;
  }
  int step=Math.Sign(x)+8*Math.Sign(y);
  for(int j=a+step;j!=b;j+=step)if(board[j]!='.')return false;
  return true;
 }
 bool Threat(int b,bool side){
  for(int i=0;i<64;i++)if(board[i]!='.'&&char.IsUpper(board[i])==side&&Reach(i,b,true))return true;
  return false;
 }
 public bool Check()=>Threat(board.IndexOf(white?'K':'k'),!white);
 public Chess Apply(int a,int b,char promotion='Q'){
  var n=(Chess)MemberwiseClone();var t=board.ToCharArray();
  char p=char.ToUpperInvariant(t[a]);
  n.HalfMoves=p=='P'||t[b]!='.'?0:HalfMoves+1;
  n.ep=p=='P'&&Math.Abs(a-b)==16?(a+b)/2:-1;
  if(p=='P'&&b==ep)t[a/8*8+b%8]='.';
  if(p=='P'&&(b<8||b>=56))t[a]=white?promotion:char.ToLowerInvariant(promotion);
  if(p=='K'&&Math.Abs(a-b)==2){
   int r=b>a?a+3:a-4;t[(a+b)/2]=t[r];t[r]='.';
  }
  foreach(int i in new[]{a,b}){
   string lost=i==4?"KQ":i==60?"kq":i==0?"Q":i==7?"K":i==56?"q":i==63?"k":"";
   foreach(char c in lost)n.rights=n.rights.Replace(c.ToString(),"");
  }
  t[b]=t[a];t[a]='.';n.board=new string(t);n.white=!white;return n;
 }
 public IEnumerable<int> Legal(int a){
  if(!Mine(a))yield break;
  for(int b=0;b<64;b++)if(!Mine(b)&&Reach(a,b,false)){
   var n=Apply(a,b);
   if(!n.Threat(n.board.IndexOf(white?'K':'k'),!white))yield return b;
  }
 }
 public long Count(int depth){
  if(depth==0)return 1;
  long total=0;
  for(int i=0;i<64;i++)foreach(int b in Legal(i)){
   foreach(char c in (char.ToUpperInvariant(board[i])=='P'&&(b<8||b>=56)?"QRBN":"Q"))
    total+=Apply(i,b,c).Count(depth-1);
  }
  return total;
 }
}
