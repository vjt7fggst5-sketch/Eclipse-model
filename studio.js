/* Eclipse O01: фотостудия. Свет, материалы и два режима картинки:
   один и тот же свет в движении и в покое; в покое только дочищаются края. */
import * as THREE from 'three';
const V3 = THREE.Vector3;

// ---------- софтбоксы: центр, ось X, ось Y (единичные), полуразмеры, яркость, цвет. Метры здесь — миллиметры.
export const BOXES = [];
function box(c, up, hu, hv, k, col = [1, 1, 1]) {
  const C = new V3(...c), W = C.clone().normalize().negate(), U = new V3(...up).cross(W).normalize(), Vv = W.clone().cross(U).normalize();
  BOXES.push({ C, U, V: Vv, W, hu, hv, k, col });
}
box([-560, 640, 700], [0, 1, 0], 300, 300, 8.5, [1, .975, .94]);      // главный, сверху слева
box([760, 90, 520], [0, 1, 0], 60, 640, 7.5, [.95, .975, 1]);          // узкая полоса справа
box([-960, 40, -60], [0, 1, 0], 90, 640, 6.5, [1, .985, .96]);         // узкая полоса слева
box([420, 620, -760], [0, 1, 0], 330, 260, 8.0, [1, .985, .96]);       // главный сзади
box([-560, 60, -820], [0, 1, 0], 60, 560, 5.5, [.96, .98, 1]);         // полоса сзади
box([960, -120, -200], [0, 1, 0], 70, 420, 3.5, [1, 1, 1]);            // полоса справа сзади
const NB = BOXES.length, KEYS = [0, 3]; // два главных: спереди и сзади, у каждого своя тень
const AMB = { top: .55, mid: .22, low: .12 };

const erf = z => z / Math.sqrt(1 + z * z);
function ambient(d) { const y = d.y; return y > 0 ? AMB.mid + (AMB.top - AMB.mid) * y : AMB.mid + (AMB.low - AMB.mid) * -y; }

// ---------- общий кусок шейдера: отражение студии в точке P по направлению R с размытием a
const ENV = `
uniform vec3 uBC[${NB}],uBU[${NB}],uBV[${NB}],uBL[${NB}];uniform vec2 uBH[${NB}];uniform float uRoom;
float ef(float z){return z/sqrt(1.+z*z);}
vec3 room(vec3 d,float a){float y=d.y/(1.+a*.9);float m=y>0.?mix(${AMB.mid.toFixed(3)},${AMB.top.toFixed(3)},y):mix(${AMB.mid.toFixed(3)},${AMB.low.toFixed(3)},-y);return vec3(m)*uRoom;}
vec3 studio(vec3 P,vec3 R,float a){
  vec3 L=room(R,a);
  for(int i=0;i<${NB};i++){
    vec3 W=cross(uBU[i],uBV[i]);float dn=-dot(R,W);
    vec3 D=uBC[i]-P;float h=-dot(D,W);
    float t=h/max(dn,.02);vec3 q=R*t-D;
    float s=t*(a*1.35+.0045);
    vec2 p=vec2(dot(q,uBU[i]),dot(q,uBV[i])),H=uBH[i];
    vec2 c=.5*(vec2(ef((p.x+H.x)/s),ef((p.y+H.y)/s))-vec2(ef((p.x-H.x)/s),ef((p.y-H.y)/s)));
    vec2 g=p/H;float f=1.-.28*clamp(dot(g,g)*.5,0.,1.);
    L+=uBL[i]*(c.x*c.y*f*smoothstep(-.15,.2,dn+a*.35));
  }
  return L;}
`;

// ---------- детальные тайлы: рисует видеокарта, один раз при загрузке
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p,vec2 n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h1(mod(i,n)),h1(mod(i+vec2(1,0),n)),f.x),mix(h1(mod(i+vec2(0,1),n)),h1(mod(i+1.,n)),f.x),f.y);}
float vn1(vec2 u,float n,float s){return vn(u*n+s,vec2(n));}
vec2 wo(vec2 p,float n){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=h2(mod(i+g,n)+7.);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return vec2(a,b);}
float fb(vec2 u,float n){float s=0.,k=.5;for(int i=0;i<5;i++){s+=k*vn1(u,n,float(i)*17.);n*=2.;k*=.5;}return s;}
`;
const TILE = `precision highp float;precision highp int;in vec2 uv0;out vec4 o;uniform int uK;uniform float uT;${NOISE}
// высота (мм), множитель шероховатости, множитель цвета или прозрачность
vec3 H(vec2 u){
 if(uK==1){vec2 w=wo(u*96.,96.),w2=wo(u*61.+3.,61.);float g=(1.-smoothstep(0.,.8,w.x))*.017+(1.-smoothstep(0.,.85,w2.x))*.011+fb(u,46.)*.012;float ly=.002*sin(u.y*6.2832*62.+4.*vn1(u,9.,0.));
   return vec3(g+ly,.44+.14*vn1(u,96.,3.),.88+.2*vn1(u,118.,9.)*(.6+.4*vn1(u,14.,2.)));}
 if(uK==2){float g=.008*vn1(u,84.,1.)+.004*vn1(u,47.,5.);return vec3(g,.45+.1*vn1(u,40.,2.),.95+.08*vn1(u,60.,4.));}
 if(uK==3){float a=vn(vec2(u.x*4.,u.y*230.),vec2(4.,230.)),b=vn(vec2(u.x*7.+.37,u.y*331.),vec2(7.,331.)),c=vn(vec2(u.x*11.+.71,u.y*467.),vec2(11.,467.)),e=vn(vec2(u.x*2.,u.y*149.),vec2(2.,149.));float g=.006*a+.005*b+.004*c;return vec3(g,.47+.035*a+.03*b+.03*c,.97+.022*a+.022*b+.02*c+.02*e);}
 if(uK==4){float g=.016*vn1(u,44.,1.)+.010*vn1(u,88.,6.);return vec3(g,.46+.09*vn1(u,30.,2.),.95+.08*vn1(u,36.,4.));}
 if(uK==5){vec2 a=wo(u*26.,26.),b=wo(u*49.+5.,49.);float e=smoothstep(.02,.34,a.y-a.x),f=smoothstep(.02,.3,b.y-b.x);return vec3(-.16*e-.05*f,.5,1.15-.8*e*(.6+.4*f));}
 if(uK==6){vec2 q=u*16.;vec2 c=floor(q),f=fract(q)-.5;float s=mod(c.x+c.y,2.)*2.-1.;float wx=.30,ax=abs(f.y),ay=abs(f.x);
   float hx=ax<wx?sqrt(wx*wx-ax*ax)+.16*s*cos(3.1416*f.x):-1.,hy=ay<wx?sqrt(wx*wx-ay*ay)-.16*s*cos(3.1416*f.y):-1.;float m=max(hx,hy);return vec3(m>-1.?m*uT/16.:0.,.5,m>-1.?1.:0.);}
 if(uK==7){float r=u.y*26.+.6*sin(6.2832*u.x)+.2*vn1(u,5.,0.);float s=abs(fract(r)-.5)*2.;float g=.010*(1.-s*s)+.004*vn(vec2(u.x*220.,u.y*12.),vec2(220.,12.));return vec3(g,.40+.2*vn1(u,18.,2.),.93+.12*vn(vec2(u.x*3.,u.y*26.),vec2(3.,26.)));}
 if(uK==8){vec2 q=u*15.*6.2832;float g=.0035*(sin(q.x)*sin(q.y*.5)+sin(q.y)*sin(q.x*.5))+.010*vn1(u,38.,1.)+.004*vn1(u,90.,4.);return vec3(g,.45+.12*vn1(u,22.,3.),.96+.06*vn1(u,30.,5.));}
 if(uK==9){float a=fb(u,3.),b=fb(u+.37,4.);float g=.9*a+.35*abs(b-.5);return vec3(g,.42+.2*b,.94+.12*a);}
 if(uK==10){float g=.55*fb(u,3.)+.008*vn1(u,130.,1.)+.004*sin(u.x*6.2832*90.)*sin(u.y*6.2832*90.);return vec3(g,.42+.18*vn1(u,12.,2.),.95+.08*vn1(u,40.,3.));}
 if(uK==11){float g=.018*vn1(u,60.,1.)+.012*vn1(u,120.,3.);return vec3(g,.5,.92+.12*vn1(u,50.,2.));}
 return vec3(.0,.47+.06*fb(u,4.),1.);}
void main(){vec2 u=uv0;float e=1./512.;vec3 a=H(u),b=H(fract(u+vec2(e,0))),c=H(fract(u+vec2(0,e)));float d=uT*e;vec2 g=vec2(b.x-a.x,c.x-a.x)/d;
 if(uK==6)g=clamp(g,-3.,3.);g=clamp(g*.5,-1.,1.);o=vec4(g*.5+.5,a.y,a.z);}`;

const VS = `
uniform sampler2D uPal;
in vec4 aN;in vec2 aUv;in vec3 aO;
out vec3 vP,vW,vN;out vec2 vUv,vAo;flat out vec4 m0,m1,m2;flat out vec3 vZ,vX;
void main(){int k=int(aO.z*255.+.5);m0=texelFetch(uPal,ivec2(0,k),0);m1=texelFetch(uPal,ivec2(1,k),0);m2=texelFetch(uPal,ivec2(2,k),0);
 vP=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*aN.xyz;vUv=aUv;vAo=aO.xy;vZ=mat3(modelMatrix)[2];vX=mat3(modelMatrix)[0];gl_Position=projectionMatrix*viewMatrix*w;}`;

// ---------- материалы: одна программа на весь телефон
const COMMON = `
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform sampler2DArray uDet;uniform sampler2DShadow uSh0,uSh1;uniform mat4 uSM0,uSM1;uniform vec3 uKD[2],uKC[2],uSH[9],uHiC;uniform vec2 uSR;
uniform float uHi,uSolo,uExp;
${ENV}
vec3 irr(vec3 n){return max(vec3(0.),uSH[0]+uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x+uSH[4]*(n.x*n.y)+uSH[5]*(n.y*n.z)+uSH[6]*(3.*n.z*n.z-1.)+uSH[7]*(n.x*n.z)+uSH[8]*(n.x*n.x-n.y*n.y));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// тень: колокол 8 × 8 точек карты за 16 запросов, без шума, поэтому при повороте ничего не мигает
vec4 b4(vec4 t){t=abs(t);vec4 a=.6667-t*t+.5*t*t*t,b=max(2.-t,0.);b=b*b*b/6.;return mix(b,a,step(t,vec4(1.)));}
float shade(sampler2DShadow S,mat4 M,vec3 w,vec3 n){vec3 p=(M*vec4(w+n*uSR.y,1.)).xyz;if(p.z>1.||any(lessThan(p.xy,vec2(0.)))||any(greaterThan(p.xy,vec2(1.))))return 1.;
 float N=uSR.x;vec2 u=p.xy*N-.5,b=floor(u),f=u-b;const vec4 K=vec4(-3.,-1.,1.,3.);
 vec4 xl=b4((K-f.x)*.5),xh=b4((K+1.-f.x)*.5),yl=b4((K-f.y)*.5),yh=b4((K+1.-f.y)*.5),X=xl+xh,Y=yl+yh,ox=(b.x+.5+K+xh/X)/N,oy=(b.y+.5+K+yh/Y)/N;
 float s=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++)s+=X[i]*Y[j]*texture(S,vec3(ox[i],oy[j],p.z));return s/(dot(X,vec4(1.))*dot(Y,vec4(1.)));}
vec2 brdf(float r,float nv){vec4 c=r*vec4(-1,-.0275,-.572,.022)+vec4(1,.0425,1.04,-.04);float a=min(c.x*c.x,exp2(-9.28*nv))*c.x+c.y;return vec2(-1.04,1.04)*a+c.zw;}
vec3 tone(vec3 c){c*=uExp;float m=max(c.r,max(c.g,c.b));const float a=.62;if(m>a){float d=1.-a;float n=1.-d*d/(m+d-a);c*=n/m;c=mix(c,vec3(n),.35*(1.-1./(.18*(m-n)+1.)));}return c;}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));}
`;
const FS = `${COMMON}
in vec3 vP,vW,vN;in vec2 vUv,vAo;flat in vec4 m0,m1,m2;flat in vec3 vZ;out vec4 o;
uniform sampler2D uAt,uAh,uBk;uniform vec3 uBs;uniform float uLs,uCs;
uniform float uXy;
float outline(vec2 p){vec2 q=abs(p-vec2(0.,.7))-vec2(31.9,78.5);return length(max(q,0.))+min(max(q.x,q.y),0.)-10.;}
#ifdef PANEL
uniform sampler2D uS0,uS1;uniform float uSX,uOn,uGap;uniform vec4 uAct;
vec3 emit(vec3 e){const float a=.62,d=.38;float m=max(e.r,max(e.g,e.b)),n=min(m,1.)*.955;float k=n>a?d*d/(1.-n)-d+a:n;return e*(k*max(m,1.)/max(m,1e-4));}
vec3 lcd(sampler2D S,vec2 u){ // точки AMOLED: зелёная в каждом пикселе, красная и синяя через один
 vec2 z=vec2(textureSize(S,0)),p=u*z;vec2 w=fwidth(p);float f=max(w.x,w.y);vec2 dx=dFdx(u),dy=dFdy(u);
 vec3 c=.25*(texture(S,u+.125*dx+.375*dy,-1.).rgb+texture(S,u-.125*dx-.375*dy,-1.).rgb+texture(S,u+.375*dx-.125*dy,-1.).rgb+texture(S,u-.375*dx+.125*dy,-1.).rgb); // четыре чтения со сдвигом: резче и без ряби
 if(f>.62)return c;
 vec2 i=floor(p),q=fract(p)-.5;vec3 e=texelFetch(S,ivec2(i),0).rgb;float odd=mod(i.x+i.y,2.),aa=max(f,.02)*1.1;
 float G=1.-smoothstep(.5-aa*2.,.5+aa*2.,length((q-vec2(-.25,0.))*vec2(2.32,1.83)));
 vec2 r=abs(q-vec2(.25,0.));float D=1.-smoothstep(.43-aa,.43+aa,r.x+r.y);
 vec3 s=e*.42+min(e*2.,vec3(1.))*vec3(D*(1.-odd),G,D*odd);return mix(c,min(s,vec3(1.)),smoothstep(.62,.22,f));}
#endif
void main(){
#ifdef XR
 if(vP.y<uXy)discard; // рентген: ниже линии сканера корпус уже прозрачный
#endif
 vec3 V=normalize(cameraPosition-vW),Ng=normalize(vN),N=Ng;
 vec3 base=m0.rgb;float metal=m0.a,rough=m1.x,cc=m2.x;
 bool at=m2.y>1.5&&m2.y<2.5;vec2 u=vUv*m1.z*(at?.64:1.);vec4 d=texture(uDet,vec3(u,m1.y));
float fz=1.;
#ifdef CUT
 float far=smoothstep(.09,.24,max(fwidth(u.x),fwidth(u.y))*16.),cov=mix(clamp((d.a-.5)/max(fwidth(d.a),.02)+.5,0.,1.),.62,far);fz=1.-far;d.a=1.; // сетка: вблизи проволока, издалека ровная полупрозрачная ткань
#endif
 vec2 g=(d.xy*2.-1.)*2.*m1.w*fz;vec3 bump=vec3(0.);
 if(at){vec2 q=vUv*(16./4096.);vec3 rl=texture(uAh,q).rgb;base=texture(uAt,q).rgb;rough=rl.g;metal=smoothstep(.35,.65,rl.b);g*=.7*(1.-metal);float hx=texture(uAh,q+dFdx(q)).r-rl.r,hy=texture(uAh,q+dFdy(q)).r-rl.r;bump=vec3(hx,hy,1.)*.16;}
 vec3 px=dFdx(vW),py=dFdy(vW);vec2 ux=dFdx(vUv),uy=dFdy(vUv);vec3 r1=cross(py,Ng),r2=cross(Ng,px);float det=dot(px,r1);
 if(abs(det)>1e-12){vec3 T=(r1*ux.x+r2*uy.x)/det,B=(r1*ux.y+r2*uy.y)/det;N=normalize(Ng-g.x*T-g.y*B);}
 if(at){vec3 b1=cross(py,Ng),b2=cross(Ng,px);float dt=dot(px,b1);N=normalize(abs(dt)*N-sign(dt)*(bump.x*b1+bump.y*b2)*.5);}
 rough=clamp(rough*(d.z*2.),.03,1.);
#ifdef CUT
 rough=mix(rough,.95,far);metal*=1.-.7*far;if(dot(N,V)<0.){N=-N;Ng=-Ng;}
#endif
base*=d.a;
 vec3 nx=dFdx(Ng),ny=dFdy(Ng);float ka=min(.18,.25*(dot(nx,nx)+dot(ny,ny)));
 float al=sqrt(min(1.,pow(rough,4.)+ka));rough=sqrt(al);
 float nv=clamp(dot(N,V),.02,1.);if(dot(N,V)<.02)N=normalize(N+V*(.02-dot(N,V)));
 // мягкая тень спинки: измерена по точкам, отдельно для закрытого телефона и для вынутых деталей
 vec2 bq=vec2((vP.x+43.)/344.,(91.-vP.y)/180.);float tt=mix(texture(uBk,bq).r,texture(uBk,bq+vec2(.75,0.)).r,uCs),to=texture(uBk,bq+vec2(.25,0.)).r,tc=texture(uBk,bq+vec2(.5,0.)).r,a0=vAo.x;
 if(vP.z<4.6&&uLs>-.5){float nb=-dot(Ng,vZ);
  float s=uLs>.5?0.:max(uBs.x*(1.-smoothstep(19.,23.,length(vec2(vP.x+20.2,abs(vP.y)-65.4)))),max(uBs.y*step(1.6,vP.x)*step(vP.y,60.8),uBs.z*step(vP.x,1.6)*step(abs(vP.y),38.4)));
  float dz=clamp(vP.z/2.9,0.,1.),wl=vP.z<0.?mix(.5,1.,smoothstep(0.,-1.6,vP.z)):mix(mix(.55,.22,dz),mix(.95,.5,dz),s);
  wl=mix(wl,vAo.x,smoothstep(-2.4,-1.,outline(vP.xy)));
  if(nb>-.3)a0=mix(wl,mix(tt,mix(tc,to,s),step(.45,vP.z)),smoothstep(.3,.75,nb));}
 float ao=clamp(mix(a0,vAo.y,uSolo),0.,1.);
 vec3 F0=mix(vec3(.04),base,metal),dif=base*(1.-metal);
 vec3 E=irr(N)*ao;float kk=mix(.25,1.,smoothstep(.0,.6,ao));
 {float a=dot(N,uKD[0]);if(a>0.&&dot(Ng,uKD[0])>-.02)E+=uKC[0]*a*kk*shade(uSh0,uSM0,vW,Ng);}
 {float a=dot(N,uKD[1]);if(a>0.&&dot(Ng,uKD[1])>-.02)E+=uKC[1]*a*kk*shade(uSh1,uSM1,vW,Ng);}
 vec2 ab=brdf(rough,nv);vec3 R=reflect(-V,N);float so=clamp(pow(nv+ao,exp2(-12.*al-1.))-1.+ao,0.,1.);so*=mix(1.,smoothstep(-.35,.25,dot(R,Ng)),.8)*smoothstep(-.05,.75,ao);
 vec3 en=studio(vW,normalize(mix(R,N,al*al*.6)),al)*so;
 vec3 sp=en*(F0*ab.x+ab.y);float e1=ab.x+ab.y;sp*=1.+F0*(1./e1-1.);
 vec3 c=dif*E*.31831*(1.-(F0*ab.x+ab.y))+sp;
 if(cc>0.){float nc=clamp(dot(Ng,V),.02,1.),f=.04+.96*pow(1.-nc,5.);f*=cc;c=c*(1.-f)+studio(vW,reflect(-V,Ng),.0016)*f*clamp(ao*1.6,0.,1.);}
#ifdef PANEL
 {vec2 q=(vP.xy-uAct.xy)/uAct.zw+.5;vec2 k=abs(vP.xy-uAct.xy)-uAct.zw*.5+4.;float s=length(max(k,0.))-4.;
  if(vP.z>uOn&&s<.0){float t=smoothstep(.0,-.06,s);vec3 e=mix(lcd(uS0,q),lcd(uS1,vec2(1.-q.y,q.x)),uSX);c=c*mix(1.,uGap,t)+emit(e)*t;}else if(vP.z>uOn)c*=uGap;}
#endif
 if(m2.y>2.5){ // объектив: четыре просветлённые линзы одна за другой, отражения то прямые, то перевёрнутые
  vec3 A=vP.z<5.?-vZ:vZ;float na=dot(Ng,A);vec3 q=(Ng-A*na)/max(na,.2);bool rear=vP.z<5.;
  float rr=length(q);vec3 I=vec3(0.);
  I+=studio(vW,reflect(-V,Ng),.003)*vec3(.0105,.0085,.0125);
  I+=studio(vW,reflect(-V,normalize(A-q*.55)),.012)*(rear?vec3(.0035,.0125,.0100):vec3(.004,.011,.0085));
  I+=studio(vW,reflect(-V,normalize(A+q*2.3)),.010)*(rear?vec3(.0125,.0055,.0190):vec3(.007,.009,.017));
  I+=studio(vW,reflect(-V,normalize(A-q*1.5)),.02)*vec3(.0060,.0045,.0022)*step(rr,.42);
  vec2 cp=vP.xy-(rear?vec2(31.4,64.6):vec2(-24.8,82.2));float R0=rear?2.2:1.45,pr=length(cp+dot(V-A*dot(V,A),vec3(1,0,0))*0.)/R0;
  float ir=smoothstep(.40,.46,pr)*(1.-smoothstep(.86,.98,pr));
  c=I*ao+vec3(.0016,.0014,.0024)+vec3(.0040,.0042,.0050)*ir*E;}
#ifdef XR
 c+=vec3(1.,.40,.10)*1.5*exp(-(vP.y-uXy)*.8);
#endif
 c+=uHiC*uHi*(.35+.65*pow(1.-nv,2.));
#ifdef CUT
 o=vec4(srgb(tone(c))*cov,cov);}
#else
 o=vec4(srgb(tone(c))+(ign(gl_FragCoord.xy)-.5)/255.,1.);}
#endif`;

// ---------- стекло: чёрная печать по краю, отражения сверху
const FG = `${COMMON}
in vec3 vP,vW,vN;in vec2 vUv,vAo;flat in vec4 m0,m1,m2;flat in vec3 vZ,vX;out vec4 o;uniform int uG;uniform float uFade,uCs,uXy;
float rr(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
void main(){
#ifdef XR
 if(vP.y<uXy)discard;
#endif
 vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;float nv=clamp(dot(N,V),.02,1.);
 float f=(uG==0?.018:.04)+.96*pow(1.-nv,5.);vec3 L=uG==1?studio(vW,reflect(-V,N),.0014):vec3(0.);vec3 c;float a;
 if(uG==0){ // лицевое стекло
  bool top=abs(dot(N,vZ))>.8;vec2 p=vP.xy;
  // чёрная печать лежит под стеклом, вплотную к экрану: смотрим сквозь толщу до неё
  vec2 q=p;if(top){vec3 zz=normalize(vZ),xx=normalize(vX);q-=vec2(dot(V,xx),dot(V,cross(zz,xx)))/max(dot(V,zz),.03)*max(vP.z-20.5,0.);}
  float w=fwidth(q.y)+fwidth(q.x);w=max(w*.5,.004);
  float m=smoothstep(-w,w,rr(q-vec2(0.,1.),vec2(34.86,77.36),4.1)); // активная зона прозрачна
  m*=smoothstep(-w,w,length(q-vec2(-24.8,82.2))-2.35);            // окно камеры
  float ir=1.-smoothstep(-w,w,rr(q-vec2(13.,83.2),vec2(2.6,1.15),1.15));
  if(top&&vP.z<20.9)discard;
  // экран не бликует: стекло с просветлением, свет ламп видно только на кромке
  // под защитным стеклом лицевое второй раз не отражает: между ними клей
  if(top)c=room(reflect(-V,N),.2)*(.004+.10*pow(1.-nv,4.))*(1.-uCs*(1.-smoothstep(-w,w,rr(p-vec2(0.,.7),vec2(40.2,86.8),8.3))));else c=studio(vW,reflect(-V,N),.05)*f*.45;vec3 pr=mix(vec3(.0035),vec3(.012,.004,.006),ir);a=mix(.0,1.,m);if(!top){a=max(a,.55*m+.25);}
  c+=pr*m*irr(N)*.3183;c*=mix(vec3(1.),vec3(.96,1.,1.03),.5);
 }else if(uG==1){ // стекло камеры: просветление даёт цвет
  float g=pow(1.-nv,1.5);vec3 t=mix(vec3(.62,.66,1.15),vec3(.45,1.05,.8),g);c=L*(.010*t+.96*pow(1.-nv,5.));vec2 z=vP.xy-vec2(31.4,64.6);float w=max(fwidth(z.x)+fwidth(z.y),.004)*.5,k=vP.y>71.65?1.:smoothstep(-w,w,length(z)-3.98);a=mix(.05,1.,k);c+=vec3(.0025)*k*irr(N)*.3183;
 }else if(uG==2){ // линза вспышки
  // матовая линза с кольцами Френеля, под ней два светодиода на белом
  bool top=abs(dot(N,vZ))>.8;vec2 z=vP.xy-vec2(18.4,71.65);float r=length(z);
  if(!top){c=vec3(.5,.49,.45)*irr(N)*.3183*.35;a=1.;}else{
   vec3 zz=normalize(vZ),xx=normalize(vX),yy=cross(zz,xx);float k=r/.19,w=fwidth(k),t=fract(k)-.5,s=1.-smoothstep(.35,.9,w);vec2 d=z/max(r,1e-3);
   vec3 n=normalize(N+(xx*d.x+yy*d.y)*t*.9*s*step(.25,r));
   vec2 q=abs(z)-vec2(.55,1.25);float g=length(max(q,0.))+min(max(q.x,q.y),0.),y=1.-smoothstep(-.35,1.25,g);
   vec3 b=mix(vec3(.80,.79,.75),vec3(.93,.78,.40),y*y*.9);b*=mix(1.,.16,smoothstep(2.62,2.78,r))*mix(1.,.8,smoothstep(1.7,2.6,r))*(1.-.16*smoothstep(.12,.5,abs(t))*s);
   c=b*irr(n)*.3183*.62+studio(vW,reflect(-V,n),.10)*(.03+.5*pow(1.-nv,5.))+studio(vW,reflect(-V,N),.02)*f*.35;a=1.;}
 }else{float e=1.-smoothstep(.8,.995,abs(dot(N,vZ)));c=mix(room(reflect(-V,N),.2)*(.004+.10*pow(1.-nv,4.)),studio(vW,reflect(-V,N),.12)*f*.2,e)*uFade;a=(.01+.10*e)*uFade;}
 c+=uHiC*uHi*.5;a=max(a,uHi*.25);
 o=vec4(srgb(tone(c)),a);}`;

// ---------- рентген: от корпуса остаётся прозрачная оболочка со светлым или тёмным краем
const FX = `${COMMON}
in vec3 vP,vW,vN;in vec2 vUv,vAo;flat in vec4 m0,m1,m2;flat in vec3 vZ,vX;out vec4 o;uniform float uXy,uXd;
void main(){if(vP.y>uXy)discard;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);if(!gl_FrontFacing)N=-N;float nv=clamp(abs(dot(N,V)),0.,1.),r=pow(1.-nv,1.7),f=.04+.96*pow(1.-nv,5.),k=clamp(length(fwidth(normalize(vN)))*1.1,0.,1.);r=max(r,k*.75);
 float a=mix(.04+.62*r,.02+.42*r,uXd);vec3 c=mix(vec3(.026,.031,.042),vec3(.42,.50,.60),uXd)*a+studio(vW,reflect(-V,N),.16)*mix(.003+.045*f,.003+.10*f,uXd);
 float g=exp(-(uXy-vP.y)*.35);c+=vec3(1.,.40,.10)*.9*g;a+=.35*g;o=vec4(srgb(tone(c)),clamp(a,0.,1.));}`;

// тень на полу: след телефона, снятый снизу и размытый (узко вблизи пола, широко вдали). Считается, только когда детали сдвинулись
const FF = `precision highp float;in vec3 vW;out vec4 o;uniform sampler2D uFl;uniform vec4 uFR;uniform float uK;
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){vec2 u=(vW.xz-uFR.xy)/uFR.z*.5+.5;vec2 t=texture(uFl,u).rg;float r=length(vW.xz)/uFR.w,k=uK*(1.-smoothstep(.55,1.,r));
 float a=1.-(1.-.62*t.r)*(1.-.52*smoothstep(0.,1.,t.g));a*=k;o=vec4(vec3(0.),clamp(a+(ign(gl_FragCoord.xy)-.5)/255.,0.,1.));}`;
const VD = `uniform float uFy;uniform vec2 uLean;out float h;void main(){vec4 w=modelMatrix*vec4(position,1.);h=max(0.,w.y-uFy);w.xz+=h*uLean;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FD = `precision highp float;in float h;out vec4 o;void main(){o=vec4(exp(-h/7.),exp(-h/85.),0.,1.);}`;
const FB = `precision highp float;uniform sampler2D a;uniform vec2 uD1,uD2;in vec2 u;out vec4 o;void main(){float s=0.,q=0.,w=0.;for(int i=-9;i<=9;i++){float x=float(i)/4.,g=exp(-x*x*.5);w+=g;s+=g*texture(a,u+uD1*x).r;q+=g*texture(a,u+uD2*x).g;}o=vec4(s/w,q/w,0.,1.);}`;
const VF = `out vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

export class Studio {
  constructor(canvas) {
    const R = this.R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, depth: false, stencil: false, powerPreference: 'high-performance' });
    R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.autoClear = false; R.info.autoReset = false;
    canvas.addEventListener('webglcontextrestored', () => location.reload());
    this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.noShadow = [];
    this.cam = new THREE.PerspectiveCamera(20, 1, 10, 6000);
    this.i = 0; this.N = 16; this.q = 0; this.top = 0;
    const half = R.extensions.has('EXT_color_buffer_float') || R.extensions.has('EXT_color_buffer_half_float'); this.hf = half ? THREE.HalfFloatType : THREE.UnsignedByteType;
    // карты теней: спереди и сзади
    const SZ = 512; this.sm = [0, 1].map(() => { const t = new THREE.WebGLRenderTarget(SZ, SZ, { depthBuffer: true }), d = t.depthTexture = new THREE.DepthTexture(SZ, SZ, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.magFilter = d.minFilter = THREE.LinearFilter; return t; });
    this.lc = new THREE.OrthographicCamera(-200, 200, 200, -200, 1, 1200);
    this.depth = new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 2 });
    const e3 = f => BOXES.map(f);
    this.U = {
      uBC: { value: e3(b => b.C) }, uBU: { value: e3(b => b.U) }, uBV: { value: e3(b => b.V) }, uBL: { value: e3(b => new V3(...b.col).multiplyScalar(b.k)) }, uBH: { value: e3(b => new THREE.Vector2(b.hu, b.hv)) }, uRoom: { value: 1 },
      uDet: { value: null }, uAt: { value: null }, uAh: { value: null }, uBk: { value: null }, uBs: { value: new V3() }, uLs: { value: 0 }, uCs: { value: 0 }, uXy: { value: -99 }, uXd: { value: 0 }, uPal: { value: null }, uSh0: { value: this.sm[0].depthTexture }, uSh1: { value: this.sm[1].depthTexture }, uSM0: { value: new THREE.Matrix4() }, uSM1: { value: new THREE.Matrix4() }, uKD: { value: [new V3(), new V3()] }, uKC: { value: [new V3(), new V3()] },
      uSH: { value: [...Array(9)].map(() => new V3()) }, uSR: { value: new THREE.Vector2(SZ, .3) }, uExp: { value: 1.12 }, uSolo: { value: 0 }, uHiC: { value: new V3(1.0, .34, .05) }
    };
    this.lights(); this.tiles(); this.post(); this.floorInit();
    this.jit = []; for (let i = 0; i < this.N; i++) this.jit.push([this.halton(i + 1, 2) - .5, this.halton(i + 1, 3) - .5]);
  }
  halton(i, b) { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }
  // рассеянный свет комнаты и софтбоксов (кроме двух главных) — сферические гармоники; главные — направленный свет с тенью
  lights() {
    const M = 4096, c = [...Array(9)].map(() => new V3()), Y = d => [.282095, .488603 * d.y, .488603 * d.z, .488603 * d.x, 1.092548 * d.x * d.y, 1.092548 * d.y * d.z, .315392 * (3 * d.z * d.z - 1), 1.092548 * d.x * d.z, .546274 * (d.x * d.x - d.y * d.y)];
    const add = (d, rgb, w) => { const y = Y(d); for (let k = 0; k < 9; k++) c[k].addScaledVector(rgb, y[k] * w); };
    for (let i = 0; i < M; i++) { const y = 1 - 2 * (i + .5) / M, a = i * 2.399963, q = Math.sqrt(1 - y * y), d = new V3(q * Math.cos(a), y, q * Math.sin(a)), v = ambient(d); add(d, new V3(v, v, v), 4 * Math.PI / M); }
    const cut = (b, nu, nv, f) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const x = (i + .5) / nu * 2 - 1, y = (j + .5) / nv * 2 - 1, p = b.C.clone().addScaledVector(b.U, x * b.hu).addScaledVector(b.V, y * b.hv), r2 = p.lengthSq(), d = p.clone().normalize(), g = 1 - .28 * Math.min(1, (x * x + y * y) * .5); f(d, new V3(...b.col).multiplyScalar(b.k * g), Math.abs(d.dot(b.W)) * 4 * b.hu * b.hv / (nu * nv) / r2); } };
    BOXES.forEach((b, i) => { if (!KEYS.includes(i)) cut(b, 8, 8, (d, l, w) => add(d, l, w)); });
    const A = [3.141593, 2.094395, 2.094395, 2.094395, .785398, .785398, .785398, .785398, .785398], kn = [.282095, .488603, .488603, .488603, 1.092548, 1.092548, .315392, 1.092548, .546274];
    c.forEach((v, i) => this.U.uSH.value[i].copy(v).multiplyScalar(A[i] * kn[i]));
    KEYS.forEach((k, n) => { const d = this.U.uKD.value[n].set(0, 0, 0), l = this.U.uKC.value[n].set(0, 0, 0); cut(BOXES[k], 8, 8, (q, e, w) => { d.addScaledVector(q, w * e.y); l.addScaledVector(e, w); }); d.normalize(); });
  }
  tiles() {
    const n = 512, K = 12, rt = new THREE.WebGLArrayRenderTarget(n, n, K, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
    rt.texture.anisotropy = 8; const m = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'in vec3 position;out vec2 uv0;void main(){uv0=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: TILE, uniforms: { uK: { value: 0 }, uT: { value: 8 } }, depthTest: false });
    this.quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)), m); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.Camera();
    const mm = [8, 10, 6, 14, 7, 5, 3.2, 9, 7, 34, 20, 7]; for (let k = 0; k < K; k++) { m.uniforms.uK.value = k; m.uniforms.uT.value = mm[k]; this.R.setRenderTarget(rt, k); this.R.render(this.qs, this.qc); } this.R.setRenderTarget(null); this.U.uDet.value = rt.texture;
  }
  floorInit() {
    const o = { type: this.hf, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.fA = new THREE.WebGLRenderTarget(256, 256, { ...o, depthBuffer: true }); this.fB = new THREE.WebGLRenderTarget(256, 256, { ...o, depthBuffer: false });
    this.FY = -95; this.fU = { uFl: { value: this.fA.texture }, uFR: { value: new THREE.Vector4(0, 0, 340, 330) }, uK: { value: 1 } };
    const H = 340, Z = 700, C = this.fc = new THREE.OrthographicCamera(); C.projectionMatrix.set(1 / H, 0, 0, 0, 0, 0, 1 / H, 0, 0, 2 / Z, 0, -1 - 2 * this.FY / Z, 0, 0, 0, 1); C.projectionMatrixInverse.copy(C.projectionMatrix).invert();
    this.fD = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VD, fragmentShader: FD, uniforms: { uFy: { value: this.FY }, uLean: { value: new THREE.Vector2(.16, -.10) } }, side: THREE.DoubleSide, blending: THREE.NoBlending });
    this.fBl = this.mk(FB, { a: { value: null }, uD1: { value: new THREE.Vector2() }, uD2: { value: new THREE.Vector2() } });
  }
  mk(fs, un) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'out vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fs, uniforms: un, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); }
  post() {
    this.mix = this.mk('precision highp float;uniform sampler2D a,b;uniform float k;in vec2 u;out vec4 o;void main(){o=mix(texture(a,u),texture(b,u),k);}', { a: { value: null }, b: { value: null }, k: { value: 1 } });
    this.copy = this.mk('precision highp float;uniform sampler2D a;in vec2 u;out vec4 o;void main(){o=texture(a,u);}', { a: { value: null } });
  }
  palette(p) { const n = p.length, a = new Float32Array(4 * 4 * 256), c = new THREE.Color(); p.forEach(([k, hex, metal, rough, layer, mm, ns, cc, fl], i) => { c.set(hex); a.set([c.r, c.g, c.b, metal, rough, layer, 1 / mm, ns, cc, fl, 0, 0, 0, 0, 0, 0], i * 16); }); const t = new THREE.DataTexture(a, 4, 256, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; this.U.uPal.value = t; }
  atlas(c, m, k) { const t = (i, s) => { const x = new THREE.Texture(i); x.flipY = false; x.colorSpace = s ? THREE.SRGBColorSpace : THREE.NoColorSpace; x.generateMipmaps = true; x.minFilter = THREE.LinearMipmapLinearFilter; x.anisotropy = Math.min(8, this.R.capabilities.getMaxAnisotropy()); x.needsUpdate = true; return x; }; this.U.uAt.value = t(c, 1); this.U.uAh.value = t(m, 0); this.U.uBk.value = t(k, 0); }
  mat(kind, extra = {}, def = {}) {
    const g = kind === 'glass', m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: g ? FG : FS, defines: def, uniforms: { ...this.U, uHi: { value: 0 }, ...extra }, transparent: g, depthWrite: !g, side: g ? THREE.DoubleSide : THREE.FrontSide });
    if (g) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; } return m;
  }
  // оболочка в два прохода: сначала только глубина, потом цвет, чтобы слои не складывались в муть
  ghost(first) {
    const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FX, uniforms: this.U, transparent: true, depthWrite: first, colorWrite: !first, side: THREE.DoubleSide });
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; if (!first) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } return m;
  }
  floorMat() { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VF, fragmentShader: FF, uniforms: this.fU, transparent: true, depthWrite: false }); m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor; return m; }
  // холст всегда в родном разрешении экрана; на обычном мониторе рисуем вдвое крупнее и сжимаем
  size(w, h) {
    const px = w * h, D = devicePixelRatio || 1, R = this.R; this.w = w; this.h = h; this.dpr = Math.min(D, 3, Math.sqrt(9e6 / px));
    const top = Math.max(this.dpr >= 2 ? this.dpr : 1, Math.min(this.dpr >= 2 ? this.dpr : 2, Math.sqrt(9e6 / px))), k = this.top ? this.q / this.top : 1; this.top = Math.max(this.dpr, top); this.q = this.top * k; this.low = Math.min(this.top, this.dpr >= 2 ? this.dpr * .6 : 1);
    R.setPixelRatio(1); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr); if (this.W === W && this.H === H) return; this.W = W; this.H = H; R.setSize(W, H, false);
    for (const k of ['A', 'B', 'C', 'fast']) { this[k]?.dispose(); this[k] = null; } this.i = 0;
  }
  bounds(c, r) { this.bc = c; this.br = r; }
  // тени считаются заново, только когда сдвинулись детали; при повороте камеры они те же самые
  shadows() {
    const L = this.lc, r = this.br, R = this.R, U = this.U, S = this.scene, hid = []; for (const m of [...this.noShadow, ...(this.xs || [])]) if (m.visible) { m.visible = false; hid.push(m); }
    U.uSR.value.y = Math.max(.12, 2 * r / 512 * .7); S.overrideMaterial = this.depth;
    for (let k = 0; k < 2; k++) { const d = U.uKD.value[k]; L.position.copy(this.bc).addScaledVector(d, 700); L.up.set(0, 1, 0); L.lookAt(this.bc); L.left = L.bottom = -r; L.right = L.top = r; L.near = 700 - r * 1.6; L.far = 700 + r * 1.6; L.updateProjectionMatrix(); L.updateMatrixWorld(true);
      U['uSM' + k].value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(L.projectionMatrix).multiply(L.matrixWorldInverse); R.setRenderTarget(this.sm[k]); R.clear(); R.render(S, L); }
    S.overrideMaterial = this.fD; R.setRenderTarget(this.fA); R.setClearColor(0, 0); R.clear(); R.render(S, this.fc); S.overrideMaterial = null; for (const m of hid) m.visible = true;
    const b = this.fBl.uniforms, s1 = 4.2 / 680, s2 = 19 / 680; for (let i = 0; i < 2; i++) { b.uD1.value.set(s1, 0); b.uD2.value.set(s2, 0); this.blit(this.fBl, { a: this.fA.texture }, this.fB); b.uD1.value.set(0, s1); b.uD2.value.set(0, s2); this.blit(this.fBl, { a: this.fB.texture }, this.fA); }
    R.setRenderTarget(null); this.lit = true;
  }
  draw(to) { this.R.setRenderTarget(to); this.R.clear(); this.R.render(this.scene, this.cam); }
  live(moved) {
    if (moved || !this.lit) this.shadows(); this.i = 0;
    const W = Math.round(this.w * this.q), H = Math.round(this.h * this.q); if (!this.fast || this.fast.width !== W || this.fast.height !== H) { this.fast?.dispose(); this.fast = new THREE.WebGLRenderTarget(W, H, { samples: 4, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
    this.draw(this.fast); this.blit(this.copy, { a: this.fast.texture }, null);
  }
  blit(m, u, to) { for (const k in u) m.uniforms[k].value = u[k]; this.quad.material = m; this.R.setRenderTarget(to); this.R.render(this.qs, this.qc); }
  // покой: та же картинка, сдвинутая на доли пикселя 16 раз и усреднённая, — только края чище
  still(quiet) {
    if (this.i >= this.N) return false; const R = this.R, W = this.W, H = this.H;
    if (!this.C) { const o = { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.C = new THREE.WebGLRenderTarget(W, H, { samples: 4, depthBuffer: true, ...{ minFilter: o.minFilter, magFilter: o.magFilter } }); this.A = new THREE.WebGLRenderTarget(W, H, { ...o, type: this.hf }); this.B = new THREE.WebGLRenderTarget(W, H, { ...o, type: this.hf }); }
    const [x, y] = this.jit[this.i]; this.cam.setViewOffset(W, H, x, y, W, H); this.draw(this.C); this.cam.clearViewOffset(); this.i++;
    this.blit(this.mix, { a: this.A.texture, b: this.C.texture, k: 1 / this.i }, this.B);[this.A, this.B] = [this.B, this.A];
    if (this.i >= this.N / 2 && !quiet || this.i === this.N) this.blit(this.copy, { a: this.A.texture }, null); return true;
  }
  // проверка видеокарты при загрузке: сколько миллисекунд стоит кадр. Частота кадров врёт (приложение её придерживает), поэтому меряем сам кадр
  bench() {
    const g = this.R.getContext(), px = new Uint8Array(4), one = () => { const t = performance.now(); this.live(false); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return performance.now() - t; }, med = n => { const a = []; for (let i = 0; i < n; i++) { a.push(one()); if (a[a.length - 1] > 140 && i) break; } return a.sort((x, y) => x - y)[a.length >> 1]; };
    this.q = this.top; if (one() > 700) { this.q = this.low; return; } med(4); const a = med(5); this.ms = a; if (a < 13) return;
    this.q = this.top / 2; const b = med(4), k = Math.max(0, (a - b) / (this.top ** 2 * .75)), f = a - k * this.top ** 2; this.q = Math.max(this.low, Math.min(this.top, Math.sqrt(Math.max(.01, 12 - f) / Math.max(k, 1e-6))));
  }
  // запас на случай, если устройство нагрелось: мельче рисуем, только если от этого правда быстрее
  pace(ms) {
    if (this.lock) return; this.av = this.av ? this.av * .9 + ms * .1 : ms; this.n = (this.n || 0) + 1; if (this.n < 30) return; this.n = 0;
    if (this.try) { if (this.av > this.try[1] * .86) { this.q = this.try[0]; this.lock = true; } this.try = null; return; }
    if (this.av > 27 && this.q > this.low + .01) { this.try = [this.q, this.av]; this.q = Math.max(this.low, this.q * .8); }
  }
}
