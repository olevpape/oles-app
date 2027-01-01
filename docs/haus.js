// Haus in der Dämmerung: elf Solarmodule auf dem Dach, eines je Bereich. Gezeichnet wird nur, wenn sich etwas bewegt.
import * as T from './three.module.min.js';
export function haus(canvas,{ruhig}){
  const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
  const s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,3000);
  const bild=(b,h,f)=>{const k=document.createElement('canvas');k.width=b;k.height=h;f(k.getContext('2d'));const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
  const verlauf=(x,a,b,c,d,st)=>{const q=x.createLinearGradient(a,b,c,d);st.forEach(z=>q.addColorStop(...z));return q};
  const zufall=(n=>()=>(n=n*16807%2147483647)/2147483647)(7);
  // Himmel mit letztem Abendlicht
  const sky=bild(16,1024,x=>{x.fillStyle=verlauf(x,0,0,0,1024,[[0,'#04060b'],[.25,'#0a1120'],[.38,'#182540'],[.45,'#3a3a57'],[.485,'#8a5257'],[.5,'#d9805a'],[.503,'#15161d'],[1,'#07090d']]);x.fillRect(0,0,16,1024)});
  sky.mapping=T.EquirectangularReflectionMapping;s.background=sky;const pm=new T.PMREMGenerator(r);s.environment=pm.fromEquirectangular(sky).texture;pm.dispose();s.fog=new T.Fog('#2a2430',30,150);
  const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),H=new T.Group();
  const box=(a,b,d,m,x,y,z,p=H)=>{const q=new T.Mesh(new T.BoxGeometry(a,b,d),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;p.add(q);return q};
  const putz=M('#d9d6cf'),dun=M('#262a32',{roughness:.45,metalness:.5}),beton=M('#6f737b',{roughness:.9});
  const holz=M('#fff',{map:bild(256,64,x=>{for(let i=0;i<16;i++){x.fillStyle=`hsl(${22+zufall()*6} 38% ${23+zufall()*9}%)`;x.fillRect(i*16,0,15,64);x.fillStyle='#1a0e08';x.fillRect(i*16+15,0,1,64)}}),roughness:.6});
  // Räume hinter dem Glas
  const raum=bild(1024,512,x=>{x.fillStyle=verlauf(x,0,0,0,512,[[0,'#ffe2b0'],[.5,'#eda75c'],[.86,'#9a5a28'],[.861,'#5d3518'],[1,'#7a4720']]);x.fillRect(0,0,1024,512);
    x.fillStyle='#6b3c1b';x.fillRect(560,110,150,330);x.fillStyle='#e9b274';for(let i=0;i<4;i++)x.fillRect(570,125+i*78,130,62);x.fillStyle='#8a5528';for(let i=0;i<22;i++)x.fillRect(574+(i%11)*11,140+(i>10?78:0),8,46);
    x.fillStyle='#4a2c18';x.fillRect(90,330,300,90);x.fillRect(80,290,40,130);x.fillRect(370,290,40,130);x.fillStyle='#c98242';x.fillRect(125,300,240,36);
    x.fillStyle='#3a2212';x.fillRect(800,340,180,14);x.fillRect(815,350,8,90);x.fillRect(955,350,8,90);x.strokeStyle='#4a2c18';x.lineWidth=3;for(const a of[240,850,930]){x.beginPath();x.moveTo(a,0);x.lineTo(a,120);x.stroke();x.fillStyle='#fffaf0';x.beginPath();x.arc(a,135,24,0,7);x.fill()}
    x.fillStyle='#b06a34';x.fillRect(190,150,110,80);x.fillStyle='#f6d3a0';x.fillRect(198,158,94,64)});
  const glas=M('#05070b',{emissive:'#fff',emissiveMap:raum,roughness:.08,metalness:.2});
  const L=8.4,Tf=4.6,Hh=2.5,dn=1.9;
  box(L,Hh,Tf,putz,0,Hh/2,0);
  const gm=new T.Mesh(new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-Tf/2,0),new T.Vector2(Tf/2,0),new T.Vector2(0,dn)]),{depth:L,bevelEnabled:false}),putz);gm.rotation.y=Math.PI/2;gm.position.set(-L/2,Hh,0);gm.castShadow=true;H.add(gm);
  box(4.7,2.05,.06,glas,-1.3,1.12,Tf/2+.02);for(let i=0;i<=4;i++)box(.06,2.1,.12,dun,-3.65+i*1.175,1.12,Tf/2+.04);for(const y of[.08,2.18])box(4.8,.08,.12,dun,-1.3,y,Tf/2+.04);
  box(3.05,2.42,.05,holz,2.62,1.23,Tf/2+.02);box(1.02,2.1,.08,dun,1.95,1.05,Tf/2+.05);box(.04,.7,.06,M('#c9ccd2',{metalness:.9,roughness:.3}),2.33,1.1,Tf/2+.12);
  const fen=new T.Mesh(new T.PlaneGeometry(1.0,1.0),glas);{const u=fen.geometry.attributes.uv;for(let i=0;i<4;i++)u.setXY(i,.08+u.getX(i)*.36,.28+u.getY(i)*.62)}fen.position.set(3.35,1.5,Tf/2+.1);H.add(fen);for(const[a,b,x,y]of[[1.1,.06,3.35,2.02],[1.1,.06,3.35,.98],[.06,1.1,2.83,1.5],[.06,1.1,3.87,1.5]])box(a,b,.12,dun,x,y,Tf/2+.08);
  const gg=new T.ShapeGeometry(new T.Shape([new T.Vector2(-1.35,.15),new T.Vector2(1.35,.15),new T.Vector2(1.35,3.05),new T.Vector2(0,4.05),new T.Vector2(-1.35,3.05)])),uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)+1.35)/5.4,uv.getY(i)/4.1);
  const gf=new T.Mesh(gg,glas);gf.rotation.y=Math.PI/2;gf.position.x=L/2+.03;H.add(gf);
  for(const z of[-1.35,-.45,.45,1.35])box(.1,Math.abs(z)>1?2.9:3.5,.06,dun,L/2+.05,Math.abs(z)>1?1.62:1.92,z);box(.1,.07,2.75,dun,L/2+.05,2.3,0);
  // Dach und Module
  // Das elfte Modul ist doppelt breit, so füllen elf Module genau zwei Reihen zu sechs Plätzen
  const modul=(o,m,u,l,br=1)=>bild(256*br,190,x=>{x.fillStyle=verlauf(x,0,0,256*br,190,[[0,o],[.5,m],[1,u]]);x.fillRect(0,0,256*br,190);x.strokeStyle=l;x.lineWidth=1.5;for(let i=1;i<10*br;i++){x.beginPath();x.moveTo(i*25.6,0);x.lineTo(i*25.6,190);x.stroke()}for(let i=1;i<6;i++){x.lineWidth=i===3?3:1.5;x.beginPath();x.moveTo(0,i*31.7);x.lineTo(256*br,i*31.7);x.stroke()}x.strokeStyle='#05070c';x.lineWidth=8;x.strokeRect(0,0,256*br,190)});
  const farben=[1,2].map(br=>[modul('#3d5684','#1c2d52','#111c36','#56709f',br),modul('#ff4a4f','#e30613','#a4000b','#ff8a8d',br)]),wi=Math.atan(dn/(Tf/2)),len=Math.hypot(dn,Tf/2)+.45,module=[];
  for(const v of[1,-1]){const d=new T.Group();d.position.set(0,Hh+dn+.06,0);d.rotation.x=v*wi;H.add(d);box(L+.7,.14,len,dun,0,0,v*len/2,d);for(let i=0;i<=14;i++)box(.03,.05,len,dun,-(L+.7)/2+i*(L+.7)/14,.09,v*len/2,d);
    if(v>0)for(let i=0;i<11;i++){const br=i>9?1:0,kalt=farben[br][0],m=box(1.4+br*1.47,.06,1.14,M('#fff',{map:kalt,emissiveMap:kalt,emissive:'#fff',emissiveIntensity:.4,roughness:.16,metalness:.35,envMapIntensity:1.6}),-3.675+(i%6+br*.5)*1.47,.16,.72+(i>5?1:0)*1.24,d);m.userData.i=i;module.push(m)}}
  box(.5,.9,.5,dun,-2.6,4.5,-.7);
  // Terrasse aus Platten, Hecke, Bäume, Hügel, Sterne
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)box(1.14,.1,.98,beton,-4.75+i*1.18,.0,Tf/2+.55+j*1.02);for(let i=0;i<2;i++)for(let j=0;j<5;j++)box(1.14,.1,.98,beton,L/2+.63+i*1.18,0,-2.05+j*1.02);
  const gruen=M('#1c2a22',{roughness:1});for(let i=0;i<9;i++){const q=new T.Mesh(new T.IcosahedronGeometry(.42+zufall()*.18,1),gruen);q.position.set(-5.3,.32,-2+i*.62);q.scale.y=1.15;q.castShadow=true;H.add(q)}
  s.add(H);const sp=H.clone();sp.scale.y=-1;sp.position.y=-.04;sp.traverse(o=>{o.castShadow=false;o.receiveShadow=false});s.add(sp);
  const wald=M('#0e1519',{roughness:1}),baum=new T.InstancedMesh(new T.ConeGeometry(1,1,7),wald,132),mx=new T.Matrix4();
  for(let i=0;i<44;i++){const w=-2.85+i/44*1.75+zufall()*.05,d=20+zufall()*22,x=Math.sin(w)*d+(w<-1.4?-2:0),z=Math.cos(w)*d*.9-9,h=3.4+zufall()*3.4;for(let j=0;j<3;j++){const b=h*(.3-.075*j);mx.makeScale(b,h*.5,b).setPosition(x,h*(.28+.25*j),z);baum.setMatrixAt(i*3+j,mx)}}s.add(baum);
  for(const[d,h,f]of[[140,9,'#2b2636'],[95,5,'#1d1c29']]){const p=[new T.Vector2(-260,-2)];for(let i=0;i<=80;i++){const x=-260+i*6.5;p.push(new T.Vector2(x,h*(.55+.3*Math.sin(i*.21+d)+.15*Math.sin(i*.53+d*2))))}p.push(new T.Vector2(260,-2));const m=new T.Mesh(new T.ShapeGeometry(new T.Shape(p)),new T.MeshBasicMaterial({color:f,fog:false,side:T.DoubleSide}));m.position.set(-d*.6,0,-d*.8);m.rotation.y=.64;s.add(m)}
  const st=[];for(let i=0;i<420;i++){const w=zufall()*6.28,e=.2+zufall()*1.1;st.push(Math.sin(w)*Math.cos(e)*900,Math.sin(e)*900,Math.cos(w)*Math.cos(e)*900)}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(st,3));s.add(new T.Points(sg,new T.PointsMaterial({color:'#dfe6ff',size:1.6,sizeAttenuation:false,transparent:true,opacity:.6,fog:false})));
  const bo=new T.Mesh(new T.PlaneGeometry(3000,3000),M('#0a0c11',{roughness:.35,metalness:.4,transparent:true,opacity:.84}));bo.rotation.x=-Math.PI/2;bo.position.y=-.03;bo.receiveShadow=true;s.add(bo);
  const mo=new T.DirectionalLight('#8fb0ff',1.4);mo.position.set(-7,12,9);mo.castShadow=true;mo.shadow.mapSize.set(2048,2048);Object.assign(mo.shadow.camera,{left:-10,right:10,top:10,bottom:-10});mo.shadow.bias=-.0006;s.add(mo);
  const ab=new T.DirectionalLight('#ff8a5a',1.1);ab.position.set(14,3,-5);s.add(ab,new T.HemisphereLight('#7f9bd0','#2a1c16',1));
  const lampen=[[-1.3,1.2,3.7,11],[5.7,1.4,0,10],[2.6,2.2,3.1,4]].map(([x,y,z,i])=>{const p=new T.PointLight('#ffa95c',0,9,1.8);p.position.set(x,y,z);s.add(p);return[p,i]});

  let b=1,h=1,schub=0,winkel=0,tempo=0,licht=.0,lichtZiel=0,flug=null,laeuft=false,aktiv=false,vorher=0,gewaehlt=-1;
  const ziel=new T.Vector3(.3,2.1,0),pos=new T.Vector3(),n=new T.Vector3(),mp=new T.Vector3(),bl=new T.Vector3();
  function kamera(){const hochkant=h>b,d=hochkant?25:23,w=.64+winkel;pos.set(Math.sin(w)*d,4.3,Math.cos(w)*d);bl.copy(ziel);let f=0;
    if(flug){const m=module[flug.i];f=flug.t*flug.t*(3-2*flug.t);m.getWorldPosition(mp);n.set(0,1,0).transformDirection(m.matrixWorld);pos.lerp(n.multiplyScalar(1.5).add(mp),f);bl.lerp(mp,Math.min(1,f*1.25))}
    cam.aspect=b/h;cam.fov=Math.max(30,2*Math.atan(Math.tan(.222)/cam.aspect)*180/Math.PI);cam.position.copy(pos);cam.lookAt(bl);cam.setViewOffset(b,h,0,schub*(1-f),b,h)}
  function zeichnen(){glas.emissiveIntensity=.03+licht*1.15;for(const[p,i]of lampen)p.intensity=licht*i;kamera();r.render(s,cam)}
  function takt(t){if(!aktiv){laeuft=false;return}const dt=Math.min(.05,(t-vorher)/1000||.016);vorher=t;let weiter=false;
    if(licht!==lichtZiel){const d=dt/1.3;licht=ruhig?lichtZiel:lichtZiel>licht?Math.min(lichtZiel,licht+d):Math.max(lichtZiel,licht-d);weiter=true}
    if(Math.abs(tempo)>.001){winkel=klemme(winkel+tempo*dt);tempo*=Math.exp(-3.2*dt);weiter=true}
    let fertig;if(flug){flug.t=Math.min(1,flug.t+dt/.75);weiter=true;if(flug.t===1)fertig=flug.hin}
    zeichnen();if(fertig){flug=null;fertig()}if(weiter||gegriffen)requestAnimationFrame(takt);else laeuft=false}
  let gegriffen=false;const klemme=w=>Math.max(-.75,Math.min(.55,w)),los=()=>{if(aktiv&&!laeuft){laeuft=true;vorher=performance.now();requestAnimationFrame(takt)}};
  return{
    groesse(unten=0,oben=70){const k=canvas.getBoundingClientRect();if(!k.width)return;b=k.width;h=k.height;schub=(unten-oben)/2;r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(b,h,false);if(aktiv)zeichnen()},
    an(){aktiv=true;flug=null;los()},aus(){aktiv=false},
    licht(an){lichtZiel=an?1:0;los()},
    wahl(i){if(i===gewaehlt)return;gewaehlt=i;module.forEach((m,j)=>{const a=i===j,z=m.material;z.map=z.emissiveMap=farben[j>9?1:0][a?1:0];z.emissiveIntensity=a?1.1:.4});los()},
    fliege(i,hin){flug={i,t:0,hin};los()},
    greifen(){gegriffen=true;tempo=0;los()},ziehen(dx){winkel=klemme(winkel-dx/b*1.5)},loslassen(v){gegriffen=false;tempo=ruhig?0:-v/b*1.5;los()},
    treffer(x,y){const k=canvas.getBoundingClientRect(),c=new T.Raycaster();c.setFromCamera(new T.Vector2((x-k.left)/k.width*2-1,1-(y-k.top)/k.height*2),cam);const t=c.intersectObjects(module)[0];return t?t.object.userData.i:-1}}}
