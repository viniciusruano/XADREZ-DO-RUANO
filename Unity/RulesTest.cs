using System;
using System.Linq;
class RulesTest {
 static void Assert(bool test,string message){if(!test)throw new Exception(message);}
 static Chess Play(params int[] moves){
  var g=new Chess();
  for(int i=0;i<moves.Length;i+=2){
   Assert(g.Legal(moves[i]).Contains(moves[i+1]),"illegal "+i);
   g=g.Apply(moves[i],moves[i+1]);
  }
  return g;
 }
 static void Main(){
  Assert(new Chess().Count(4)==197281,"perft");
  var mate=Play(13,21,52,36,14,30,59,31);
  Assert(mate.Check()&&mate.Count(1)==0,"mate");
  var ep=Play(12,28,48,40,28,36,51,35,36,43);
  Assert(ep.board[35]=='.'&&ep.board[43]=='P',"ep");
  var castle=Play(12,28,52,36,6,21,57,42,5,26,62,45,4,6);
  Assert(castle.board.Substring(5,3)=="RK.","castle");
  var promo=new Chess{board="....K..."+new string('.',40)+"P...........k..."};
  Assert(promo.Legal(48).Contains(56)&&promo.Apply(48,56,'N').board[56]=='N',"promotion");
  var cycle=Play(6,21,62,45,21,6,45,62);
  Assert(cycle.PositionKey()==new Chess().PositionKey()&&cycle.HalfMoves==4,"cycle");
  Assert(cycle.Apply(12,28).HalfMoves==0,"pawn resets clock");
  Assert(ep.HalfMoves==0,"capture resets clock");
  Assert(new Chess{board="K.B."+new string('.',59)+"k"}.Insufficient(),"bishop vs king");
  Assert(!new Chess{board="K.Bb"+new string('.',59)+"k"}.Insufficient(),"opposite bishops");
  Assert(!new Chess().Insufficient(),"initial");
  Console.WriteLine("PASS repetition key, clocks and material");
  Console.WriteLine("PASS perft 197281, mate, ep, castle, promotion");
 }
}
