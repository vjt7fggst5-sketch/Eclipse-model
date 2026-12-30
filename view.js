/* Eclipse O01 rev.T: 3D-модель. Оси чертежа: X вправо (вид с экрана), Y к верхнему торцу, Z от спинки к экрану, мм. */
import * as THREE from 'three';
import { Studio } from './studio.js?v=20261230235918';
const $=i=>document.getElementById(i), V3=THREE.Vector3, Q4=THREE.Quaternion, M4=THREE.Matrix4;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cv=$('cv'), ST=new Studio(cv), {scene,cam}=ST;
// ---------- куда уезжают детали, когда телефон разобран: [x,y,z]
const EX={glass:[0,0,150],glass_ring:[0,0,136],end_plates:[0,0,143],panel:[0,0,126],screen_tape:[0,0,116],end_strip:[0,0,112],frame_screws:[0,0,112],midplate:[0,0,100],frame_ribs:[0,0,86],standoffs:[0,0,78],chip_pads:[0,0,72],feet:[0,0,72],stand_floor:[0,0,-31],hinge_cover:[0,0,-28],mesh_in:[0,0,-29],key_click:[0,0,-34],corner_pads:[0,0,10],mesh_out:[-6,0,4],air_seal:[0,0,20],board_pads:[0,0,34],mesh_sound:[0,0,10],usb_seal:[0,-12,2],ant_lte:[0,0,78],cam_front:[0,0,66],earpiece:[0,0,66],proximity:[0,0,66],display_driver:[0,0,66],disp_flex:[0,0,66],air_board:[0,0,46],ssd:[0,0,40],cooler:[0,0,30],fan:[0,0,12],cell_c:[0,0,56],foam:[0,0,50],cell_b:[0,0,42],cell_a:[0,0,28],cell_film:[0,0,20],ant_wifi2:[0,0,26],ant_gps:[0,0,22],ant_lte2:[0,0,22],cam_front_pcb:[0,0,48],tag_coil:[0,0,4],top_board:[0,0,13],heat_flex:[0,0,12],radio_board:[0,0,28],sdr_can:[0,0,24],sdr_board:[0,0,32],sdr_pad:[0,0,38],tof_board:[0,10,24],tof_window:[0,0,8],sense_board:[0,-4,14],sense_seal:[0,-10,8],heat_cam:[0,0,-20],heat_seal:[0,0,-27],heat_trim:[0,0,-52],heat_pad:[0,0,1],radio_pad:[0,0,17],heat_foil:[0,0,93],ib_pins:[0,14,30],ir_unit:[0,0,24],ir_window:[0,0,8],ant_433:[0,0,34],speaker_high:[0,0,14],card_board:[0,0,8],gauge:[0,0,18],vibro:[0,0,8],shield:[0,0,8],wifi:[0,0,4],phone_board:[0,0,7],flat_a:[0,0,3.5],flat_b:[0,0,4.5],cam_board:[0,0,6],cam_flex:[0,0,2],usb_flex:[0,-6,8],speaker_low:[0,-10,8],usb_c:[0,-14,0],usb_stop:[0,-10,4],
 shell:[0,0,-34],stand:[0,0,-34],stand_pin:[0,0,-34],lugs:[0,0,-34],stand_grip:[0,0,-34],stand_steel:[0,0,-34],stand_magnets:[0,0,-34],keyboard:[0,0,-34],kb_dock:[0,0,-30],ceiling:[0,0,-24],floor_top:[0,0,-26],floor_low:[0,0,-26],pins_top:[0,0,-30],pins_low:[0,0,-30],puck_top:[0,0,-52],puck_low:[0,0,-52],latch_top:[0,0,-34],latch_low:[0,0,-34],cam_ring:[0,0,-46],cam_glass:[0,0,-52],cam_rear:[0,0,-20],flash:[0,0,-54],
 ant_case:[0,0,10],ant_tune:[2,0,20],ant_tail:[-9,-4,10],ant_rod1:[-9,2,10],ant_rod2:[-16,2,10],ant_rod3:[-22,2,10],ant_rod4:[-27,2,10],ant_cap:[-27,8,10],
 act_top:[-22,0,-34],vol_up:[-22,0,-34],vol_down:[-22,0,-34],mod_left:[-12,0,0],act_low:[22,0,-34],power:[22,0,-34],card_cap:[22,0,-34],mod_power:[12,0,0],mod_act_low:[12,0,0],ant_wifi:[8,0,0]};
const ZC=10.85, SC=21.25, SWING=/^(stand|stand_grip|stand_steel|stand_pin)$/; // полтолщины, высота картинки, что откидывается вместе с опорой
const phone=new THREE.Group();phone.matrixAutoUpdate=false;scene.add(phone);
const P={}, loose=['keyboard','puck_top','puck_low'], HX=-2.7,HZ=1.0, stand=new THREE.Group();
// ---------- экран: домашний, блокировка, игровой режим — родные 1080 × 2400 точек
const AW=69.55,AH=154.56,YC=1.0,PPM=1080/AW,scr={};
const mkScreen=k=>k==='game'?Screens.make(k,AH,AW,PPM):Screens.make(k,AW,AH,PPM);
function screens(){for(const k of['home','lock','game']){const c=mkScreen(k);let t=scr[k];if(!t){t=scr[k]=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ST.R.capabilities.getMaxAnisotropy();t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter}t.image=c;t.needsUpdate=true}PAN.uS0.value=scr[face];PAN.uS1.value=scr.game;dirty=true}
for(const k of['home','lock','game']){const c=document.createElement('canvas');c.width=c.height=4;scr[k]=new THREE.CanvasTexture(c);scr[k].colorSpace=THREE.SRGBColorSpace}
setInterval(()=>{if(!document.hidden&&Screens.clock())screens()},5000);
const fonts=document.fonts&&document.fonts.load?Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 20px Inter','Привет 12:34 Az'))).catch(()=>0):Promise.resolve();
const PAN={uS0:{value:scr.home},uS1:{value:scr.game},uSX:{value:0},uOn:{value:20.3},uGap:{value:0},uAct:{value:new THREE.Vector4(0,YC,AW,AH)}};
let face='home';
// ---------- сборка сцены из точной сетки
// ---------- рентген: SH остаётся прозрачной оболочкой, SK пропадает совсем, остальное видно как есть
const SH=new Set(['shell','glass','keyboard','puck_top','puck_low','stand','card_cap']), SK=new Set(['panel','screen_tape','glass_ring','end_plates','end_strip','midplate','heat_foil','frame_ribs','ceiling','floor_top','floor_low','stand_floor','mesh_in','mesh_out','mesh_sound','stand_steel','stand_grip','hinge_cover','corner_pads','foam','cell_film','chip_pads','board_pads','air_seal','standoffs','feet','cam_ring','usb_seal']);
const skin=[], ghost=[];
function xray(){const x=S.xr,on=x>0;ST.U.uXy.value=-93+225*ez(x);ST.xs=on?skin.map(q=>q.m):null;for(const q of skin){q.m.visible=x<1;q.m.material=on?q.b:q.a}for(const m of ghost)m.visible=on}
const night=()=>{ST.U.uXd.value=(getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[255])[0]<.6*255?1:0};
const MT={}, hid={c:new Set(),o:new Set()}, U1={solo:0};
function part(b){if(/^ant_(rod|cap|tail)/.test(b.id))for(let i=0;i<b.ao.length;i+=4){b.ao[i]=b.ao[i+1]=b.id==='ant_cap'?235:255}
 const g=new THREE.BufferGeometry(),A=(n,a,k,z)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,z));A('position',b.p,3);A('aN',b.n,4,true);A('aUv',b.uv,2);A('aO',b.ao,4,true);g.setIndex(new THREE.BufferAttribute(b.ix,1));
 g.boundingBox=new THREE.Box3(new V3(...b.bb.slice(0,3)),new V3(...b.bb.slice(3)));g.boundingSphere=g.boundingBox.getBoundingSphere(new THREE.Sphere());return g}
function wire(m,k){m.matrixAutoUpdate=true;m.onBeforeRender=(r,s,c,g,t)=>{if(!t.uniforms||!t.uniforms.uHi)return;t.uniforms.uHi.value=m.userData.hi||0;t.uniforms.uSolo.value=Math.max(U1.solo,S.xr>0&&!m.userData.sk?1:0,m.userData.out?m.userData.out():0);if(t.uniforms.uLs)t.uniforms.uLs.value=m.userData.ls;t.uniformsNeedUpdate=true};return m}
function matX(id,glass){return glass?MT.xg=MT.xg||ST.mat('glass',{uG:{value:0},uFade:{value:1}},{XR:1}):id==='panel'?MT.xp=MT.xp||ST.mat('solid',PAN,{PANEL:1,XR:1}):/^mesh_/.test(id)?matFor(id):MT.xs=MT.xs||ST.mat('solid',{},{XR:1})}
function matFor(id,glass){if(glass){const k={glass:0,cam_glass:1,heat_trim:1,ir_window:1,tof_window:1,flash:2}[id];return MT['g'+k]=MT['g'+k]||ST.mat('glass',{uG:{value:k},uFade:{value:1}})}
 if(id==='panel')return MT.panel=MT.panel||ST.mat('solid',PAN,{PANEL:1});
 if(/^mesh_/.test(id))return MT.cut=MT.cut||Object.assign(ST.mat('solid',{},{CUT:1}),{side:THREE.DoubleSide,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,blendSrcAlpha:THREE.OneFactor,blendDstAlpha:THREE.OneMinusSrcAlphaFactor});
 return MT.solid=MT.solid||ST.mat('solid')}
const parts=[];
function build(list){
 for(const b of list){const root=new THREE.Group();root.userData=b;const g=part(b),n=b.t-b.g;const add=(from,cnt,glass)=>{const h=glass&&n?g.clone():g;h.setDrawRange(from*3,cnt*3);const m=wire(new THREE.Mesh(h,matFor(b.id,glass)));m.userData={id:b.id,hi:0,ls:/^(cam_|heat_cam|heat_trim|flash|bumper|ib_pins)/.test(b.id)?-1:0,out:RODS[b.id]!==undefined?()=>cl(S.an*4,0,1):b.id==='keyboard'?()=>Math.max(cl(S.kb*2,0,1),cl(S.gm*4,0,1)):/^puck/.test(b.id)?()=>Math.max(cl(S.pk*2,0,1),cl(S.gm*4,0,1)):SWING.test(b.id)?()=>Math.max(S.st,cl(S.gm*2-1,0,1)):null};m.frustumCulled=false;if(glass){m.renderOrder=b.id==='glass'?9:7;ST.noShadow.push(m)}if(m.userData.out&&!m.userData.ls)m.userData.ls=1;root.add(m);parts.push(m);if(SH.has(b.id)||SK.has(b.id)){m.userData.sk=1;skin.push({m,a:m.material,b:matX(b.id,glass)})}if(SH.has(b.id))for(const k of[1,0]){const q=new THREE.Mesh(h,MT['h'+k]=MT['h'+k]||ST.ghost(!!k));q.userData={id:b.id};q.frustumCulled=false;q.visible=false;q.renderOrder=k?12:12.5;ST.noShadow.push(q);ghost.push(q);root.add(q)}};
  if(n)add(0,n,false);if(b.g)add(n,b.g,true);P[b.id]=root;
  if(loose.includes(b.id)){root.matrixAutoUpdate=false;scene.add(root)}else if(SWING.test(b.id)){root.position.set(-HX,0,-HZ);stand.add(root)}else phone.add(root)}
 const g=plate(80.4,173.6,8.3,.7,21.23,.33,.2,[0,84.3,12,2]);const m=wire(new THREE.Mesh(conv(g,'gblack'),ST.mat('glass',{uG:{value:3},uFade:{value:1}})));m.geometry.computeBoundingBox();m.renderOrder=10;const pr=new THREE.Group();pr.add(m);pr.userData={id:'protector',name:'Защитное стекло'};m.userData={id:'protector'};P.protector=pr;phone.add(pr);parts.push(m);ST.noShadow.push(m);P.bumper.visible=pr.visible=false;
 stand.position.set(HX,0,HZ);phone.add(stand);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),ST.floorMat());fl.rotation.x=-Math.PI/2;fl.position.y=-95;fl.renderOrder=-1;ST.noShadow.push(fl);scene.add(fl);floor=fl}
let floor;
// защитное стекло: пластина с гладкой скруглённой кромкой и прорезью [x,y,длина,ширина] под динамик
function plate(W,L,r,yc,z,h,e,H){const V=[],Q=[],n=28,tri=(...a)=>{for(const [p,q] of a){V.push(...p);Q.push(...q)}},
 loop=(w,l,r,x,y)=>{const O=[];for(let k=0;k<4;k++){const sx=k===0||k===3?1:-1,sy=k<2?1:-1;for(let i=0;i<=n;i++){const a=(k+i/n)*Math.PI/2;O.push([x+sx*(w/2-r),y+sy*(l/2-r),Math.cos(a),Math.sin(a)])}}return O},
 side=(O,r,s)=>{const R=[[r,z,1,0],[r,z+h-e,1,0]];for(let i=1;i<=6;i++){const a=i/6*Math.PI/2;R.push([r-s*e*(1-Math.cos(a)),z+h-e+e*Math.sin(a),Math.cos(a),Math.sin(a)])}
  const at=(o,q)=>[[o[0]+o[2]*q[0],o[1]+o[3]*q[0],q[1]],[s*o[2]*q[2],s*o[3]*q[2],q[3]]];
  for(let i=0;i<O.length;i++){const a=O[i],b=O[(i+1)%O.length];for(let j=0;j<R.length-1;j++){const A=at(a,R[j]),B=at(b,R[j]),C=at(b,R[j+1]),D=at(a,R[j+1]);s>0?tri(A,B,C,A,C,D):tri(A,C,B,A,D,C)}}
  const q=R[R.length-1];return O.map(o=>new THREE.Vector2(o[0]+o[2]*q[0],o[1]+o[3]*q[0])).filter((p,i,a)=>p.distanceTo(a[(i+1)%a.length])>1e-6)};
 const c=side(loop(W,L,r,0,yc),r,1),k=H?[side(loop(H[2],H[3],H[3]/2-1e-4,H[0],H[1]),H[3]/2-1e-4,-1)]:[],P=[c,...k].flat();
 for(const f of THREE.ShapeUtils.triangulateShape(c,k)){let a=f.map(i=>P[i]);const o=(a[1].x-a[0].x)*(a[2].y-a[0].y)-(a[1].y-a[0].y)*(a[2].x-a[0].x);if(o<0)a=[a[0],a[2],a[1]];tri(...a.map(p=>[[p.x,p.y,z+h],[0,0,1]]))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(V),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(Q),3));return g}
function rrect(W,L,r){const s=new THREE.Shape(),a=W/2,b=L/2;s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.absarc(a-r,-b+r,r,-Math.PI/2,0);s.lineTo(a,b-r);s.absarc(a-r,b-r,r,0,Math.PI/2);s.lineTo(-a+r,b);s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI);s.lineTo(-a,-b+r);s.absarc(-a+r,-b+r,r,Math.PI,1.5*Math.PI);return s}
// обычную геометрию three перевести в наш формат вершин
function conv(g,mat){g=g.index?g.toNonIndexed():g;const p=g.attributes.position.array,nn=g.attributes.normal.array,n=p.length/3,k=PALN.indexOf(mat),N=new Float32Array(n*4),uv=new Float32Array(n*2),ao=new Uint8Array(n*4);for(let i=0;i<n;i++){N[i*4]=nn[i*3];N[i*4+1]=nn[i*3+1];N[i*4+2]=nn[i*3+2];const ax=Math.abs(N[i*4]),az=Math.abs(N[i*4+2]);uv[i*2]=ax>.7?p[i*3+1]:p[i*3];uv[i*2+1]=az>.7?p[i*3+1]:p[i*3+2];ao.set([255,255,k,0],i*4)}
 const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.BufferAttribute(p,3));o.setAttribute('aN',new THREE.BufferAttribute(N,4));o.setAttribute('aUv',new THREE.BufferAttribute(uv,2));o.setAttribute('aO',new THREE.BufferAttribute(ao,4,true));return o}
let PALN=[];
// ---------- положения
const basis=(x,y,z)=>new Q4().setFromRotationMatrix(new M4().makeBasis(new V3(...x),new V3(...y),new V3(...z)));
const c40=Math.cos(41*Math.PI/180),s40=Math.sin(41*Math.PI/180);
const HOLD={q:new Q4(),p:new V3(0,0,-ZC)}, GAME={q:basis([0,c40,-s40],[-1,0,0],[0,s40,c40]),p:new V3(0,30-95,-12)};
const at=(q,c,t)=>({q,p:new V3(...t).sub(new V3(...c).applyQuaternion(q))}), up=basis([0,0,-1],[-1,0,0],[0,1,0]), dn=basis([1,0,0],[0,0,1],[0,-1,0]);
const TABLE={keyboard:at(up,[20.4,-15.9,.3],[0,-95,66]),puck_top:at(dn,[-20.2,65.4,2.9],[-98,-95,66]),puck_low:at(dn,[-20.2,-65.4,2.9],[98,-95,66])};
const S={an:0,kb:0,pk:0,ex:0,xr:0,gm:0,sz:0,st:0,cs:0,as:0,dr:0}, T={...S}; let sel=null, dirty=true;
const v={yaw:-.5,pit:.16,d:790,tx:0,ty:0,tz:0}, w={...v};
const ez=t=>t*t*(3-2*t), cl=(x,a,b)=>Math.max(a,Math.min(b,x)), _m=new M4(), _p=new V3(), _q=new Q4(), one=new V3(1,1,1);
// игровой режим по шагам: достать клавиатуру и тачпады -> обвести их вокруг телефона и положить -> повернуть телефон и поставить
const seg=(t,a,b)=>ez(cl((t-a)/(b-a),0,1)), LIFT=50, OUT=153;
const WAY={keyboard:{c:[20.4,-15.9,.3],t:[.3,.68],v:[[20,-122,100],[0,-20,100]]},puck_top:{c:[-20.2,65.4,2.9],t:[.26,.64],v:[[-120,105,-65],[-96,-10,66]]},puck_low:{c:[-20.2,-65.4,2.9],t:[.26,.64],v:[[125,-15,-75],[96,-10,66]]}};
// ---------- выдвижная антенна: сначала тонкая трубка, потом толще, в конце выходит шарнир; наклон и поворот — на шарнире
const AX=[-36,67.25,7.2], UP=23.25, STEPA=11.6, AN={p:'Прямо',t:0,z:0}, POSE={'Прямо':[0,0],'Влево':[62,0],'Назад':[62,-90],'Вправо':[-45,0]}, RODS={ant_tail:0,ant_rod1:0,ant_rod2:1,ant_rod3:2,ant_rod4:3,ant_cap:3};
const RAD=Math.PI/180, _y=new V3(0,1,0), _z=new V3(0,0,1), _qa=new Q4(), _qb=new Q4();
function antenna(){const s=(UP+3*STEPA)*ez(S.an),b=cl(s-3*STEPA,0,UP);_qa.setFromAxisAngle(_y,AN.z*RAD);_qb.setFromAxisAngle(_z,AN.t*RAD).premultiply(_qa);
 for(const id in RODS){const m=P[id];if(!m)continue;const k=RODS[id];let r=0;for(let i=1;i<=k;i++)r+=cl(s-(3-i)*STEPA,0,STEPA);const q=id==='ant_tail'?_qa:_qb;m.quaternion.copy(q);
  _p.set(-AX[0],-AX[1]+r,-AX[2]).applyQuaternion(q);m.position.x+=_p.x+AX[0];m.position.y+=_p.y+AX[1]+b;m.position.z+=_p.z+AX[2]}}
function antStep(dt){const up=S.an>.999&&T.an>.5,[t,z]=up?POSE[AN.p]:[0,0],dz=z-AN.z;let mv=false;const go=(k,to,v)=>{const d=to-AN[k];if(Math.abs(d)<1e-3){AN[k]=to;return false}AN[k]+=calm?d:Math.sign(d)*Math.min(Math.abs(d),v*dt*Math.min(1,.18+Math.abs(d)/26));return true};
 if(Math.abs(dz)>1e-3&&Math.abs(AN.t)>1)mv=go('t',0,230);else if(Math.abs(dz)>1e-3)mv=go('z',z,260);else mv=go('t',t,170);return mv}
const hold=new M4(), bez=(a,b,c,d,t)=>{const u=1-t;return a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t};
function pose(){if((S.gm>.78)!==game){game=!game;faces()}const G=S.gm,g=seg(G,.56,1),up1=LIFT*seg(G,.02,.3);
 hold.makeTranslation(HOLD.p.x,HOLD.p.y+up1,HOLD.p.z);
 _q.copy(HOLD.q).slerp(GAME.q,g);_p.copy(HOLD.p);_p.y+=up1;_p.lerp(GAME.p,g);const arc=Math.sin(Math.PI*g);_p.y+=ARC[0]*arc;_p.z-=ARC[1]*arc;if(S.sz>0)_p.y-=(-87.8-FL)*ez(S.sz);phone.matrix.compose(_p,_q,one);
 if(S.dr>0){const k=ez(S.dr);_p.set(0,0,0).lerp(D.p,k);_q.set(0,0,0,1).slerp(D.q,k);phone.matrix.compose(_p,_q,one).multiply(_m.makeTranslation(0,0,-ZC))}
 phone.matrixWorldNeedsUpdate=true;
 const e=ez(S.ex);for(const id in P){const o=EX[id];if(!o||loose.includes(id))continue;const m=P[id],b=SWING.test(id)?[-HX,0,-HZ]:[0,0,0];const q=1-stepIn(id);m.position.set(b[0]+o[0]*e,b[1]+o[1]*e,b[2]+o[2]*e+FLY*q);m.visible=q<.999}
 antenna();
 stand.rotation.y=-Math.max(ez(S.st),seg(G,.56,.86))*76*Math.PI/180;
 const lt=Math.max(ez(cl(S.pk*3,0,1)),seg(G,0,.08)-seg(G,.28,.36));if(P.latch_top){P.latch_top.position.y=-1.6*lt;P.latch_low.position.y=1.6*lt}
 for(const id of loose){const m=P[id];if(!m)continue;const o=EX[id],w1=WAY[id];let dy=0,dz=o[2]*e;
  if(id==='keyboard')dy=-Math.max(175*ez(S.kb),OUT*seg(G,.02,.3));else dz-=46*Math.max(ez(cl(S.pk*1.5-.5,0,1)),seg(G,.08,.26));
  {const q=1-stepIn(id);if(id==='keyboard')dy-=175*q;else dz-=60*q;m.visible=q<.999}
  _m.makeTranslation(0,dy,dz).premultiply(G>0?hold:phone.matrix);
  const t=seg(G,w1.t[0],w1.t[1]);
  if(t>0){const c=new V3(...w1.c),a=c.clone().applyMatrix4(_m),tb=TABLE[id],b=c.clone().applyQuaternion(tb.q).add(tb.p),qa=new Q4().slerp(tb.q,ez(cl((t-.12)/.88,0,1))),[u,v1]=w1.v;
   const k=new V3(bez(a.x,u[0],v1[0],b.x,t),bez(a.y,u[1],v1[1],b.y,t),bez(a.z,u[2],v1[2],b.z,t));_m.compose(k.sub(c.applyQuaternion(qa)),qa,one)}
  m.matrix.copy(_m);m.matrixWorldNeedsUpdate=true}
 if(P.bumper){const c=Math.max(ez(S.cs),D.cased?ez(cl(S.dr*1.6,0,1)):0);P.bumper.visible=P.protector.visible=c>.01;ST.U.uCs.value=cl(c*6-5,0,1);P.bumper.position.z=-70*(1-c);P.protector.position.z=60*(1-c);P.protector.children[0].material.uniforms.uFade.value=c}
 for(const o of ghosts)o.visible=S.sz>.01,o.position.z=o.userData.z-260*(1-ez(S.sz));dims.visible=S.sz>.7;if(dims.visible){const q=ez(cl((S.sz-.7)/.3,0,1));for(const m of dims.children)m.material.opacity=q}
 floor.material.uniforms.uK.value=1-.0*G;{const q=Math.max(S.dr,S.sz);ground.visible=q>.01;ground.material.opacity=ez(q);ground.position.x=S.sz>S.dr?50*ez(S.sz):0}
 ST.U.uBs.value.set(Math.max(cl(S.pk*2,0,1),cl(S.gm*4,0,1)),Math.max(cl(S.kb*2,0,1),cl(S.gm*4,0,1)),Math.max(S.st,cl(S.gm*2-1,0,1)));
 xray();U1.solo=Math.max(ez(cl(S.ex*1.4,0,1)),S.as>0?ez(S.as):0);
 // чего не видно, то не рисуем
 {const all=S.ex>0||S.as>0||S.xr>0,open=S.kb>0||S.pk>0||S.st>0||S.gm>0;if(!all)for(const id of hid.c)if(P[id]&&(!open||hid.o.has(id))&&!(S.an>0&&RODS[id]!==undefined))P[id].visible=false}
 PAN.uSX.value=game?1:0;PAN.uGap.value=Math.max(ez(cl(S.ex*3,0,1)),S.as>0?1-stepIn('glass'):0)*.12;PAN.uS0.value=scr[face];
}
let game=false;
// ---------- сборка по шагам: номер шага, на котором деталь встаёт на место
const FLY=150, AT={}, A={n:0,t:0}, NS=DATA.steps.length;DATA.steps.forEach((s,i)=>s[2].forEach(id=>AT[id]=i));
function stepIn(id){if(S.as<=0)return 1;const k=AT[id]??0;return Math.max(k?ez(cl(A.n-k+1,0,1)):1,1-ez(S.as))}
// ---------- падение: движение твёрдой коробки для показа, цифры — из расчёта (DATA.drops)
const D={p:new V3(),q:new Q4(),v:new V3(),w:new V3(),ph:'off',t:0,sc:1,how:'Экраном',cased:false,hit:0,p0:new V3(),q0:new Q4(),q1:new Q4(),still:0,e:.09,wd:45,vd:20,mu:.24};
const FL=-95, DROP_Y=430, HB=[38.4,85,8.35], RR=2.5, INV=[12/(177*177+21.7*21.7),12/(83.8*83.8+21.7*21.7),12/(83.8*83.8+177*177)], HV=[.75,1.2,1.5,1.2,1.2];
const eu=(x,y,z)=>new Q4().setFromEuler(new THREE.Euler(x,y,z,'ZXY')), AIM={'Углом':eu(.12,.05,-.46),'Ребром':eu(.05,.09,Math.PI/2-.05),'Торцом':eu(.06,.03,.014),'Спинкой':eu(-Math.PI/2+.05,0,.05),'Экраном':eu(Math.PI/2-.04,0,.04)};
let ground;const mkGround=()=>{const c=document.createElement('canvas');c.width=c.height=2048;const m=new THREE.Mesh(new THREE.CircleGeometry(300,64),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.y=FL-.6;m.visible=false;m.renderOrder=-2;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.NoColorSpace;t.anisotropy=8;m.material.map=t;
 m.paint=wood=>{const g=c.getContext('2d');g.setTransform(4,0,0,4,0,0);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;g.globalCompositeOperation='source-over';const dk=(getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g)||[255])[0]<.6*255;g.fillStyle=wood?(dk?'#80603f':'#c8a274'):(dk?'#56524d':'#cbc7c0');g.fillRect(0,0,512,512);
  if(wood)for(let i=0;i<8;i++){g.fillStyle=`rgba(${r()<.5?'90,55,25':'255,225,180'},${.05+.12*r()})`;g.fillRect(i*64,0,64,512);g.fillStyle='rgba(60,35,15,.45)';g.fillRect(i*64,0,1.5,512);for(let k=0;k<26;k++){g.fillStyle=`rgba(80,45,20,${.05+.1*r()})`;g.fillRect(i*64+r()*62,r()*512,1,40+r()*160)}}
  else for(let i=0;i<21000;i++){const k=r();g.fillStyle=k<.5?`rgba(60,58,55,${.05+.16*r()})`:`rgba(255,252,246,${.05+.14*r()})`;const z=.3+1.3*r()*r();g.fillRect(r()*512,r()*512,z,z)}
  const f=g.createRadialGradient(256,256,90,256,256,254);f.addColorStop(0,'rgba(0,0,0,1)');f.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=f;g.fillRect(0,0,512,512);t.needsUpdate=true;dirty=true};
 scene.add(m);ST.noShadow.push(m);return m};
function rigid(h){const p=D.p,q=D.q,v1=D.v,w1=D.w,iq=q.clone().conjugate(),J=x=>{const a=x.clone().applyQuaternion(iq);a.set(a.x*INV[0],a.y*INV[1],a.z*INV[2]);return a.applyQuaternion(q)};
 v1.y-=9810*h;let deep=0,on=0;
 for(let it=0;it<3;it++)for(let i=0;i<8;i++){const r=new V3(i&1?HB[0]:-HB[0],i&2?HB[1]:-HB[1],i&4?HB[2]:-HB[2]).applyQuaternion(q);r.y-=RR;const y=p.y+r.y-FL;if(y>.02)continue;on++;deep=Math.min(deep,y);
  const u=w1.clone().cross(r).add(v1),vn=u.y;if(vn>=0)continue;if(!D.hit){D.hit=1}
  const n=new V3(0,1,0),kn=1+J(r.clone().cross(n)).cross(r).y,jn=-(1+(vn<-260?D.e:0))*vn/kn,ft=new V3(u.x,0,u.z),s=ft.length(),im=n.multiplyScalar(jn);
  if(s>1e-3){ft.multiplyScalar(-1/s);const kt=1+J(r.clone().cross(ft)).cross(r).dot(ft);im.addScaledVector(ft,Math.min(D.mu*jn,s/kt))}
  v1.add(im);w1.add(J(r.clone().cross(im)))}
 p.addScaledVector(v1,h);p.y-=deep*.25;const a=w1.length()*h;if(a>1e-9)q.premultiply(new Q4().setFromAxisAngle(w1.clone().normalize(),a)).normalize();
 if(on){v1.x*=1-D.vd*h;v1.z*=1-D.vd*h;w1.multiplyScalar(1-D.wd*h);const nz=new V3(0,0,1).applyQuaternion(q).y;D.still=v1.length()<22&&w1.length()<.35&&(Math.abs(nz)>.996||Math.abs(nz)<.02)?D.still+h:0}}
function drop(){D.ph='lift';D.t=0;D.hit=0;D.still=0;D.p0.copy(D.p);D.q0.copy(D.q);D.q1.copy(AIM[D.how]);bar()}
function loosen(){const H=HV[D.sc]*1000,d=Math.min(H-50,DROP_Y-FL-90);D.p.set(0,DROP_Y,0);D.q.copy(D.q1);D.v.set(0,-Math.sqrt(2*9810*(H-d)),0);D.w.set(0,0,0);D.ph='fall'}
function fallTick(dt){if(!T.dr||S.dr<1||D.ph==='off'||D.ph==='rest')return false;
 if(D.ph==='lift'){D.t+=dt*(calm?1e3:1.7);const k=ez(cl(D.t,0,1));D.p.copy(D.p0).lerp(new V3(0,DROP_Y,0),k);D.q.copy(D.q0).slerp(D.q1,k);if(D.t>=1){loosen()}return true}
 const slow=calm?1e3:D.hit?(D.t+=dt,D.t<1.9?.2:.6):D.p.y>130?.42:.11;let left=calm?4:Math.min(dt,.034)*slow,was=D.hit;const h=1/2400;if(!was)D.t=0;
 while(left>0&&D.still<.12){rigid(h);left-=h}
 if(D.hit&&!was||D.still>=.12){if(D.still>=.12)D.ph='rest';bar()}return true}
const ARC=[28,0];
// шаг анимации: разборка и сравнение ждут, пока остальное вернётся на место, и наоборот
const SOLO=/ex|sz|as|dr|xr/;
function step(dt){let mv=fallTick(dt)|antStep(dt)?true:false;if(S.as>0&&A.n!==A.t){const d=A.t-A.n;A.n+=calm?d:Math.sign(d)*Math.min(Math.abs(d),dt*(Math.abs(d)>1.01?3.2:1.25));mv=true}
 for(const k in S){const d=T[k]-S[k];if(Math.abs(d)<=1e-4){S[k]=T[k];continue}
  if(d>0&&!calm&&Object.keys(S).some(q=>q!==k&&S[q]>1e-3&&T[q]<S[q]&&(SOLO.test(k)||SOLO.test(q)))){mv=true;continue}
  if(k==='an'&&d<0&&(Math.abs(AN.t)>.01||Math.abs(AN.z)>.01)&&!calm){mv=true;continue}
  const sp=calm?1e3:(k==='an'?.8:k==='gm'?.36:k==='sz'?2.4:k==='kb'?.9:k==='xr'?.62:1.1);S[k]+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);mv=true}
 return mv}
// ---------- рядом с iPhone: оба стоят на полу, экраны в одной плоскости, размеры подписаны
const ghosts=[], IPH={x:103,W:78,L:163.4,T:8.75}, DM=[], dims=new THREE.Group();
function slab(){const {x,W,L,T:t}=IPH,g=new THREE.ExtrudeGeometry(rrect(W-2.4,L-2.4,12.8),{depth:t-2.4,bevelSize:1.2,bevelThickness:1.2,bevelSegments:8,curveSegments:40});g.translate(0,0,1.2);
 const o=new THREE.Group();for(const [q,m] of[[g,'nick']]){const k=wire(new THREE.Mesh(conv(q,m),ST.mat('solid')));k.frustumCulled=false;k.userData={hi:0,ls:-1};k.geometry.computeBoundingBox();o.add(k)}
 // лицо: чёрное стекло и подпись, без чужого оформления
 const c=document.createElement('canvas');c.width=1125;c.height=2406;const q=c.getContext('2d'),R=(x,y,w,h,r)=>{q.beginPath();q.moveTo(x+r,y);q.arcTo(x+w,y,x+w,y+h,r);q.arcTo(x+w,y+h,x,y+h,r);q.arcTo(x,y+h,x,y,r);q.arcTo(x,y,x+w,y,r);q.closePath()};
 const paintIph=()=>{q.clearRect(0,0,1125,2406);R(0,0,1125,2406,186);q.fillStyle='#060607';q.fill();const G=q.createLinearGradient(0,0,1125,2406);G.addColorStop(0,'#3d4654');G.addColorStop(.5,'#1d222b');G.addColorStop(1,'#0e1015');R(32,32,1061,2342,158);q.fillStyle=G;q.fill();const g2=q.createRadialGradient(300,500,0,300,500,1500);g2.addColorStop(0,'rgba(150,175,215,.30)');g2.addColorStop(1,'rgba(150,175,215,0)');q.fillStyle=g2;q.fill();q.textAlign='center';q.fillStyle='#fff';q.font='700 112px Inter,-apple-system,sans-serif';q.fillText('iPhone',562,1130);q.font='600 78px Inter,-apple-system,sans-serif';q.fillText('17 Pro Max',562,1250);q.fillStyle='rgba(255,255,255,.62)';q.font='500 50px Inter,-apple-system,sans-serif';q.fillText('только размеры',562,1352)};paintIph();
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.NoColorSpace;tx.anisotropy=8;fonts.then(()=>{paintIph();tx.needsUpdate=true;dirty=true});const pm=new THREE.Mesh(new THREE.PlaneGeometry(75,160.4),new THREE.MeshBasicMaterial({map:tx,transparent:true}));pm.position.set(0,0,t+.03);pm.frustumCulled=false;pm.geometry.computeBoundingBox();ST.noShadow.push(pm);o.add(pm);
 o.userData={z:21.7-ZC-t};o.position.set(x,FL+L/2,0);o.visible=false;scene.add(o);ghosts.push(o)}
function rulers(){const mk=(P,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...P.slice(3)),c);m.position.set(...P.slice(0,3));m.frustumCulled=false;dims.add(m)},col=h=>{const c=new THREE.Color(h);c.convertLinearToSRGB();return new THREE.MeshBasicMaterial({color:c,transparent:true})},k=.55,e=3.2;
 const dev=(x0,x1,y1,z0,z1,sd,c,name,H,W,Z)=>{const x=sd<0?x0-7:x1+7,y=y1+7,zc=(z0+z1)/2;mk([x,(FL+y1)/2,zc,k,y1-FL,k],c);for(const q of[FL+k/2,y1-k/2])mk([x,q,zc,e,k,k],c);mk([(x0+x1)/2,y,zc,x1-x0,k,k],c);for(const q of[x0+k/2,x1-k/2])mk([q,y,zc,k,e,k],c);mk([x,FL+k/2,zc,k,k,z1-z0],c);for(const q of[z0+k/2,z1-k/2])mk([x,FL+k/2,q,e,k,k],c);
  const tag=(t,a,b,cls)=>{const d=document.createElement('div');d.className='dm '+cls;d.textContent=t;d.hidden=true;$('v-phone').insertBefore(d,$('dock'));DM.push({d,a:new V3(...a),b:new V3(...b)})};tag(name,[x0,y+10.5,zc],[x1,y+10.5,zc],'nm');tag(H,[x,FL,zc],[x,y1,zc],'');tag(W,[x0,y,zc],[x1,y,zc],'');tag(Z,[x,FL,z0],[x,FL,z1],'th')};
 const y0=FL+177;dev(-41.9,41.9,y0,-ZC,ZC,-1,col('#ff7a2a'),'Eclipse O01','177','83,8','21,7');dev(IPH.x-39,IPH.x+39,FL+IPH.L,ZC-IPH.T,ZC,1,col('#8f95a1'),'iPhone 17 Pro Max','163,4','78','8,75');dims.visible=false;scene.add(dims);ST.noShadow.push(dims)}
// ---------- камера
const fit=()=>{const a=cv.clientWidth/Math.max(1,cv.clientHeight);return a<.62?1.12:a<1?1:.84};
function view(yaw,pit,d,t=[0,0,0]){while(yaw-v.yaw>Math.PI)yaw-=2*Math.PI;while(yaw-v.yaw<-Math.PI)yaw+=2*Math.PI;Object.assign(w,{yaw,pit,d:d*1.414*fit(),tx:t[0],ty:t[1],tz:t[2]});dirty=true}
const pads=()=>innerWidth>=900?[30,74,82]:[18,76,96];
function homeAt(yaw,pit){view(yaw,pit,300,S.gm>.5?[0,-60,0]:[0,0,0]);const f=solve(corners({an:0,kb:0,pk:0,ex:0,gm:S.gm>.5?1:0,sz:0,st:0,cs:0,as:0,dr:0}),{d:380,tx:0,ty:w.ty,tz:0},pads());Object.assign(w,{d:f.d*1.03,tx:f.tx,ty:f.ty,tz:f.tz});hk=key();dirty=true}
let hk='';const key=()=>[w.d,w.tx,w.ty,w.tz].map(x=>x.toFixed(2)).join();
const HOME=()=>homeAt(-.48,.14);
let base=null;
function corners(state){if(state.dr||state.as||state.sz){const a=state.dr?[-110,110,FL-2,150,-85,85]:state.sz?[-59,160,FL-5,105,-12,12]:[-46,46,-90,90,-14,95],o=[];for(let i=0;i<8;i++)o.push(new V3(a[i&1],a[2+(i>>1&1)],a[4+(i>>2)]));return o}
 const o={...S};Object.assign(S,state);pose();scene.updateMatrixWorld(true);const out=[],b=new THREE.Box3();
 for(const m of [...Object.values(P),...ghosts]){if(!m.visible)continue;b.setFromObject(m);if(b.isEmpty())continue;for(let i=0;i<8;i++)out.push(new V3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z))}
 Object.assign(S,o);pose();return out}
function solve(pts,c,mg){const W=cv.clientWidth,H=cv.clientHeight,tv=Math.tan(cam.fov*Math.PI/360),th=tv*W/H,cp=Math.cos(w.pit);
 const b=new V3(cp*Math.sin(w.yaw),Math.sin(w.pit),cp*Math.cos(w.yaw)),r=new V3(Math.cos(w.yaw),0,-Math.sin(w.yaw)),u=b.clone().cross(r),t=new V3(c.tx,c.ty,c.tz);
 const kx=th*Math.max(.5,1-2*mg[0]/W),ku=tv*Math.max(.4,1-2*mg[1]/H),kd=tv*Math.max(.03,1-2*mg[2]/H),q=pts.map(p=>{const e=p.clone().sub(t);return[e.dot(r),e.dot(u),-e.dot(b)]});
 const range=d=>{let x0=-1e9,x1=1e9,y0=-1e9,y1=1e9;for(const [x,y,z] of q){const h=d+z;if(h<5)return null;x0=Math.max(x0,x-kx*h);x1=Math.min(x1,x+kx*h);y0=Math.max(y0,y-ku*h);y1=Math.min(y1,y+kd*h)}return x0<=x1&&y0<=y1?[cl(0,x0,x1),cl(0,y0,y1)]:null};
 let d=c.d,s=range(d);if(!s){let lo=d,hi=4200;for(let i=0;i<26;i++){const m=(lo+hi)/2;if(range(m))hi=m;else lo=m}d=hi;s=range(d)||[0,0]}
 t.addScaledVector(r,s[0]).addScaledVector(u,s[1]);return{d,tx:t.x,ty:t.y,tz:t.z,same:d===c.d&&!s[0]&&!s[1]}}
let later=null; // приближаемся только после того, как детали вернулись на место
function frame(){const now=later||{d:w.d,tx:w.tx,ty:w.ty,tz:w.tz},zero={an:0,kb:0,pk:0,ex:0,gm:0,sz:0,st:0,cs:0,as:0,dr:0};
 if(!base&&!later&&!solve(corners(zero),now,[0,0,0]).same)return;
 const from=base||now,f=solve(corners({...T}),from,[14,pads()[1]-3,Math.max(pads()[2]-4,$('dock').offsetHeight+10)]),to={d:f.d,tx:f.tx,ty:f.ty,tz:f.tz};base=f.same?null:from;later=null;
 if(f.d<w.d-1&&closing())later=to;else Object.assign(w,to);dirty=true}
const closing=()=>Object.keys(S).some(k=>T[k]<S[k]&&S[k]>.1);
function size(){const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;ST.size(W,H);dirty=true}
addEventListener('resize',()=>{const same=hk===key();size();if(same&&cv.clientWidth)homeAt(w.yaw,w.pit);else if(base&&cv.clientWidth){Object.assign(w,base);base=later=null;frame()}});
const bx=new THREE.Box3(),b1=new THREE.Box3(),bc=new V3();
function span(){bx.makeEmpty();for(const id in P){const r=P[id];if(!r.visible)continue;for(const m of r.children){b1.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);bx.union(b1)}}for(const o of ghosts)if(o.visible)for(const m of o.children){b1.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld);bx.union(b1)}bx.getCenter(bc);ST.bounds(bc.clone(),bx.min.distanceTo(bx.max)/2+4)}
let last=0,idle=0,spin=[0,0],drag=false;
function tick(t){requestAnimationFrame(tick);if(window.O01&&O01.stop)return;const raw=t-last,dt=Math.min(50,raw)/1000;last=t;if(document.hidden||!cv.clientWidth)return;
 let mv=window.O01&&O01.hold?(dirty=true):step(dt),go2=false;if(later&&!closing()){Object.assign(w,later);later=null}
 if(!drag&&(Math.abs(spin[0])>1e-4||Math.abs(spin[1])>1e-4)&&!calm){w.yaw+=spin[0]*dt*60;w.pit=lim(w.pit+spin[1]*dt*60);v.yaw=w.yaw;v.pit=w.pit;const k=Math.pow(.93,dt*60);spin[0]*=k;spin[1]*=k;go2=true}
 for(const k in v){const d=w[k]-v[k];if(Math.abs(d)>2e-4*(k==='d'?100:k[0]==='t'?60:1)){v[k]+=d*(calm?1:1-Math.exp(-dt*7.5));go2=true}else v[k]=w[k]}
 const act=mv||dirty||go2||nudge;nudge=false;
 if(!act){if(idle++>5)ST.still();return}
 if(idle===0&&raw<700)ST.pace(raw);idle=0;const redo=mv||dirty;dirty=false;
 if(redo){pose();scene.updateMatrixWorld(true);span()}
 if(Math.cos(w.yaw)<0!==back){back=!back;sync();dirty=false}
 aim();ST.live(redo);tags()}
// снимок для проверки: сразу конечное положение и n кадров накопления (0 — быстрый режим)
function snap(n){for(let i=0;i<900&&(step(.03)||later);i++)if(later&&!closing()){Object.assign(w,later);later=null}Object.assign(v,w);pose();scene.updateMatrixWorld(true);span();aim();ST.live(true);if(n)while(ST.still());return cv.toDataURL()}
function aim(){const cp=Math.cos(v.pit);cam.position.set(v.tx+v.d*cp*Math.sin(v.yaw),v.ty+v.d*Math.sin(v.pit),v.tz+v.d*cp*Math.cos(v.yaw));cam.lookAt(v.tx,v.ty,v.tz);cam.near=Math.max(2,v.d-420);cam.far=v.d+1500;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);if(floor)floor.visible=cam.position.y>-90}
const lim=p=>cl(p,S.gm>.5||S.dr>.5?-.12:-1.5,1.5);
function tags(){const W=cv.clientWidth,H=cv.clientHeight,q=S.sz>.85&&T.sz;for(const t of DM){const p=t.a.clone().project(cam),r=t.b.clone().project(cam),L=Math.hypot((p.x-r.x)*W,(p.y-r.y)*H)/2,on=q&&L>(t.d.classList.contains('nm')?70:t.d.classList.contains('th')?9:30);t.d.hidden=!on;if(!on)continue;t.d.style.left=((p.x+r.x)/4+.5)*W+'px';t.d.style.top=(.5-(p.y+r.y)/4)*H+'px'}}
// ---------- жесты: крутить с инерцией, щипок и колесо приближают туда, куда показываешь
const pt=new Map(),DMIN=26,DMAX=3600;let mvd=0,t0=0,pin=0,mid=null,lt=0;
const rc=new THREE.Raycaster(),nd=new THREE.Vector2();
function ray(x,y){const r=cv.getBoundingClientRect();nd.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);rc.setFromCamera(nd,cam);return rc.intersectObjects(parts,false).filter(h=>seen(h.object))[0]}
const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
function pan(dx,dy){const k=2*v.d*Math.tan(cam.fov*Math.PI/360)/cv.clientHeight,e=cam.matrixWorld.elements;for(const [q,i] of[['tx',0],['ty',1],['tz',2]]){w[q]+=(-dx*e[i]+dy*e[4+i])*k;v[q]=w[q]}}
function zoom(f,x,y,hit){base=later=null;const d=cl(w.d*f,DMIN,DMAX);f=d/w.d;const r=cv.getBoundingClientRect(),h=2*Math.tan(cam.fov*Math.PI/360)/cv.clientHeight,e=cam.matrixWorld.elements,sx=(x-r.left-r.width/2)*h,sy=-(y-r.top-r.height/2)*h;let q=w.d;if(hit){q=hit.point.clone().sub(cam.position).dot(new V3(-e[8],-e[9],-e[10]));}
 const s=q*(1-f);['tx','ty','tz'].forEach((k,i)=>w[k]+=(sx*e[i]+sy*e[4+i])*s+(hit?-e[8+i]*(q-v.d)*(1-f):0));w.d=d;dirty=dirty||false;go1()}
let go1=()=>{};
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);spin=[0,0];drag=true;lt=e.timeStamp;if(pt.size===1){mvd=0;t0=e.timeStamp}else{pin=0;mvd=99}});
cv.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1],dt=Math.max(4,e.timeStamp-lt);lt=e.timeStamp;
 if(pt.size===1){mvd+=Math.abs(dx)+Math.abs(dy);if(e.buttons===2||e.shiftKey&&e.pointerType==='mouse'){base=later=null;pan(dx,dy)}else{const z=cl(v.d/700,.16,1),a=-dx*.0082*z,b=dy*.0072*z;w.yaw+=a;w.pit=lim(w.pit+b);v.yaw=w.yaw;v.pit=w.pit;const m=cl(dt/30,0,1);spin=[spin[0]*(1-m)+a/dt*16.7*m,spin[1]*(1-m)+b/dt*16.7*m]}nudge=true}
 pt.set(e.pointerId,[e.clientX,e.clientY]);
 if(pt.size===2){const [a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(pin){base=later=null;pan(m[0]-mid[0],m[1]-mid[1]);aim();zoom(pin/d,m[0],m[1],zh);v.d=w.d;v.tx=w.tx;v.ty=w.ty;v.tz=w.tz;nudge=true}else zh=ray(m[0],m[1]);pin=d;mid=m}});
let zh=null,nudge=false;
const upf=e=>{const tap=pt.size===1&&mvd<9&&e.timeStamp-t0<450;pt.delete(e.pointerId);pin=0;if(!pt.size){drag=false;if(e.timeStamp-lt>70||pt.size)spin=[0,0]}else spin=[0,0];if(tap&&e.type==='pointerup'){if(e.timeStamp-dbl<320&&Math.hypot(e.clientX-dx0,e.clientY-dy0)<30){dbl=0;clearTimeout(tapT);const h=ray(e.clientX,e.clientY);near(h)}else{dbl=e.timeStamp;dx0=e.clientX;dy0=e.clientY;const x=e.clientX,y=e.clientY;clearTimeout(tapT);tapT=setTimeout(()=>pick(x,y),240)}}};
let dbl=0,dx0=0,dy0=0,tapT=0;
cv.addEventListener('pointerup',upf);cv.addEventListener('pointercancel',upf);cv.addEventListener('contextmenu',e=>e.preventDefault());
// двойное касание: подлететь к точке, ещё раз — вернуться
function near(h){if(!h||w.d<230){base=null;later=null;HOME2();return}base=base||{d:w.d,tx:w.tx,ty:w.ty,tz:w.tz};Object.assign(w,{d:170,tx:h.point.x,ty:h.point.y,tz:h.point.z});nudge=true}
function HOME2(){homeAt(w.yaw,w.pit);frame();nudge=true}
let wt=0,wh=null;
cv.addEventListener('wheel',e=>{e.preventDefault();if(e.timeStamp-wt>250)wh=ray(e.clientX,e.clientY);wt=e.timeStamp;const u=e.deltaMode===1?18:1;zoom(Math.exp(cl(e.deltaY*u,-140,140)*(e.ctrlKey?.008:.0016)),e.clientX,e.clientY,wh);nudge=true},{passive:false});
function pick(x,y){const h=ray(x,y);if(!h)return choose(null);const id=h.object.userData.id;
 if((id==='glass'||id==='panel'||id==='protector')&&S.ex<.05&&S.as<.05){const p=h.object.worldToLocal(h.point.clone());if(p.z>19&&Math.abs(p.x)<AW/2&&Math.abs(p.y-YC)<AH/2){if(S.gm<.5){face=face==='home'?'lock':'home';faces()}return}}
 if(RODS[id]!==undefined&&!T.an&&S.ex<.05&&S.as<.05&&S.gm<.05&&S.dr<.05&&S.sz<.05)return go('an');
 choose(id)}
function hi(m,on){if(m)for(const c of m.children)c.userData.hi=on?1:0}
function choose(id){if(id&&!P[id])id=null;hi(P[sel],false);sel=id===sel?null:id;hi(P[sel],true);dirty=true;const c=$('card');if(!sel){c.hidden=true;return}
 const d=(DATA.parts[sel]||['','','']);c.textContent='';const el=(t,x,k)=>{const n=document.createElement(t);n.textContent=x;if(k)n.className=k;c.append(n);return n};
 el('b',P[sel].userData.name);if(d[0])el('p',d[0]);if(d[1])el('p',d[1]);el('p',d[2],'s');const bi=DATA.buy[sel];if(bi!=null){const r=DATA.cost[bi],f=x=>x.toLocaleString('ru-RU').replace(/\s/g,'\u00a0')+'\u00a0₽';el('p',bi?`${r[0]}: ${f(r[3])}, не дороже ${f(r[4])}`:'Берём из консоли, отдельно платить не надо','m');if(r[2]&&bi){const l=el('a','Где купить');l.href=r[2];l.target='_blank';l.rel='noopener'}}const x=el('button','×');x.setAttribute('aria-label','Закрыть');x.onclick=()=>choose(null);c.hidden=false}
function faces(){dirty=true}
// ---------- панель сборки и падения
const say=(v,k)=>typeof v==='number'?[`${v} %`,'от предела',v]:[v==='цел'||v==='цела'?v[0].toUpperCase()+v.slice(1):'Цел, есть надрывы','',0];
function bar(){const b=$('bar');if(T.sz){b.hidden=false;b.dataset.m='sz';b.innerHTML='<table class="ct"><tr><th></th><th>Eclipse</th><th>iPhone</th><th>Разница</th></tr>'+[['Высота','177 мм','163,4 мм','+13,6 мм'],['Ширина','83,8 мм','78 мм','+5,8 мм'],['Толщина','21,7 мм','8,75 мм','+12,95 мм'],['Вес','≈ 450 г','231–233 г','≈ +218 г']].map(r=>`<tr>${r.map((x,i)=>`<td${i===1?' class="a"':''}>${x}</td>`).join('')}</tr>`).join('')+'</table>';return}if(T.an){b.hidden=false;b.dataset.m='an';b.innerHTML=`<div class="sg">${Object.keys(POSE).map(q=>`<button data-n="${q}" aria-pressed="${q===AN.p}">${q}</button>`).join('')}</div><p>${DATA.ant[AN.p]}</p>`;return}if(!T.as&&!T.dr){b.hidden=true;b.innerHTML='';b.dataset.m='';return}b.hidden=false;
 if(T.as){const [t,x]=DATA.steps[A.t],n=A.t+1;if(b.dataset.m!=='as'){b.dataset.m='as';b.innerHTML='<div class="sp"><i></i></div><div class="sh"><button data-a="-1" aria-label="Предыдущий шаг">‹</button><div aria-live="polite"><small></small><b></b></div><button data-a="1" aria-label="Следующий шаг">›</button></div><p></p>'}
  b.querySelector('.sp i').style.width=100*n/NS+'%';b.querySelector('small').textContent=`Шаг ${n} из ${NS}`;b.querySelector('.sh b').textContent=t;b.querySelector('p').textContent=x;b.querySelector('[data-a="-1"]').disabled=A.t===0;b.querySelector('[data-a="1"]').disabled=A.t===NS-1;return}
 const Z=DATA.drops,rows=Z[D.sc][1],r=rows.find(q=>q[0]===D.how),done=D.hit;b.dataset.m='dr';
 b.innerHTML=`<div class="sg">${Z.map((z,i)=>`<button data-s="${i}" aria-pressed="${i===D.sc}">${z[0]}</button>`).join('')}</div><div class="sg">${['Экраном','Спинкой','Углом','Ребром','Торцом'].map(q=>`<button data-h="${q}" aria-pressed="${q===D.how}"${rows.some(y=>y[0]===q)?'':' disabled'}>${q}</button>`).join('')}</div><div class="rs">${['Корпус','Стекло','Плата','Батарея'].map((n,i)=>{const [t,u,p]=say(r[i+1]);return `<div><small>${n}</small><b${t.length>8?' class="l"':''}>${done?t:'…'}</b>${p?`<u><i style="width:${done?p:0}%"></i></u>`:''}</div>`}).join('')}</div><div class="sb"><p>100 % — ломается. Это расчёт, вживую не роняли.</p><button data-r="1">Ещё раз</button></div>`}
$('bar').onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const q=b.dataset;
 if(q.a){A.t=cl(A.t+ +q.a,0,NS-1);bar();dirty=true;return}
 if(q.n){AN.p=q.n;bar();dirty=true;return}
 const sl=[...document.querySelectorAll('#bar .sg')].map(x=>x.scrollLeft);
 if(q.s){D.sc=+q.s;if(!DATA.drops[D.sc][1].some(r=>r[0]===D.how))D.how='Экраном';ground.paint(D.sc===3)}if(q.h)D.how=q.h;D.cased=D.sc===4;drop();document.querySelectorAll('#bar .sg').forEach((x,i)=>x.scrollLeft=sl[i])};
// ---------- кнопки
const CH=[['flip','Спинка'],['an','Антенна'],['gm','Игровой режим'],['kb','Клавиатура'],['pk','Тачпады'],['st','Опора'],['ex','Что внутри'],['xr','Рентген'],['as','Сборка'],['dr','Уронить'],['cs','Чехол и стекло'],['sz','Рядом с iPhone']];
$('chips').innerHTML=CH.map(([k,t])=>`<button data-k="${k}" aria-pressed="false">${t}</button>`).join('');
let back=false;
function sync(){for(const b of $('chips').children){const k=b.dataset.k,on=k==='flip'?back:!!T[k];b.setAttribute('aria-pressed',on);if(k==='flip')b.textContent=back?'Экран':'Спинка'}faces()}
function go(k){choose(null);
 if(k==='flip'){T.gm=0;w.yaw+=Math.cos(w.yaw)<0?-Math.PI:Math.PI}
 else{const on=!T[k],WITH=/^(cs|an|kb|pk|st|gm)$/;for(const q in T)if(q!==k&&!(WITH.test(k)&&WITH.test(q)&&(k==='cs'||q==='cs')))T[q]=0;T[k]=on?1:0; // чехол остаётся надетым, пока вынимаешь клавиатуру или крутишь антенну
  if(k==='an')AN.p='Прямо';
  if(on&&k==='as'){A.n=A.t=0}
  if(k==='xr')night();
  if(on&&k==='sz')ground.paint(false);
  if(on&&k==='dr'){D.p.set(0,0,0);D.q.set(0,0,0,1);D.ph='off';ground.paint(D.sc===3);drop()}}
 bar();frame();back=Math.cos(w.yaw)<0;sync()}
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){go(b.dataset.k);b.scrollIntoView({inline:'center',block:'nearest',behavior:calm?'auto':'smooth'})}};
// ---------- загрузка: файлы по байтам с честным процентом
async function get(u,on){const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);if(!(r.body&&r.body.getReader)){const b=await r.arrayBuffer();on(b.byteLength);return new Uint8Array(b)}const rd=r.body.getReader(),ch=[];let n=0;for(;;){const {done,value}=await rd.read();if(done)break;ch.push(value);n+=value.length;on(value.length)}const o=new Uint8Array(n);n=0;for(const c of ch){o.set(c,n);n+=c.length}return o}
// тройки из четырёх знаков, кавычки по краям
function b64(s){const T=new Uint8Array(128);'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'.split('').forEach((c,i)=>T[c.charCodeAt()]=i);const n=s.length-2,o=new Uint8Array(n/4*3-(s[n]===61)-(s[n-1]===61));for(let i=1,j=0;i<=n;i+=4,j+=3){const v=T[s[i]]<<18|T[s[i+1]]<<12|T[s[i+2]]<<6|T[s[i+3]];o[j]=v>>16;o[j+1]=v>>8;o[j+2]=v}return o}
async function inflate(z){const s=new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'));return new Uint8Array(await new Response(s).arrayBuffer())}
// в файле лежат разности координат, разложенные по байтам: так он вдвое легче
function unpack(J,raw){let o=0;const i16=(n,k,st)=>{const a=new Int16Array(n*st);for(let c=0;c<k;c++){let v=0;const l=o,h=o+n;for(let i=0;i<n;i++){v=(v+(raw[l+i]|raw[h+i]<<8))<<16>>16;a[i*st+c]=v}o+=2*n}return a},i8=(n,k,A,st)=>{const a=new A(n*st);for(let c=0;c<k;c++){let v=0;for(let i=0;i<n;i++){v=v+raw[o+i]&255;a[i*st+c]=A===Int8Array?v<<24>>24:v}o+=n}return a};
 for(const b of J.parts){const n=b.v,q=i16(n,3,3),p=new Float32Array(n*3);for(let i=0;i<p.length;i++)p[i]=q[i]*.004;b.p=p;b.n=i8(n,3,Int8Array,4);const u=i16(n,2,2),f=new Float32Array(n*2);for(let i=0;i<f.length;i++)f[i]=u[i]/128;b.uv=f;b.ao=i8(n,3,Uint8Array,4);
  const m=b.t*3,ix=n>65535?new Uint32Array(m):new Uint16Array(m);let v=0;for(let i=0;i<m;i++){const z=raw[o+i]|raw[o+m+i]<<8|raw[o+2*m+i]<<16;v+=z>>>1^-(z&1);ix[i]=v}o+=3*m;b.ix=ix}}
const paint=()=>new Promise(r=>setTimeout(r,0));
(async()=>{try{const J=await(await fetch('model.json?v=20261230235918')).json();let n=0;const all=J.size+J.pics;const on=k=>{n+=k;$('pct').textContent=Math.min(99,Math.round(100*n/all))+' %'};
 const pic=async u=>{const b=new Blob([await get(u,on)],{type:'image/webp'}),lim=ST.R.capabilities.maxTextureSize<4096||(navigator.deviceMemory||8)<4;const o={premultiplyAlpha:'none',colorSpaceConversion:'none'};if(lim&&/atlas/.test(u))Object.assign(o,{resizeWidth:2048,resizeHeight:2048,resizeQuality:'high'});return createImageBitmap(b,o)};
 const [z,i1,i2,i3,w1,w2,w3]=await Promise.all([get('mesh.json?v=20261230235918',on),pic('atlas.webp?v=20261230235918'),pic('relief.webp?v=20261230235918'),pic('back.webp?v=20261230235918'),pic('wall.webp?v=20261230235918'),pic('hero.webp?v=20261230235918'),pic('covers.webp?v=20261230235918'),Promise.race([fonts,new Promise(r=>setTimeout(r,3000))])]);Object.assign(Screens.img,{wall:w1,hero:w2,covers:w3});for(const k in scr)scr[k].dispose(),delete scr[k];screens();fonts.then(screens);ST.atlas(i1,i2,i3);const raw=await inflate(b64(z));unpack(J,raw);PALN=J.pal.map(p=>p[0]);ST.palette(J.pal);for(const k in J.hid)hid[k]=new Set(J.hid[k]);
 ground=mkGround();build(J.parts);night();matchMedia('(prefers-color-scheme:dark)').addEventListener?.('change',()=>{setTimeout(()=>{night();dirty=true},60)});{const w=new THREE.Group();w.visible=false;for(const m of new Set(skin.map(q=>q.b)))w.add(new THREE.Mesh(new THREE.BufferGeometry(),m));scene.add(w)}slab();rulers();
 await paint();size();pose();scene.updateMatrixWorld(true);span();if(ST.R.compileAsync)await ST.R.compileAsync(scene,cam);
 $('load').hidden=true;$('load').style.display='none';if(!calm){Object.assign(v,{yaw:2.4,pit:.1,d:900*fit()})}HOME();Object.assign(v,w);aim();ST.bench();if(!calm)Object.assign(v,{yaw:2.4,pit:.1,d:900*fit()});sync();requestAnimationFrame(tick);window.O01={tags,A,D,AN,ST,snap,THREE,bar,drop,go,pose,step,phone,stand,WAY,ARC,seg,choose,S,T,v,w,view,P,face:f=>{face=f;dirty=true}}}
 catch(e){$('load').textContent='Модель не загрузилась. Обнови страницу.';console.error(e)}})();
