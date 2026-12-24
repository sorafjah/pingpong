// 調整値はここにまとめる。長さは m、時間は秒（台の上面が y=0、自分が +z、相手が -z）
export const VERSION='2026-12-24c';
export const CFG={
  table:{w:.7625,l:1.37,net:.16,floor:-.76}, // 横の半分・奥行きの半分・ネットの高さ・床
  ball:{r:.025,e:.88,g:9.8},                 // 本物よりほんの少し大きめ。e=台でのはね返り g=重力
  pace:.8,                                   // 時間の進み。軌道の形は本物のまま、少しだけゆっくり見せる
  match:{point:7,serves:2},
  hitZ:1.6,                                  // 打つ場所（台のはしから 23cm うしろ）
  touchLift:86,                              // ラケットを指の何px上に出すか（タッチのときだけ）
  swing:{min:.62,max:4.6,ripe:.08,ripeDown:.17,keep:.26}, // 指の速さ（画面はば/秒）。min=振ったとみなす、max=いちばん強い、keep=早く振っても待ってくれる秒数
  me:{
    T:[.66,.42], g:[9.8,10.4],                 // [よわく払った, 強く払った] ときの 球がつくまでの秒数・落ちる強さ
    aim:.56, side:.3,                        // 横に払ったときのコース、体の位置がコースに効く割合
    bulge:[.05,.07],                         // 横回転のふくらみ（m）。大きいほど よく曲がる
  },
  curve:{after:.5,kick:.12},                 // バウンドしたあとも残る曲がり
  spin:{topG:1.3,topT:.94,topZ:1.12,topE:.9, backG:.82,backT:1.14,backZ:.8,backE:.86},
  // early/late=打つタイミングのゆるさ、reach=ラケットがとどく横はば、block=当てるだけで返るはば
  // ai: speed=動く速さ react=反応 reach=とどくはば know=カーブを読む力（毎回 0〜.22 上のせ） miss=うっかり press=速い球への弱さ stretch=ぎりぎりの球への弱さ T=球のおそさ curve=カーブの割合 bend=曲がりの強さ aim=コースのきびしさ
  levels:[
    {name:'よわい',early:.34,late:.22,reach:.46,block:.24, ai:{speed:1.6,react:.25,reach:.3,know:.56,miss:.05,press:.16,stretch:.2,T:.68,rnd:.04,curve:0,bend:0,spin:0,aim:.26,atk:0}},
    {name:'ふつう',early:.3,late:.19,reach:.4,block:.18, ai:{speed:2.1,react:.2,reach:.29,know:.55,miss:.035,press:.12,stretch:.16,T:.56,rnd:.05,curve:.25,bend:.05,spin:.2,aim:.4,atk:.25}},
    {name:'つよい',early:.26,late:.16,reach:.35,block:.13, ai:{speed:2.8,react:.16,reach:.31,know:.5,miss:.018,press:.07,stretch:.09,T:.48,rnd:.04,curve:.6,bend:.07,spin:.3,aim:.52,atk:.6}},
  ],
  practice:{name:'れんしゅう',early:.34,late:.22,reach:.46,block:.24, ai:{speed:6,react:.05,reach:.6,know:1,miss:0,press:0,stretch:0,T:.68,rnd:.03,curve:0,bend:0,spin:0,aim:.24,atk:0}},
};
