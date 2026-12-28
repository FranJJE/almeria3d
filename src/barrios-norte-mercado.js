import { M, tint, UP } from './mesh.js'
import { forecourt } from './forecourt.js'
import { panel } from './viviendas.js'
import { letters } from './lettering.js'
import { settleGarden } from './suelo.js'
import { contorno, frente, parcela, volumen, libre } from './levante-arquitectura.js'
import { offset } from './math.js'
import { salaAngeles } from './sala-angeles.js'
import { vistaBarrio } from './vistas-barrio.js'

const blanco=0xf5f2e8,basalto=0x343938,metal=0xa9b8bf,acero=0x384f59
const cota=.728

function portada(m,w,abastos,base,low,wall,detail){
  const {real,puertas}=abastos,ancho=1.242,alto=base+2.613
  // Las dos hojas se recogen por detrás de los fijos. El vano libre
  // tiene exactamente la anchura del pasaje de la física.
  let l=-w/2
  for(const x of puertas){
    wall(l,x-ancho)
    panel(m,(x-ancho+l)/2,low,.021,x-ancho-l,base+.761-low,basalto,M.marble)
    l=x+ancho
    wall(x-ancho,l,alto)
    for(const s of [-1,1]){
      const u=x+s*1.771
      m.box(u,base+1.316,.061,1.052,2.658,.274,basalto,M.metal)
      m.box(u,base+1.314,.071,.951,2.433,.317,0x354352,M.window)
      m.box(x+s*ancho,base+1.318,.036,.079,2.641,.531,metal,M.metal)
      m.box(u,base+.073,.26,1.027,.149,.154,0x738896,M.metal)
      if(!detail)continue
      for(let j=-2;j<=2;j++)panel(m,u,base+.851+j*.032,.239,.968,.016,blanco,M.metal)
      m.box(x+s*1.368,base+1.051,.275,.044,.572,.087,metal,M.metal)
    }
    m.box(x,alto+.264,.052,4.633,.551,.361,acero,M.metal)
    m.box(x,alto-.007,.079,4.658,.098,.373,metal,M.metal)
    letters(m,'ENTRADA',[x,alto+.263,.248],[1,0],2.038,.255,blanco,null,M.backlit)
  }
  wall(l,w/2)
  panel(m,(w/2+l)/2,low,.021,w/2-l,base+.761-low,basalto,M.marble)
  const h=base+(real?2.3:3.942)
  m.box(0,h,.109,6.21,1.324,.168,0x172125,M.metal)
  letters(m,'MERCADO',[0,h+.202,.203],[1,0],5.408,.868)
  panel(m,0,h-.175,.208,5.839,.031,0xeeeeeb)
  letters(m,'LOS ÁNGELES',[1.652,h-.397,.207],[1,0],2.421,.362)
  letters(m,'ALMERÍA',[-2.114,h-.397,.207],[1,0],1.412,.275)
  if(!real)return
  for(const u of [-13.527,13.527]){
    panel(m,u,1.187,.061,4.565,1.85,0xadb3b2,M.shutter,[0,0,4.565,1.85])
    m.box(u,1.114,.105,4.768,.155,.295,basalto,M.plaster)
    for(let j=-2;j<=2;j++)panel(m,u+j*.91,3.51,.03,.717,.646,0x404c51,M.window)
  }
  if(detail)for(let k=-13;k<=13;k++)
    panel(m,k*.209,1.684,.069,.087,.326,k%3?0x8e9b56:0xbe764a)
}

function abastos(m,b,city,detail){
  const sala=city.abastosAngeles
  // El salón no es un patio abierto. En la cubierta solo se recortan
  // los siete lucernarios (dos en la nave del plano aproximado).
  return volumen(m,{...b,holes:null},city,blanco,({i,w,wall,low,base})=>{
    m.box(0,5.668,.079,w+.106,.342,.316,0xcacbc6,M.metal)
    m.box(0,5.949,.118,w+.121,.214,.382,blanco,M.plaster)
    if(i===0)return portada(m,w,sala,sala.y-city.land.base(b.cx,b.cz),low,wall,detail)
    wall()
    panel(m,0,low,.021,w,base+.713-low,basalto,M.marble,[0,0,w/3,(base+.713-low)/3])
    const n=Math.floor(w/4.14)
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      panel(m,x,3.745,.042,2.66,.934,0x475357,M.window)
      if(detail)for(const d of [-1,0,1])panel(m,x+.648*d,3.745,.052,.054,.941,metal)
      if(j%4===0){
        panel(m,x,low,.047,2.657,3.151-low,0x898e91,M.shutter,[0,0,2.657,3.151-low])
        m.box(x,3.188,.192,2.814,.219,.473,metal,M.metal)
      }
      m.box(x+w/(2*n)-.265,2.597,.036,.284,5.828,.214,0xe3e1d7,M.plaster)
    }
  },5.982,0xb7b6ac,sala.huecos)
}

function marquesina({m,rect,soffit}){
  m.box(0,4.694,2.325,21.768,.283,4.723,metal,M.metal)
  m.box(0,4.724,4.689,21.906,.586,.172,0xaab7ba,M.metal)
  m.box(0,4.985,4.653,21.984,.061,.266,blanco,M.metal)
  for(let i=-21;i<=21;i++)m.box(i*.504,4.551,2.324,.022,.028,4.492,0x81949e,M.metal)
  soffit(0,2.332,21.81,4.701,4.425)
  for(const s of [-1,1]){
    const x=8.437*s
    for(const k of [-1,1])m.box(x+k*.109,2.604,2.28,.116,3.807,.218,metal,M.metal)
    m.box(x,.97,2.28,.439,.573,.329,0x768995,M.metal)
    for(const u of [-1,1]){
      const root=[x,2.896,2.28],tip=[x,4.549,2.28+u*2.176]
      m.tube(root,tip,.123,.093,metal,M.metal,6)
      m.tube([x,3.249,2.28],[x,4.501,2.28+u*1.228],.064,.057,metal,M.metal,6)
      for(let j=1;j<=4;j++)m.box(x,2.943+j*.279,2.28+u*.305*j,.201,.068,.168,metal,M.metal)
      m.box(x+u*1.53,4.514,2.28+u*1.433,1.487,.068,.128,0xf6f7ed,M.lamp)
    }
    rect(x,2.28,.4,.297,4.667)
  }
}

function alumbrado({city,m,p,y},x,v,h){
  m.box(x,h,v,1.839,.085,.261,acero,M.metal)
  m.box(x,h-.063,v,1.722,.052,.203,0xffedc4,M.lamp)
  city.fixture(p(x,v),y+h-.14,.557)
}

function aleroLocal(site){
  const {m,soffit}=site
  m.box(0,5.117,1.447,10.718,.237,2.964,metal,M.metal)
  m.box(0,5.177,2.901,10.812,.388,.166,0xb7c5c6,M.metal)
  soffit(0,1.447,10.718,2.964,4.995)
  for(const s of [-1,1]){
    const u=s*3.921
    m.box(u,2.278,.068,.207,4.583,.236,metal,M.metal)
    m.tube([u,3.349,.058],[u,5.046,2.817],.087,.083,metal,M.metal,6)
    panel(m,u,1.083,.219,2.145,1.448,0x354352,M.window)
    for(let i=0;i<6;i++)m.box(u,1.111+i*.267,.264,2.237,.074,.112,metal,M.metal)
    alumbrado(site,s*1.976,1.491,4.953)
  }
}

function graderio({m,city,p,y,a,h,rect}){
  // La pendiente de Llano Amarillo hace aflorar más gradas al sureste.
  // Los tramos ya enterrados no deben bajar al peatón bajo la plaza.
  const grada=(u,v,w,d,top)=>{
    m.box(u,(top-1.6)/2,v,w,top+1.6,d,0xb9b4a8,M.plaster)
    m.box(u,top-.026,v,w,.052,d+.006,0xdedbcf,M.marble)
    city.addStep(...p(u,v),w,d,a,y,(x,z)=>top>h(u+x,v+z)-.1?top:null)
  }
  grada(-.843,1.424,20.31,2.848,cota)
  const n=11
  for(let j=0;j<n;j++)grada(.431,3.007+j*.321,17.762,.322,cota-(j+1)*.164)
  const baranda=(x,z0,z1,t0,t1)=>{
    const point=(k,r)=>[x,t0+(t1-t0)*k+r,z0+(z1-z0)*k]
    for(const r of [.683,.917])m.tube(point(0,r),point(1,r),.039,.039,acero,M.metal,7)
    for(let j=0,n=Math.ceil((z1-z0)/1.266);j<=n;j++)m.tube(point(j/n,-.205),point(j/n,.915),.037,.037,acero,M.metal,7)
    rect(x,(z0+z1)/2,.068,z1-z0,1.6)
  }
  for(const x of [-10.982,-8.495,9.279])baranda(x,.241,2.848,cota,cota)
  baranda(9.279,2.848,6.383,cota,-1.099)
  baranda(.136,2.848,5.015,cota,-.444)
  // Rampa entre pasamanos dobles en el extremo alto de la plaza.
  const r=-10.986,s=-8.476,start=2.848,end=10.529,bottom=-.48
  m.quad([r,bottom,end],[s,bottom,end],[s,cota,start],[r,cota,start],0xb0aaa2,M.paving,[0,0,1,3],UP)
  for(const x of [r,s]){
    m.quad([x,-1,end],[x,bottom,end],[x,cota,start],[x,-1,start],0xccc6b9,M.marble)
    baranda(x,start,end,cota,bottom)
  }
  city.addStep(...p((r+s)/2,(start+end)/2),s-r,end-start,a,y,(_,v)=>
    cota+(bottom-cota)*(.5+v/(end-start)))
}

function fruteria({m,city,p,a,at,rect},u,v){
  if(!libre(city,...p(u,v),3.859,2.646,a))return
  const pino=0xc6894a
  at(u,v,0,()=>{
    for(const s of [-1,1])for(const d of [-1,1])m.post(s*1.667,-.265,.813*d,2.661,.04,acero,M.metal,6)
    for(let j=0;j<15;j++){
      const l=(j-7.5)*.251,r=l+.251,col=j%2?0x308257:0xf9eed8
      m.quad([l,2.248,1.168],[r,2.248,1.168],[r,2.829,-.153],[l,2.829,-.153],col,M.cloth)
      m.quad([l,2.829,-.153],[r,2.829,-.153],[r,2.412,-1.074],[l,2.412,-1.074],col,M.cloth)
      panel(m,(r+l)/2,2.078,1.168,.251,.17,col,M.cloth)
      m.tri([l,2.08,1.168],[(r+l)/2,1.978,1.168],[r,2.08,1.168],col,M.cloth)
    }
    m.box(0,.202,.435,3.398,.942,.858,0x815130,M.iroko)
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.546
      m.box(x,.735,.458,.516,.185,.74,pino,M.iroko)
      for(let k=0;k<4;k++)panel(m,x,.085+k*.144,.872,.509,.105,pino,M.iroko)
      for(let k=0;k<12;k++){
        const color=[0xe55c26,0x8ba52d,0xc53423,0xe4c130,0x613542,0xf79018][j]
        m.ellipsoid(x+((k%3)-1)*.165,.851+Math.floor(k/3)*.035,.74-Math.floor(k/3)*.171,
          .092,.096,.091,tint(color,.856+(k%4)*.091),M.plaster,6,3)
      }
    }
    m.box(0,1.801,-.514,2.67,.435,.047,0x265040,M.plaster)
    letters(m,'FRUTA DEL DÍA',[0,1.81,-.485],[1,0],2.436,.308,0xffecc9)
  })
  rect(u,v+.453,3.432,.866,1)
  for(const s of [-1,1])rect(u+s*1.667,v-.813,.082,.082,2.45)
}

export function* mercadoAngeles(world){
  const {city}=world,real=city.survey
  const b=real?parcela(city,386.46,-906.17,'Plaza de Abastos de Los Ángeles'):
    parcela(city,356.881,-894.407,'')
  if(!b || b.points.length!==(real?7:4))return
  b.height=6.056
  b.modelo=abastos
  const {x,z,yaw}=frente(contorno(b),0),first=city.streetProps.length
  const p=(u,v)=>offset([x,z],u,v,yaw)
  const y=city.land.base(x,z)+(real?cota:.017)
  const sala=city.abastosAngeles={x,z,a:yaw,y,p,real,puertas:real?[-5.869,5.869]:[0]}
  if(real){
    explanada(world,[x,z,yaw])
    settleGarden(city,first)
  }else forecourt(world,[x,z,yaw],aleroLocal,11,205)
  vistaBarrio(city,'Los Ángeles',{key:'MercadoAngeles',description:'Mercado de Los Ángeles · Llano Amarillo',
    access:real?p(-4.614,12.437):p(-.52,10.431),face:p(-.51,.3),pitch:real?-.067:-.176,hour:16.55})
  yield
  yield* salaAngeles(world,b,sala)
}

function explanada(world,origen){
  forecourt(world,origen,site=>{
    graderio(site)
    marquesina(site)
    for(const x of [-5.869,0,5.869])alumbrado(site,x,2.707,4.495)
    fruteria(site,-14.636,4.447)
    for(const [u,v] of [[-17.41,7.823],[-11.871,7.167],[10.49,6.694],[13.233,2.863]]){
      const o=site.tree(u,v,'tree',7.295)
      if(o)o.copa='estrecha'
    }
    site.tree(11.614,4.849,'bench',.872,-1.16)
  },26,266)
}
