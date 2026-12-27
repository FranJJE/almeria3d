import { M } from './mesh.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'

const ladrillo=0xc07854,cal=0xffeed9,piedra=0xc6aa8d,nogal=0x5e3a27
const ancho=1.644,eje=-14.673,arranque=2.118,pie=8.592
const puerta=-4.026

function pasamanos({rect,m},u,v,x,z,a,b){
  const d=Math.hypot(u-x,v-z),n=Math.ceil(d/1.49)
  const p=(t,h)=>[u+(x-u)*t,a+(b-a)*t+h,v+(z-v)*t]
  rect((u+x)/2,(v+z)/2,d,.072,1.453,Math.atan2(z-v,x-u))
  for(let i=0;i<=n;i++)m.tube(p(i/n,-.062),p(i/n,.947),.038,.034,nogal,M.metal,6)
  for(const y of [.53,.928])m.tube(p(0,y),p(1,y),.043,.044,nogal,M.metal,7)
}

function rampa(site,nivel){
  const {m,city,p,a,y,h}=site
  const iz=eje-ancho/2,der=eje+ancho/2,largo=pie-arranque
  const bajo=h(eje,pie)+.041
  city.addStep(...p(eje,(arranque+pie)*.5),ancho,largo,a,y,(u,v)=>nivel+(bajo-nivel)*(.5+v/largo))
  m.quad([iz,nivel,arranque],[iz,bajo,pie],[der,bajo,pie],[der,nivel,arranque],
    piedra,M.marble,[0,0,1.3,4.87])
  for(const x of [iz,der]){
    m.quad([x,-.27,arranque],[x,-.27,pie],[x,bajo,pie],[x,nivel,arranque],piedra,M.ashlar)
    pasamanos(site,x,arranque,x,pie,nivel,bajo)
  }
  pasamanos(site,iz,-1.91,iz,arranque,nivel,nivel)
  pasamanos(site,iz,-1.91,der,-1.91,nivel,nivel)
}

// En la galería hay una fila de jardineras de chapa blanca entre los
// machones. Desde el jardín asoman las rejas bajo el suelo de la terraza.
function jardinera(m,x,y){
  m.box(x,y+.231,1.928,1.347,.438,.357,0xfffcf1,M.metal)
  m.box(x,y+.449,1.928,1.283,.017,.308,0x523d2d,M.dirt)
  for(let i=0;i<8;i++){
    const u=x+(i-3.5)*.168,h=.257+.081*Math.sin(i*3.11+x*7.12)
    m.ellipsoid(u,y+.45+h*.418,1.918,.116,h*.746,.129,
      i%3?0x687d2d:0x47702e,M.plaster,5,3)
  }
}

function terraza(site,nivel){
  const {m,city,p,a,y}=site
  const iz=eje-ancho/2,der=5.667
  const losa=(x,y0,z0,z1,w,c)=>{
    const z=(z1+z0)/2,d=z1-z0
    city.addStep(...p(x,z),w,d,a,y+y0)
    m.box(x,y0-.479,z,w,.918,d,piedra,M.ashlar)
    m.box(x,y0-.033,z,w+.023,.066,d+.024,c,M.marble)
  }
  losa((iz+der)/2,nivel,-1.934,arranque,der-iz,0xe0c2a1)
  losa(-3.236,nivel,-3.681,-1.926,18.103,0xe0c2a1)
  const tramo=4.27
  for(let i=1;i<=3;i++){
    const y=nivel-i*.152,z=arranque+(i-1)*.416
    losa(puerta,y,z,z+.416,tramo,0xe1d1b7)
    paño(m,puerta,y+.063,z+.024,tramo-.12,.113,0x9e533d,M.tile,[0,0,9,.63])
  }
  for(const s of [-1,1]){
    const x=puerta+s*tramo/2,l=s<0?eje+ancho/2:x,r=s<0?x:der
    m.box((l+r)/2,nivel+.026,arranque-.167,r-l,.112,.353,ladrillo,M.tile)
    site.rect((l+r)/2,arranque-.164,r-l,.328,1.199)
    pasamanos(site,x,arranque,x,arranque+1.247,nivel,nivel-.509)
    const medio=(l+r)/2
    for(let i=-2;i<=2;i++)jardinera(m,medio+i*1.436,nivel+.077)
    for(const x of [medio-1.719,medio+1.719]){
      paño(m,x,nivel-.284,arranque+.028,1.297,.333,0x322624)
      paño(m,x,nivel-.284,arranque+.036,1.241,.281,0x151b1a,M.rail,[0,0,1.931,1])
      m.box(x,nivel-.28,arranque+.036,1.311,.038,.053,0x282925,M.metal)
    }
  }
  pasamanos(site,der,-1.944,der,arranque,nivel,nivel)
  rampa(site,nivel)
}

function viga(m,x,y,z,w){
  m.box(x,y-.148,z,w,.294,.443,cal,M.plaster)
  // Encuentros redondeados entre machones y dintel.
  for(const s of [-1,1]){
    const u=x+s*(w/2-.186)
    const p=(k,d)=>[u+s*.239*(Math.cos(k*Math.PI/12)-1),y-.532+.239*Math.sin(k*Math.PI/12),z+d]
    for(let i=0;i<6;i++){
      const a=p(i,.225),b=p(i+1,.225)
      m.quad(a,b,[b[0],y-.256,b[2]],[a[0],y-.256,a[2]],cal,M.plaster)
      m.quad(p(i,-.225),p(i+1,-.225),b,a,cal,M.plaster)
    }
  }
}

export function porche(site,nivel,techo){
  terraza(site,nivel)
  const {m,rect,soffit}=site
  const paso=3.193,d=paso*5,iz=puerta-d/2
  for(let i=0;i<6;i++){
    const x=iz+i*paso,h=techo-nivel-.467
    m.box(x,nivel+h/2,.132,.404,h,.403,ladrillo,M.brick)
    m.box(x,nivel+.134,.132,.466,.281,.449,piedra,M.ashlar)
    m.box(x,techo-.367,.132,.408,.417,.412,cal,M.plaster)
    rect(x,.132,.405,.408,techo+.19)
    if(i)viga(m,x-paso/2,techo-.086,.132,paso)
    if(i===0)m.at(pose(x,0,-1.69,Math.PI/2),()=>viga(m,0,techo-.086,0,3.664))
  }
  m.box(puerta,techo,-1.647,d+.863,.19,4.513,cal,M.plaster)
  for(let i=0;i<29;i++)m.box(iz+d*i/28,techo-.116,-1.543,.137,.203,4.419,nogal,M.iroko)
  // Placa oscura a la izquierda de la puerta, bajo las vigas.
  m.at(pose(-6.447,nivel+1.563,-3.373,.034),()=>{
    m.box(0,0,0,.767,.558,.034,0x3b342f,M.metal)
    for(const [j,t] of ['MUSEO DE ARTE','DE ALMERÍA','DOÑA PAKYTA'].entries())
      letters(m,t,[0,.149-j*.15,.039],[1,0],j===1?.493:.711,.109,cal)
  })
  soffit(puerta,-1.549,d+.486,3.874,techo-.398)
  const l=iz-.681,r=iz+d+.664
  m.quad([l,techo+.674,-3.741],[l,techo+.162,.728],[r,techo+.162,.728],[r,techo+.674,-3.741],
    0xb66544,M.tile,[0,0,6.237,2.14])
  for(let i=0;i<76;i++){
    const x=l+(r-l)*(i+.5)/76
    m.tube([x,techo+.631,-3.739],[x,techo+.137,.734],.095,.108,0xcf724c,M.plaster,6,false)
  }
}
