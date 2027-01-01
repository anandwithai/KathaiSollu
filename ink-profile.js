/* Almost Habitable: additive original ink actor and hand-authored stride.
 * The classic renderer, rigs, saved project schema and motions stay intact.
 * No external images or dependencies. */
(function(global){
'use strict';
const SCALE=.78, STEP=84, PHASE=12;
const asset={name:'Niko Vale (Ink)',style:'ink-profile',skin:'#f1c69b',shirt:'#efdfbb',pants:'#efdfbb',hair:'#303638',defaultFace:'Neutral',defaultOutfit:'casual',defaultHeadwear:'none',life:{blink:true,breathe:false}};
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(t)=>Math.max(0,Math.min(1,t));
const HALF=[
 {f:0, hip:-164, sh:-241, tilt:.015, lean:.01, a:[42,-2],ak:[19,-82],at:-.22, b:[-42,-4],bk:[-26,-85],bt:.35, ae:[-39,-203],aw:[-65,-166],be:[43,-207],bw:[70,-171]},
 {f:3, hip:-158, sh:-235, tilt:.006, lean:.01, a:[21,0],ak:[20,-79],at:0,b:[-30,-21],bk:[-8,-87],bt:.29,ae:[-31,-203],aw:[-53,-165],be:[35,-204],bw:[53,-158]},
 {f:6, hip:-165, sh:-242, tilt:-.015, lean:.012, a:[0,0],ak:[0,-82],at:0,b:[12,-33],bk:[34,-98],bt:-.04,ae:[-4,-201],aw:[-9,-160],be:[10,-204],bw:[13,-162]},
 {f:9, hip:-169, sh:-246, tilt:-.015, lean:.009, a:[-21,-3],ak:[-10,-85],at:.23,b:[37,-13],bk:[32,-91],bt:-.26,ae:[29,-207],aw:[50,-170],be:[-30,-207],bw:[-50,-166]},
 {f:12,hip:-164,sh:-241,tilt:.015,lean:.01,a:[-42,-4],ak:[-26,-85],at:.35,b:[42,-2],bk:[19,-82],bt:-.22,ae:[43,-207],aw:[70,-171],be:[-39,-203],bw:[-65,-166]}
];
const STOP={hip:-164,sh:-241,tilt:0,lean:0,a:[22,0],ak:[9,-83],at:0,b:[-20,0],bk:[-8,-84],bt:0,ae:[-16,-199],aw:[-16,-160],be:[15,-198],bw:[20,-159]};
const blend=(a,b,q)=>Array.isArray(a)?a.map((x,i)=>lerp(x,b[i],q)):lerp(a,b,q);
function mix(a,b,q){let r={};for(let k of Object.keys(a))if(k!=='f')r[k]=blend(a[k],b[k],q);return r}
function halfPose(f){let i=HALF.findIndex(k=>k.f>=f);if(i<=0)return HALF[0];let a=HALF[i-1],b=HALF[i],q=(f-a.f)/(b.f-a.f);return mix(a,b,q)}
function poseAt(f){let step=Math.floor(f/12),within=f%12,q=halfPose(within);return step%2?{...q,a:q.b,ak:q.bk,at:q.bt,b:q.a,bk:q.ak,bt:q.at,ae:q.be,aw:q.bw,be:q.ae,bw:q.aw}:q}

function actorPose(p0){
  let w=clamp(Number.isFinite(p0.inkWeight)?p0.inkWeight:0),
      phase=Math.max(0,Number.isFinite(p0.inkPhase)?p0.inkPhase:0),k=mix(STOP,poseAt(phase),w);
  let gain=Math.min(1.8,Math.max(.1,Number.isFinite(p0.inkStride)?p0.inkStride:1));
  for(const n of ['a','ak','b','bk'])k[n][0]*=gain;
  // Use original pose channels for gestures outside the authored walk.
  // These are hand-illustrated shoulder and wrist positions, not visible bones.
  let arm=(side,angle,elbow)=>{
    const base=side==='a'?-13:13,delta=(angle??base)-base,ang=delta*Math.PI/180;
    const bend=(elbow??(side==='a'?12:-12))*Math.PI/180;
    let sh=side==='a'?-7:8, e=[sh+Math.sin(ang)*41,k.sh+45*Math.cos(ang)],
      z=[e[0]+Math.sin(ang+bend*.38)*43,e[1]+43*Math.cos(ang+bend*.38)];
    return [e,z]
  };
  if(w<1){
    let [ae,aw]=arm('a',p0.lArm,p0.lElbow),[be,bw]=arm('b',p0.rArm,p0.rElbow);
    // Neutral arms should hang naturally; manual joint changes are blended out while striding.
    if(Math.abs((p0.lArm??-13)+13)>3||Math.abs((p0.lElbow??12)-12)>3){k.ae=blend(ae,k.ae,w);k.aw=blend(aw,k.aw,w)}
    if(Math.abs((p0.rArm??13)-13)>3||Math.abs((p0.rElbow??-12)+12)>3){k.be=blend(be,k.be,w);k.bw=blend(bw,k.bw,w)}
  }
  return k
}
function draw(c,e0,p0,face,controls=false){
  const d=e0.design,ink='#252c31',skin=d.skin||'#f1c69b',suit=d.shirt||'#efdfbb',blue='#699ca1',hair=d.hair||'#303638',blush='#de8e73',paper='#e3d7bb';
  function p(d,fill,stroke=ink,w=6){let q=new Path2D(d);c.lineJoin='round';c.lineCap='round';if(fill){c.fillStyle=fill;c.fill(q)}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(q)}}
  function e(x,y,rx,ry,fill,stroke=ink,w=5){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
  const dash=(d,w=3,col=ink)=>p(d,null,col,w),dot=(x,y,rx=2.7,ry=2.5,col=ink)=>e(x,y,rx,ry,col,null);
  function drawHead(mode){
 // face has asymmetry and an original profile instead of an exact character from a reference
 const shock=mode==='panic', nervous=mode==='nervous';
 c.save();c.translate(0,-32);
 if(shock){c.rotate(-.12);c.scale(.91,1.07)}else if(nervous)c.rotate(.08);

 p('M-59 -71 Q-81 -117 -61 -160 Q-40 -212 29 -199 Q77 -194 91 -154 Q98 -121 82 -93 Q96 -80 103 -66 Q107 -55 92 -51 L82 -49 Q74 -30 54 -23 Q6 -11 -28 -25 Q-51 -33 -57 -59Z',skin,ink,9);
 // irregular outer ink is selectively doubled, not uniformly wobbling.
 dash('M-64 -98 Q-84 -144 -57 -173 Q-43 -193 -25 -196',2.4,'#38423f');
 dash('M71 -171 Q94 -146 87 -120',2.7,'#38423f');
 p('M-69 -84 Q-88 -82 -92 -103 Q-92 -122 -73 -128 Q-61 -129 -51 -114 L-52 -93Z',skin,ink,7);
 dash('M-74 -108 Q-69 -117 -60 -108',4.1);
 // hand-drawn dark hair: broad mass plus uneven tuft ends and isolated hatching.
 p('M-67 -94 Q-91 -130 -73 -170 Q-54 -213 0 -219 L-6 -239 L18 -218 Q50 -225 76 -190 L93 -192 L84 -176 L105 -172 Q96 -145 84 -132 L64 -143 L68 -165 Q38 -162 25 -186 Q0 -165 -25 -172 L-37 -141 Q-54 -139 -52 -107Z',hair,ink,7.5);
 dash('M-51 -179 Q-78 -205 -90 -185',4);dash('M-34 -197 Q-43 -225 -58 -228',3.5);
 dash('M5 -212 Q15 -241 28 -242',4.6);dash('M32 -209 Q58 -233 76 -224',3.5);
 dash('M55 -203 Q94 -219 105 -197',3.2);
 dash('M-63 -160 Q-53 -188 -38 -195',2.1,'#796b57');dash('M-55 -153 Q-46 -179 -33 -190',2.5,'#796b57');dash('M-20 -197 Q-10 -210 3 -211',2.0,'#796b57');
 // face ink treatment: a few purposeful creases and non-perfectly-shaped eyes.
 if(shock){
  p('M-10 -121 Q-15 -169 14 -176 Q37 -177 43 -142 Q48 -110 27 -100 Q2 -93 -10 -121Z','#fff5d8',ink,6.5);
  p('M41 -130 Q34 -171 62 -174 Q89 -178 95 -142 Q104 -115 84 -101 Q58 -90 44 -113Z','#fff5d8',ink,7);
  dot(20,-134,4.5,5);dot(69,-136,4,4.5);
  dash('M-10 -182 Q11 -196 35 -184',6);dash('M48 -186 Q67 -200 84 -187',6.3);
  p('M29 -64 Q37 -85 53 -85 Q70 -87 79 -68 Q92 -43 76 -29 Q57 -14 40 -28 Q25 -40 29 -64Z','#603542',ink,8);
  p('M39 -37 Q57 -51 72 -34 Q58 -23 43 -29Z','#e58e88',null);
  dash('M-40 -71 L-33 -63',3.3);dash('M-35 -82 L-27 -74',2.9);
  p('M-52 -141 Q-65 -114 -51 -112 Q-35 -115 -52 -141Z','#93c5c3',ink,3.6);
  dash('M-82 -224 L-91 -243',5);dash('M111 -208 L130 -218',4.7);dash('M125 -174 L144 -179',3.9);
 }else{
  let yy=nervous?-123:-120;
  // black oval eyes and understated nose, paired with untidy expressive brows.
  e(21,yy,6,11,ink,null);e(64,yy-2,5.5,10,ink,null);
  if(nervous){dash('M1 -143 Q12 -157 28 -146',6);dash('M49 -143 Q62 -150 74 -140',5.8);dash('M22 -48 Q36 -62 51 -48',5.6);dash('M20 -44 L32 -42',2.4)}
  else{dash('M1 -144 Q16 -149 28 -141',6);dash('M50 -143 Q61 -151 73 -144',5.8);dash('M27 -48 Q41 -45 54 -52',5)}
  e(10,-87,11,6,blush,null);e(82,-86,7,5,blush,null);
  dash('M43 -104 Q54 -100 49 -91',4.4);
  dash('M-12 -56 L-6 -51',2.3);dot(-15,-65,2.2,1.7);
  if(nervous){dash('M-26 -29 L-18 -22',2.4);dash('M-19 -32 L-14 -27',2.1)}
 }
 c.restore();
}
function taperedLimb(start,mid,end,width,color,far=false){
 const [ax,ay]=start,[bx,by]=mid,[dx,dy]=end;
 function off(x0,y0,x1,y1){let k=Math.hypot(x1-x0,y1-y0)||1;return [(y1-y0)/k,-(x1-x0)/k]}
 const n1=off(ax,ay,bx,by),n2=off(bx,by,dx,dy);let nx=(n1[0]+n2[0])*.5,ny=(n1[1]+n2[1])*.5;
 const u=width*.52,v=width*.44,w=width*.33;
 const A=[ax+n1[0]*u,ay+n1[1]*u],B=[bx+nx*v,by+ny*v],D=[dx+n2[0]*w,dy+n2[1]*w],D2=[dx-n2[0]*w,dy-n2[1]*w],B2=[bx-nx*v,by-ny*v],A2=[ax-n1[0]*u,ay-n1[1]*u];
 p('M'+A.join(' ')+' Q'+B.join(' ')+' '+D.join(' ')+' Q'+dx+' '+(dy+6)+' '+D2.join(' ')+' Q'+B2.join(' ')+' '+A2.join(' ')+'Z',color,ink,5.1);
 if(!far)dash('M'+(bx-4)+' '+(by-6)+' l5 8',2.2)
}
function shoe(pos,angle,col){c.save();c.translate(...pos);c.rotate(angle);p('M-16 -13 Q-7 -19 4 -11 Q14 -5 32 -6 Q41 -7 43 3 Q38 11 10 12 L-18 10 Q-24 5 -16 -13Z',col,ink,5);dash('M-13 7 Q9 10 34 6',2.2);c.restore()}

function drawProfile(x,y,k,mode,p0){
 c.save();c.translate(x,y);
 // two separate leg drawings; the feet are not derived from joint angles
 let ha=[3,k.hip],hb=[-8,k.hip+3];
 taperedLimb(hb,k.bk,k.b,30,'#c8c4ab',true);shoe(k.b,k.bt,'#668b91');
 taperedLimb(ha,k.ak,k.a,35,suit);shoe(k.a,k.at,'#7fa9a9');
 let shoulderX=4+(k.lean*10),shY=k.sh;
 // A small oxygen pack visibly sits behind the LEFT shoulder.
 p('M-32 '+(shY-13)+' Q-51 '+(shY-13)+' -53 '+(shY+10)+' L-53 '+(k.hip-9)+' Q-49 '+(k.hip-2)+' -31 '+(k.hip-6)+' L-22 '+(shY+1)+'Z','#84a8aa',ink,5.2);
 dash('M-48 '+(shY+12)+' L-48 '+(k.hip-17),2.7);
 // far arm behind body, placed on the far shoulder closer to the front
 taperedLimb([shoulderX+12,shY+13],k.ae,k.aw,27,'#d8cfb1',true);e(k.aw[0],k.aw[1],12,10,'#668b91',ink,4.5);
 // Dedicated side-profile upper torso: straighter back at left, chest projects right.
 p('M-19 '+(shY-14)+' Q1 '+(shY-23)+' 19 '+(shY-15)+' Q34 '+(shY-5)+' 38 '+(shY+17)+' Q31 '+(shY+37)+' 25 '+(k.hip+5)+' Q4 '+(k.hip+12)+' -24 '+(k.hip+3)+' Q-28 '+(shY+30)+' -19 '+(shY-14)+'Z',suit,ink,6.5);
 p('M-24 '+(k.hip-4)+' Q0 '+(k.hip+5)+' 25 '+k.hip+' L25 '+(k.hip+11)+' Q4 '+(k.hip+18)+' -24 '+(k.hip+11)+'Z',blue,ink,4.2);
 // narrow chest plate seen in profile, forward on the right.
 p('M25 '+(shY+8)+' L37 '+(shY+14)+' L31 '+(shY+35)+' L21 '+(shY+30)+'Z',blue,ink,3.7);
 dash('M-18 '+(shY+18)+' q5 11 4 22',2.8);dash('M10 '+(k.hip-17)+' l5 -7',2.3);
 // near arm clearly drawn over torso, swings in opposition to the near foot
 taperedLimb([shoulderX-5,shY+9],k.be,k.bw,30,suit);
 e(k.bw[0],k.bw[1],13,11,blue,ink,5);
 // loose little hair tufts and flat dot eyes from approved ink concept
 p('M-10 '+(shY-18)+' Q0 '+(shY-22)+' 13 '+(shY-17)+' L12 '+(shY-7)+' Q0 '+(shY-1)+' -12 '+(shY-8)+'Z',skin,ink,4);c.save();c.translate(shoulderX-3,shY+17);c.rotate((p0.head||0)*Math.PI/180*.7);c.scale(.52,.52);drawHead(mode);c.restore();
 c.restore();
}

  let k=actorPose(p0),f=face||{};
  let mode=(f.eyeL>1.35&&f.eyeR>1.35)||f.mouthOpen>.75?'panic':f.smile<-.22||f.sweat>.25?'nervous':'neutral';
  c.save();c.translate(p0.x,p0.y);c.rotate((p0.rotation||0)*Math.PI/180);c.scale((p0.scale||1)*(p0.flip===-1?-1:1),p0.scale||1);c.globalAlpha*=Number.isFinite(p0.opacity)?p0.opacity:1;c.translate(0,114);c.scale(SCALE,SCALE);
  drawProfile(0,0,k,mode,p0);c.restore();
  // Profile has a move box; legacy skeleton handles are intentionally not drawn.
  if(controls){c.save();c.translate(p0.x,p0.y);c.rotate((p0.rotation||0)*Math.PI/180);c.scale(p0.scale||1,p0.scale||1);c.setLineDash([5,5]);c.strokeStyle='#5fabc7';c.lineWidth=1.5/(p0.scale||1);c.strokeRect(-72,-165,144,286);c.restore();}
}
function strideSpec(distance,scale,seconds){
  const s=Math.max(.1,Number.isFinite(scale)?scale:1);
  const steps=distance===0?Math.max(1,Math.round(seconds*2)):Math.max(1,Math.round(Math.abs(distance)/(STEP*SCALE*s)));
  return {steps,phase:steps*PHASE,gain:distance===0?1:Math.abs(distance)/(steps*STEP*SCALE*s)};
}
global.KathaiInk=Object.freeze({asset:Object.freeze(asset),draw,actorPose,strideSpec,SCALE,STEP,PHASE});
})(typeof window!=='undefined'?window:globalThis);
