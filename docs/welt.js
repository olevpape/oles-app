// 3D-Sonnensystem: zehn Planeten um eine Sonne. Wer hier etwas ändert: Aussehen je Planet steht in BAU.
import * as T from './three.module.min.js';
const TAU=Math.PI*2,zufall=s=>()=>(s=(s*16807)%2147483647)/2147483647;
function flaeche(fn,w=512,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t}
// Streifen wie auf einem Gasriesen, mit Wellen, die am Rand nahtlos zusammenlaufen
const streifen=(farben,welle,seed)=>flaeche((g,w,h)=>{const r=zufall(seed);let y=-20;while(y<h+20){const d=8+r()*26;g.fillStyle=farben[r()*farben.length|0];const p=r()*6,k=1+(r()*3|0);g.beginPath();g.moveTo(0,h+30);for(let x=0;x<=w;x+=8)g.lineTo(x,y+Math.sin(x/w*TAU*k+p)*welle);g.lineTo(w,h+30);g.fill();y+=d}});
const flecken=(grund,farben,n,gr,seed)=>flaeche((g,w,h)=>{const r=zufall(seed);g.fillStyle=grund;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=farben[r()*farben.length|0];const x=r()*w,y=r()*h,s=gr*(.3+r());for(const o of[-w,0,w]){g.beginPath();g.ellipse(x+o,y,s*1.5,s,0,0,TAU);g.fill()}}});
const mat=(o)=>new T.MeshStandardMaterial({roughness:.75,...o});
const kugel=(r,m,s=48)=>new T.Mesh(new T.SphereGeometry(r,s,s/2),m);
const ring=(a,b,farben)=>{const g=new T.RingGeometry(a,b,96,1),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(Math.hypot(p.getX(i),p.getY(i))-a)/(b-a),.5);
  const t=flaeche((c,w)=>{const r=zufall(77);for(let x=0;x<w;x+=5){c.globalAlpha=.25+r()*.75;c.fillStyle=farben[r()*farben.length|0];c.fillRect(x,0,5,4)}},256,4);
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,depthWrite:false}));m.rotation.x=-1.25;return m};
const auf=(g,m,r,b,l)=>{const v=new T.Vector3().setFromSphericalCoords(r,b,l);m.position.copy(v);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());g.add(m)};
const mond=(g,r,bahn,tempo,m,neig=0,start=0)=>{const a=new T.Group();a.rotation.z=neig;const k=typeof r==='number'?kugel(r,m,20):r;k.position.x=bahn;const d=new T.Group();d.rotation.y=start;d.add(k);a.add(d);g.add(a);return z=>{d.rotation.y=start+z*tempo}};

const BAU={
 p1(g,k){k.material=mat({map:streifen(['#e30613','#ff4b2b','#8b0009','#ff8a5c','#c2000f'],7,11)});const r=ring(1.35,2.25,['#ffd9a8','#ff6a3d','#ffffff','#b3121d']);g.add(r);return z=>{r.rotation.z=z*.12}},
 p2(g,k){k.material=mat({map:streifen(['#ff9d1e','#ffb84d','#ffd98a','#f47b00'],3,5)});for(let i=0;i<12;i++){const s=new T.Mesh(new T.BoxGeometry(i%3?.07:.13,.3,i%3?.07:.13),mat({color:'#fff',emissive:'#fff',emissiveIntensity:.5}));auf(k,s,1.08,Math.PI/2,i/12*TAU)}return mond(g,.2,1.75,.9,mat({color:'#fff3d6'}),.35)},
 p3(g,k){k.material=mat({map:streifen(['#1fb6ff','#0b7fd6','#8ee3ff','#eafaff'],14,23)});const f=()=>{const s=new T.Shape([[0,.34],[.24,-.24],[0,-.1],[-.24,-.24]].map(p=>new T.Vector2(...p))),m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:'#fff',side:T.DoubleSide}));m.rotation.set(-1.2,0,0);const h=new T.Group();h.add(m);h.rotation.y=Math.PI;return h};const a=[0,1,2,3].map(i=>mond(g,f(),1.5+i%2*.28,.8,0,[.5,-.4,.15,-.7][i],i*1.7));return z=>a.forEach(x=>x(z))},
 p4(g,k){k.material=mat({map:flecken('#1673c9',['#35b34a','#4fd15f','#2a9440'],26,30,31)});const r=zufall(9);for(let i=0;i<26;i++){const h=new T.Group(),b=new T.Mesh(new T.BoxGeometry(.17,.16,.2),mat({color:'#fff6e8'})),d=new T.Mesh(new T.ConeGeometry(.17,.14,4),mat({color:'#e30613'}));b.position.y=.06;d.position.y=.2;d.rotation.y=Math.PI/4;h.add(b,d);auf(k,h,.99,.5+r()*2.1,r()*TAU)}const w=[0,1,2].map(i=>{const c=new T.Group();for(let j=0;j<3;j++){const q=kugel(.13-.02*j,mat({color:'#fff'}),12);q.position.set(0,0,j*.14-.14);c.add(q)}return mond(g,c,1.38,.25,0,[.3,-.5,.8][i],i*2.1)});return z=>w.forEach(x=>x(z))},
 p5(g,k){k.material=mat({map:streifen(['#00c2a8','#007f78','#5ff0d5','#033f45'],20,41)});const s=new T.Group();for(let i=0;i<46;i++){const p=kugel(.035+.03*(i%3),new T.MeshBasicMaterial({color:i%4?'#5ff0d5':'#fff'}),8),t=i/46*TAU*3,q=1.15+i/46*.75;p.position.set(Math.cos(t)*q,Math.sin(i*1.3)*.08,Math.sin(t)*q);s.add(p)}s.rotation.x=.45;const h=new T.Group();h.add(s);g.add(h);return z=>{s.rotation.y=-z*.5}},
 p6(g,k){k.material=mat({map:flecken('#ff5470',['#ff8a9b','#e62e50','#ffc2cb'],34,18,51)});const a=[['#ffd23f',.36,1.6],['#35c4ff',.3,1.95],['#7ee081',.25,1.75]].map(([c,r,b],i)=>mond(g,r,b,.6+i*.12,mat({color:c}),[.35,-.45,.9][i],i*2.1));return z=>a.forEach(x=>x(z))},
 p7(g,k){k.material=mat({map:flaeche((c,w,h)=>{c.fillStyle='#f4f0e6';c.fillRect(0,0,w,h);c.strokeStyle='#e30613';c.lineWidth=13;for(let i=-3;i<6;i++){c.beginPath();c.moveTo(0,i*48);c.lineTo(w,i*48+96);c.stroke()}})});const p=[];for(let i=0;i<5;i++){const f=new T.Group(),s=new T.Mesh(new T.CylinderGeometry(.018,.018,.5),mat({color:'#fff'})),t=new T.Mesh(new T.PlaneGeometry(.3,.19),new T.MeshBasicMaterial({color:'#ffd23f',side:T.DoubleSide}));s.position.y=.22;t.position.set(.15,.37,0);f.add(s,t);auf(k,f,1,.55+i*.45,i*1.25);p.push(t)}return z=>p.forEach((t,i)=>{t.rotation.y=Math.sin(z*3+i)*.35})},
 p8(g,k){k.material=mat({map:streifen(['#ff2fa0','#ff7ac6','#b8006b','#ffd0ea'],10,61)});const n=90,pos=new Float32Array(n*3),r=zufall(4),d=[...Array(n)].map(()=>[Math.acos(2*r()-1),r()*TAU,r()]);const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(pos,3));g.add(new T.Points(b,new T.PointsMaterial({color:'#ffd0ea',size:.09,transparent:true,opacity:.9})));const v=new T.Vector3();return z=>{d.forEach(([a,l,o],i)=>{v.setFromSphericalCoords(1+1.3*(1-(z*.28+o)%1),a,l+z*.2).toArray(pos,i*3)});b.attributes.position.needsUpdate=true}},
 p9(g,k){k.material=mat({map:streifen(['#ffc400','#ffdf6b','#d99000','#fff0b0'],4,71),metalness:.35,roughness:.4});const s=new T.Group(),q=new T.CylinderGeometry(.16,.16,.045,20),m=mat({color:'#ffd23f',metalness:.6,roughness:.25,emissive:'#7a4b00',emissiveIntensity:.6}),a=[];for(let i=0;i<20;i++){const c=new T.Mesh(q,m),t=i/20*TAU;c.position.set(Math.cos(t)*1.65,0,Math.sin(t)*1.65);s.add(c);a.push(c)}s.rotation.set(.35,0,.25);g.add(s);return z=>{s.rotation.y=z*.3;a.forEach((c,i)=>{c.rotation.x=z*2+i;c.rotation.z=i})}},
 p10(g,k){const lava=flaeche((c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);const r=zufall(8);c.strokeStyle='#ff5a1f';for(let i=0;i<34;i++){let x=r()*w,y=r()*h;c.lineWidth=1+r()*4;c.beginPath();c.moveTo(x,y);for(let j=0;j<6;j++)c.lineTo(x+=r()*50-25,y+=r()*40-20);c.stroke()}});k.material=mat({color:'#2b2530',emissive:'#fff',emissiveMap:lava,emissiveIntensity:1.6});const sch=new T.Mesh(new T.SphereGeometry(1.22,24,12),new T.MeshBasicMaterial({color:'#ffb27a',wireframe:true,transparent:true,opacity:.22}));g.add(sch);return z=>{sch.rotation.y=-z*.2;k.material.emissiveIntensity=1.4+Math.sin(z*2)*.7}}
};
const RAUSCH=`float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}`;

export function welt(canvas,liste,{ruhig,neu}){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25;
  const S=new T.Scene(),K=new T.PerspectiveCamera(46,1,.1,400),uhr={value:0},tint={value:new T.Color('#e30613')},N=liste.length;
  // Himmel: glühender Nebel in der Farbe des vorderen Planeten
  S.add(new T.Mesh(new T.SphereGeometry(180,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{t:uhr,c:tint},vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:RAUSCH+'varying vec3 p;uniform float t;uniform vec3 c;void main(){float a=fbm(p*2.6+vec3(0,t*.012,0)),b=fbm(p*5.+a*2.5);vec3 k=vec3(.012,.012,.03)+c*pow(a,2.6)*1.5*b+vec3(1.,.35,.08)*pow(b,5.)*1.1;gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'})));
  {const n=1600,p=new Float32Array(n*3),f=new Float32Array(n*3),z=zufall(3),v=new T.Vector3();for(let i=0;i<n;i++){v.setFromSphericalCoords(60+z()*100,Math.acos(2*z()-1),z()*TAU).toArray(p,i*3);const w=.4+z()*.6;f.set([w,w*(.8+z()*.2),w*(.65+z()*.35)],i*3)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(f,3));S.sterne=new T.Points(g,new T.PointsMaterial({size:.55,vertexColors:true}));S.add(S.sterne)}
  // Sonne
  const sonne=new T.Mesh(new T.SphereGeometry(2.3,64,32),new T.ShaderMaterial({uniforms:{t:uhr},vertexShader:RAUSCH+'uniform float t;varying vec3 p,q;void main(){p=position;vec3 o=position+normal*(fbm(position*1.6+t*.35)-.45)*.35;vec4 m=modelViewMatrix*vec4(o,1.);q=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
    fragmentShader:RAUSCH+'uniform float t;varying vec3 p,q;void main(){float a=fbm(p*1.7+vec3(t*.18,t*.1,0)),b=fbm(p*3.6+a*3.-t*.22);vec3 k=mix(vec3(.85,.03,.02),vec3(1.,.55,.04),smoothstep(.25,.6,b));k=mix(k,vec3(1.,.95,.62),smoothstep(.52,.8,b));k+=vec3(1.,.4,.1)*pow(1.-max(q.z,0.),2.5);gl_FragColor=vec4(k*1.15,1.);\n#include <colorspace_fragment>\n}'}));S.add(sonne);
  const schein=(gr,o,innen)=>{const s=new T.Sprite(new T.SpriteMaterial({map:flaeche((g,w)=>{const v=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);v.addColorStop(0,innen);v.addColorStop(.35,'#ff5a1055');v.addColorStop(1,'#ff200000');g.fillStyle=v;g.fillRect(0,0,w,w)},256,256),blending:T.AdditiveBlending,transparent:true,opacity:o,depthWrite:false}));s.scale.setScalar(gr);S.add(s);return s};
  const s1=schein(10,1,'#ffd27a'),s2=schein(24,.55,'#ff7a30');
  const strahlen=new T.Sprite(new T.SpriteMaterial({map:flaeche((g,w)=>{g.translate(w/2,w/2);const z=zufall(6);for(let i=0;i<46;i++){g.rotate(TAU/46);const l=w*(.28+z()*.22),v=g.createLinearGradient(0,0,l,0);v.addColorStop(0,'#ffcf7a99');v.addColorStop(1,'#ff400000');g.fillStyle=v;g.beginPath();g.moveTo(0,-2);g.lineTo(l,-1-z()*7);g.lineTo(l,1+z()*7);g.lineTo(0,2);g.fill()}},512,512),blending:T.AdditiveBlending,transparent:true,opacity:.6,depthWrite:false}));strahlen.scale.setScalar(17);S.add(strahlen);
  const logo=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));logo.visible=false;logo.scale.setScalar(2.3);logo.renderOrder=1;S.add(logo);
  S.add(new T.PointLight('#ffb070',260,0,1.6),new T.HemisphereLight('#dfe9ff','#552030',.75));const vorn=new T.DirectionalLight('#ffffff',2.4);vorn.position.set(-6,9,18);S.add(vorn);
  // Planeten
  const P=liste.map((c,i)=>{const g=new T.Group(),k=kugel(1,mat({color:c.farbe}));g.add(k);const extra=BAU[c.id]?.(g,k);
    const luft=new T.Mesh(new T.SphereGeometry(1.13,32,16),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(c.farbe)}},vertexShader:'varying vec3 q;void main(){q=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 q;uniform vec3 c;void main(){gl_FragColor=vec4(c*1.6,pow(max(-q.z,0.)*2.2,2.)*.75);}'}));g.add(luft);S.add(g);
    // Energiestrahl von der Sonne, sobald der Planet heute offen war
    const st=new T.Mesh(new T.CylinderGeometry(.05,.05,1,10,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:uhr,c:{value:new T.Color(c.farbe)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;uniform vec3 c;void main(){float p=pow(.5+.5*sin((u.y*5.-t*1.4)*6.2831),5.);gl_FragColor=vec4(mix(c,vec3(1.,.9,.6),p)*(.7+p*1.6),.45+p*.55);}'}));st.visible=false;S.add(st);
    return{g,k,extra,st,ort:new T.Vector3()}});
  const bahn=new T.LineLoop(new T.BufferGeometry().setFromPoints([...Array(160)].map((_,i)=>new T.Vector3(Math.sin(i/160*TAU),0,Math.cos(i/160*TAU)))),new T.LineBasicMaterial({color:'#ffb48a',transparent:true,opacity:.3}));S.add(bahn);
  // Komet
  const komet=new T.Group();{const n=70,p=new Float32Array(n*3),z=zufall(12);for(let i=0;i<n;i++){const s=i/n;p.set([s*7,(z()-.5)*s*.9,(z()-.5)*s*.9],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));komet.add(new T.Points(g,new T.PointsMaterial({color:'#ffe2b8',size:.13,transparent:true,opacity:.85})),kugel(.16,new T.MeshBasicMaterial({color:'#fff'}),12))}S.add(komet);

  let w=1,h=1,rx=6,rz=9,rot=0,ziel=0,tempo=0,zieht=false,laeuft=false,letzt=0,z=0,start=ruhig?1:0,flug=null,front=-1,puls=0;
  const v=new T.Vector3(),hoch=new T.Vector3(0,1,0),blick=new T.Vector3(),zielFarbe=new T.Color(liste[0].farbe);
  const mod=x=>((x%N)+N)%N,kurz=d=>{d=mod(d);return d>N/2?d-N:d};
  function groesse(){w=canvas.clientWidth||1;h=canvas.clientHeight||1;r.setPixelRatio(Math.min(devicePixelRatio||1,2));r.setSize(w,h,false);K.aspect=w/h;K.updateProjectionMatrix();rx=Math.max(4.1,Math.min(12.5,8.6*K.aspect));bahn.scale.set(rx,1,rz)}
  function bild(ms){
    if(!laeuft)return;requestAnimationFrame(bild);const dt=Math.min(.05,(ms-letzt)/1000||0);letzt=ms;male(dt)}
  function male(dt){
    if(!ruhig)z+=dt;uhr.value=z;start=Math.min(1,start+dt/1.9);const e=1-Math.pow(1-start,4);
    if(!zieht){if(Math.abs(tempo)>.6){rot+=tempo*dt;tempo*=Math.pow(.04,dt);ziel=Math.round(rot+tempo*.12)}else{tempo=0;rot+=(ziel-rot)*(1-Math.pow(.0012,dt))}}
    const dreh=rot-(1-e)*4,f=mod(Math.round(rot));if(f!==front){front=f;zielFarbe.set(liste[f].farbe);neu(f)}
    tint.value.lerp(zielFarbe,1-Math.pow(.05,dt));puls=Math.max(0,puls-dt*.7);
    P.forEach((p,i)=>{const a=(i-dreh)/N*TAU,d=Math.abs(kurz(i-dreh)),nah=Math.max(0,1-d);p.ort.set(Math.sin(a)*rx,Math.sin(z*.9+i*2)*.14,Math.cos(a)*rz);p.g.position.copy(p.ort);p.g.scale.setScalar((.8+nah*nah*(3-2*nah)*.72)*Math.min(1,.2+e));p.k.rotation.y=z*.28+i;p.g.rotation.z=.16;p.extra?.(z);
      if(p.st.visible){const l=p.ort.length();p.st.position.copy(p.ort).multiplyScalar(.5);p.st.scale.set(1,l,1);p.st.quaternion.setFromUnitVectors(hoch,v.copy(p.ort).normalize())}});
    sonne.rotation.y=z*.08;const q=1+Math.sin(z*1.7)*.03+puls*1.6;s1.scale.setScalar(10*q);s2.scale.setScalar(24*q*(1+puls));strahlen.material.rotation=z*.05;strahlen.scale.setScalar(17*(1+Math.sin(z*.8)*.05+puls));logo.position.set(0,Math.sin(z)*.06,0);S.sterne.rotation.y=z*.006;
    const kz=(z*.11)%1;komet.position.set(26-kz*60,13-kz*5,-22);komet.rotation.z=.08;
    const hochf=K.aspect<.8?1:0;K.position.set(Math.sin(z*.25)*.35,(10.5+hochf*2.2)+(1-e)*26,23+(1-e)*40);blick.set(0,hochf?-2.4:-4.6,1.5);
    if(flug){flug.t=Math.min(1,flug.t+dt/.75);const s=flug.t*flug.t*flug.t,p=P[flug.i].ort;K.position.lerp(v.copy(p).add({x:0,y:.35,z:1.35}),s);blick.lerp(p,Math.min(1,flug.t*1.6));if(flug.t===1&&flug.fertig){const f=flug.fertig;flug.fertig=null;f()}}
    K.lookAt(blick);r.render(S,K)}
  groesse();
  return{
    groesse(){groesse();if(!laeuft)male(0)},
    an(){flug=null;if(laeuft)return;laeuft=true;letzt=performance.now();requestAnimationFrame(bild)},
    aus(){laeuft=false},
    greifen(){zieht=true;tempo=0},
    ziehen(px){rot-=px/Math.max(90,Math.min(190,w*.3))},
    loslassen(pxs){zieht=false;tempo=Math.max(-14,Math.min(14,-pxs/Math.max(90,Math.min(190,w*.3))));if(Math.abs(tempo)<=.6)ziel=Math.round(rot)},
    drehe(n){tempo=0;ziel=Math.round(ziel)+n},
    zu(i){tempo=0;ziel=Math.round(rot)+kurz(i-Math.round(rot))},
    vorne:()=>front,
    strom(ids){P.forEach((p,i)=>p.st.visible=ids.includes(liste[i].id))},
    supernova(){puls=1},
    zeichen(d){if(!d||logo.visible)return;logo.material.map=flaeche((g,w)=>{g.scale(w/160,w/160);g.translate(-7,8);g.fillStyle='#fff';g.fill(new Path2D(d),'evenodd')},256,256);logo.material.needsUpdate=true;logo.visible=true},
    fliege(i,fertig){ziel=rot=Math.round(rot)+kurz(i-Math.round(rot));tempo=0;flug={i,t:0,fertig}},
    // Bildschirmort eines Planeten: Mitte, Radius, Tiefe (0 vorne bis 1 hinten)
    ort(i){const p=P[i];v.copy(p.ort).project(K);const d=K.position.distanceTo(p.ort);return{x:(v.x+1)/2*w,y:(1-v.y)/2*h,r:p.g.scale.x*h/2/Math.tan(K.fov*Math.PI/360)/d,t:Math.abs(kurz(i-rot))/(N/2)}}
  }}
