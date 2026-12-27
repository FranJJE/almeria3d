import { M, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { bounds, offset, pose, TAU } from './math.js'
import { lienzo, portada } from './toros-fachadas.js'
import { entrance as register } from './plots.js'
import { letters } from './lettering.js'

const ivory=0xefd6ad,stone=0xd4a875,stucco=0xfff8eb,wood=0x743c2e,iron=0x2d3536
const half=TAU/40,R=44.75,delta=2*half,w=2*R*Math.tan(half)
const sandRadius=24.34,sandLevel=.02,passage=1.91
// Las paredes se estrechan hacia la fachada en la plaza del mapa incluido.
// Seguir el mismo perfil que las colisiones hasta el portón exterior.
function tunnel(m,label,d){
  const end=d(R),scale=end/R,start=d(26.34),roof=d(30.705)
  const width=z=>passage*(1+(scale-1)*(z-24)/(end+3.11-24))+.05
  for(const s of [-1,1]){
    const p=(z,h,inset=0)=>[s*(width(z)-inset),h,z]
    const strip=(lo,hi,c,mat,inset=0)=>{
      m.quad(p(start,lo,inset),p(end,lo,inset),p(end,hi,inset),p(start,hi,inset),
        c,mat,[0,0,(end-start)/3,(hi-lo)/2],[-s,0,0])
    }
    strip(-.5,4.14,stucco,M.plaster)
    strip(-.5,.329,0xbaaa94,M.plaster,.012)
    for(const z of [start,roof,end-.23]){
      m.box(s*(width(z)+.097),1.81,z,.283,4.55,.29,stucco,M.plaster)
      m.box(s*(width(z)+.091),3.709,z,.351,.173,.43,ivory,M.plaster)
    }
    // Los dos portones de cuarterones se dejan recogidos. Las bisagras
    // y los herrajes quedan fuera del itinerario por el eje del túnel.
    const h=3.423,u=s*(width(roof)-.046)
    m.box(u,h/2-.117,roof-1.071,.058,h,1.725,0x8e261d,M.iroko)
    for(let i=0;i<5;i++){
      const z=roof-.243-i*.41
      m.box(u-s*.029,h/2-.117,z,.063,h,.051,0xb03c2b,M.iroko)
      for(const y of [.213,1.621,3.172])m.box(u-s*.069,y,z,.03,.063,.071,iron,M.metal)
    }
    for(const y of [.192,1.473,2.947]){
      m.box(u-s*.034,y,roof-1.071,.044,.086,1.682,wood,M.iroko)
      m.box(u-s*.049,y+.067,roof-.349,.073,.12,.527,iron,M.metal)
    }
  }
  m.box(0,4.18,(roof+end)/2,4.39,.24,end-roof+.06,stucco,M.plaster)
  for(let z=roof+.59;z<end;z+=.91)m.box(0,4.066,z,4.012,.107,.116,wood,M.iroko)
  m.box(0,3.949,roof,4.23,.608,.32,wood,M.plaster)
  letters(m,label,[0,3.94,roof-.18],[-1,0],3.47,.473,stucco)
  letters(m,'RUEDO',[0,3.94,roof+.18],[1,0],2.42,.51,stucco)
  for(const h of [3.696,4.195])m.box(0,h,roof,4.27,.039,.356,stone,M.plaster)
  for(const t of [.22,.72]){
    const z=roof+(end-roof)*t
    m.box(0,4.021,z,.445,.11,1.48,iron,M.metal)
    m.box(0,3.94,z,.326,.095,1.35,0xffe3ba,M.lamp)
  }
}
function terrace(m,gap,d,bay){
  const index=1+Math.floor(bay*8/20)
  const at=(d,h,s)=>[s*d*Math.tan(half),h,d]
  const segment=(a,y,b,h,c,mat=M.plaster,cut=0)=>{
    a=d(a);b=d(b)
    for(const s of [-1,1]){
      const l=gap && y<3.86?1.98*s:cut*s
      m.quad([l,y,a],at(a,y,s),at(b,h,s),[l,h,b],c,mat,[0,0,9,1])
    }
  }
  const ochre=0xc09542,claret=0x9b2327
  segment(24,0,24,1.54,claret)
  for(let i=1;i<6;i++)segment(23.987,i*.25,23.987,i*.25+.018,0x732127)
  segment(23.988,1.49,23.988,1.56,0xbd9664)
  segment(26.8,0,26.8,2.38,claret)
  segment(26.765,1.72,26.765,2.043,0xf2bc2d)
  const rw=d(26.765)*Math.tan(half)
  for(let j=-2;j<=2;j++){
    const u=j*rw*.395
    if(gap && Math.abs(u)<2.05)continue
    for(let i=0;i<12;i++){
      const dot=t=>[u+.279*Math.cos(t*TAU/12),1.88+.279*Math.sin(t*TAU/12),d(26.73)]
      m.tri(dot(i),dot(i+1),[u,1.88,d(26.73)],0xfffdee)
    }
    letters(m,String(index),[u,1.883,d(26.688)],[-1,0],.469,.477,0x181711)
  }
  for(let j=-3;j<3;j++){
    const u=(j+.5)*rw/3
    if(gap && Math.abs(u)<2.05)continue
    m.box(u,2.433,d(26.723),.039,1.134,.043,iron,M.metal)
    const l=gap && u>0?Math.max(1.98,u-rw/6):u-rw/6
    const r=gap && u<0?Math.min(-1.98,u+rw/6):u+rw/6
    for(const h of [2.67,2.979])m.box((l+r)/2,h,d(26.723),r-l,.022,.023,iron,M.metal)
  }
  // Troneras blancas entre los asientos de piedra. El hueco se forma
  // en las mismas hiladas que el tendido y termina bajo la contrahuella.
  const vomitorio=[1,3,4,6,9,11,13,16,18].includes(bay)
  for(let i=0;i<15;i++){
    const r=26.8+.696*i,h=2.418+.238*i
    const cut=vomitorio && i>=3 && i<=10?.742:0
    segment(r,h,r+.696,h,tint(0xf5ebd6,.91+(i%2)*.07),M.plaster,cut)
    segment(r+.696,h,r+.696,h+.239,i%3?0xd4c4a8:0xe9dbc6,M.plaster,cut)
  }
  if(vomitorio){
    const a=d(28.888),b=d(34.456)
    m.box(0,3.917,b-.054,1.503,2.047,.096,0x48392f,M.plaster)
    m.box(0,5.092,b-.183,1.884,.202,.443,stucco,M.plaster)
    for(const s of [-1,1]){
      const u=.74*s
      m.quad([u,2.78,a],[u,2.78,b],[u,5.171,b],[u,3.545,a],stucco,M.plaster)
      m.tube([u,3.539,a],[u,5.141,b],.134,.134,stucco,M.plaster,5)
    }
    m.floor(0,3.124,(a+b)*.5,1.486,b-a,0x8e7c68,M.plaster)
  }
  if(bay===10){
    // Grupos de hojas rojas de los toriles, frente a la puerta grande.
    for(let j=-1;j<2;j++){
      const x=j*1.952,z=d(26.65)
      m.box(x,1.859,z,1.918,3.421,.224,0x791b1d,M.iroko)
      for(const s of [-1,1])m.box(x+s*.939,1.791,z-.149,.108,3.584,.273,stucco,M.plaster)
      m.box(x,3.564,z-.088,2.062,.116,.34,stucco,M.plaster)
      m.box(x,3.201,z-.141,.593,.258,.047,stucco,M.plaster)
      letters(m,String(j+2),[x,3.203,z-.173],[-1,0],.458,.457,iron)
    }
    m.box(0,3.841,d(27.284),6.246,.428,2.533,stucco,M.plaster)
    m.box(0,4.244,d(26.162),6.241,.514,.173,0xb25b2c,M.metal)
    m.box(0,4.5,d(26.162),6.337,.081,.217,stone,M.metal)
  }
  segment(36.8,5.742,36.8,6.214,0xfffcf1)
  segment(44.147,5.88,44.147,10.68,0x5c4236)
  // La cubierta recoge el agua hacia la arena, con un 2 % de pendiente.
  const alero=10.597-(d(44.43)-d(36.69))*.02
  segment(44.43,10.597,36.69,alero,0xc17b6d,M.plaster)
  segment(36.69,alero,36.69,alero-.249,claret)
  const wide=d(36.935)*Math.tan(half)
  for(const h of [6.18,8.656]){
    segment(36.86,h,44.83,h,0x977965)
    segment(36.86,h-.19,36.86,h,0x7d2923)
    for(let i=0;i<4;i++){
      const r=37.91+i*1.39,y=h+.38+i*.299
      segment(r,y,r+1.39,y,0x985e3a)
      segment(r,y-.387,r,y,0x75462c)
    }
    for(const y of [.055,.174,.724,.857])m.box(0,h+y,d(36.8),wide*2,.044,.059,ochre,M.metal)
    // Cuatrocientos metros de balaustres. Una cara de dos lados por
    // barra mantiene el dibujo desde la arena sin una caja por barrote.
    for(let i=-21;i<21;i++){
      const x=i*wide/21,z=d(36.8)
      m.quad([x-.017,h+.034,z],[x+.017,h+.034,z],[x+.017,h+.853,z],[x-.017,h+.853,z],ochre,M.metal)
    }
  }
  const z=d(36.248)
  m.box(0,alero-.172,z,.045,.367,.047,iron,M.metal)
  m.box(0,alero-.333,z,.725,.052,.045,iron,M.metal)
  m.box(0,alero-.089,(z+d(36.786))/2,.058,.068,d(36.786)-z,iron,M.metal)
  for(const s of [-1,1])m.ellipsoid(.336*s,alero-.5,z,.156,.208,.161,0xfff4da,M.lamp,7,4)
  for(const s of [-1,1]){
    const x=s*wide*.603
    m.post(x,5.79,d(36.93),alero-5.8,.081,ochre,M.metal,7)
    for(const h of [6.144,8.61,alero-.122]){
      m.box(x,h,d(36.931),.277,.212,.274,ochre,M.metal)
      for(const sign of [-1,1])m.tube([x+sign*.655,h-.121,d(36.936)],[x,h-.658,d(36.936)],.031,.055,ochre,M.metal,6)
    }
    m.tube([x,9.44,d(37.23)],[x,10.391,d(43.32)],.136,.136,iron,M.metal,6)
  }
  if(gap)tunnel(m,gap,d)
}
export function* bullring(world){
  const city=world.city,m=new LandmarkMesh(),inside=new LandmarkMesh(),y=city.land.arenaHeight
  const {x:cx,z:cz,r:radius,a}=city.land.arena
  const local=city.map.source==='local' || city.survey
  const sx=radius/R
  // Keep the 48 m ring. Only the depth of the terraces and the width
  // of the twenty wall sections change to fit the mapped perimeter.
  const radial=d=>d<=24?d:24+(d-24)*(radius-24)/(R-24)
  if(city.survey){
    register(city,11,[95,-716,0],[cx,cz,sx,a])
    const entry=city.entrances.get(11)
    // La isleta de Vilches separa al peatón del tráfico de la ronda.
    // El coche espera junto al arco de poniente para dejar el paso libre.
    entry.access=offset([cx,cz],0,56.989,a)
    entry.carAccess=offset([cx,cz],0,47.79,a+.131)
    entry.pitch=-.171
  }
  const openings=new Map([[0,'PUERTA GRANDE'],[5,'PUERTA DE SOMBRA'],[15,'PUERTA DE SOL']])
  const motivos=new LandmarkMesh(),walls=[]
  for(let i=0;i<20;i++){
    const yaw=i*delta+a
    const p=(u,v)=>offset([cx,cz],u,v,yaw)
    const gate=openings.get(i)
    const shape=side=>{
      const a=side?passage*side:-23.92*Math.tan(half)
      return [p(a,24),p((side||1)*23.92*Math.tan(half),24),
        p((side||1)*w*.5*sx,radius+(gate?3.11:.68)),p(side?passage*sx*side:-w*.5*sx,radius+(gate?3.11:.68))]
    }
    const parts=gate?[shape(-1),shape(1)]:[shape(0)]
    const blocked=!local && parts.some(poly=>!city.available(poly,bounds(poly)))
    if(!blocked){
      walls.push(...parts)
      const [x,z]=p(0,radius)
      const frame=pose(x,y,z,yaw)
      frame[0]*=sx;frame[2]*=sx
      m.at(frame,()=>motivos.at(frame,()=>gate?portada(m,motivos,i):lienzo(m,motivos,i)))
      inside.at(pose(cx,y,cz,yaw),()=>terrace(inside,gate,radial,i))
      if(gate){
        const roof=radial(30.705)
        city.addCeiling(...p(0,(roof+radius)/2),4.4,radius-roof,yaw,y+3.64)
        // El pavimento de los túneles se ajusta junto con las aceras
        // cuando estén cerradas las rasantes de las calles del entorno.
        if(!local){
          const from=sandRadius-.06,to=radial(27.5),level=sandLevel+.006
          const drop=y+level-city.land.height(...p(0,to))+.075
          inside.at(pose(cx,y,cz,yaw),()=>{
            inside.quad([-2,level,from],[-2,level-drop,to],[2,level-drop,to],[2,level,from],
              ivory,M.tile,[0,0,2,2])
          })
        }
      }
    }
    if(i%4===3)yield
  }
  // Adjacent bays share an edge. Test every bay against the imported streets
  // before making the first bay solid.
  for(const poly of walls)city.solidShape(poly,11)
  // Twenty flat façades surround a circular sand ring of radius 24 m.
  inside.post(cx,y-.161,cz,.161+sandLevel,sandRadius,0xe6bb78,M.sand,96)
  if(local)city.addStep(cx,cz,2*sandRadius,2*sandRadius,0,y+sandLevel,
    (u,v)=>u*u+v*v<=sandRadius*sandRadius?0:null)
  for(const r of [17.36,20.72])for(let i=0;i<144;i++){
    const p=(j,u)=>[cx+Math.sin(j*TAU/144)*(r+u),y+.029,cz+Math.cos(j*TAU/144)*(r+u)]
    inside.quad(p(i,0),p(i,.085),p(i+1,.085),p(i+1,0),0xffecd4,M.stripe)
  }
  world.attachLandmark(cx,cz,m,58,1080,.72)
  world.attachLandmark(cx,cz,motivos,58,162,.576,false)
  world.attachLandmark(cx,cz,inside,54,166,.62,false).overhead=866
}
