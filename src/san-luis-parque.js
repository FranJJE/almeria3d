import { forecourt } from './forecourt.js'
import { hormiguita } from './hormiguita.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { paving, ribbon, settleGarden, surface, walkway } from './suelo.js'
import { vistaBarrio } from './vistas-barrio.js'

const giro=.366,eje=(u,v)=>offset([-814.11,255.32],u,v,giro)
const piedra=0xceb08c,cal=0xf5ebd6,marfil=0xe6d4b8,hierro=0x3d4744
const talud=-29.316

// En la terraza de San Luis hay dos vías peatonales a distinta altura.
// Los rellanos enlazan con ambas sin tapar la calzada que baja al puerto.
function escalinata(site,u,ancho){
  const {m,h,p,a,city,y,rect}=site
  const n=19,paso=.426,alto=-3.825,bajo=alto+n*paso
  walkway(site,[[u,-7.137],[u,alto+.002]],ancho,marfil,M.paving,.067)
  walkway(site,[[u,bajo-.002],[u,7.976]],ancho,marfil,M.paving,.067)
  const cotas=[]
  for(let i=0;i<n;i++){
    const v=alto+i*paso
    const nivel=Math.max(h(u-ancho/2,v),h(u,v),h(u+ancho/2,v))+.042
    m.box(u,nivel-.214,v+paso/2,ancho,.428,paso+.01,i%3?marfil:0xd9c4a4,M.ashlar)
    m.box(u,nivel-.027,v+paso,ancho+.022,.062,.047,cal,M.marble)
    city.addStep(...p(u,v+paso/2),ancho,paso+.002,a,y+nivel)
    cotas.push(nivel)
  }
  for(const s of [-1,1]){
    const x=u+s*(ancho/2-.157)
    const punto=(i,t)=>[x,cotas[i]+t,alto+(i+.473)*paso]
    for(let i=0;i<n;i+=3){
      m.box(...punto(i,.441),.049,.921,.051,hierro,M.metal)
      m.post(...punto(i,0),.079,.115,hierro,M.metal,7)
      if(i+3<n)for(const t of [.43,.91])
        m.tube(punto(i,t),punto(i+3,t),.036,.036,hierro,M.metal,7)
    }
    rect(x,(alto+bajo)/2,.077,bajo-alto,1.034)
  }
}

function jardin(site,l,r){
  const {m,h,tree,rng,rect}=site
  const a=-2.704,b=3.588
  const caja=[[l,a],[r,a],[r,b],[l,b]]
  paving(site,caja,0x809447,M.grass,.081,2.822,[],1.496)
  surface(site,caja,.081)
  ribbon(site,caja,.249,piedra,M.ashlar,-.019,true,.188)
  const n=Math.max(1,Math.floor((r-l)/6.878))
  for(let i=0;i<n;i++){
    const x=l+(i+.5)*(r-l)/n,v=a+1.23+rng()*1.424
    const o=tree(x,v,i%3===1?'palm':'tree',9.842+rng()*3.876)
    if(o?.type==='tree')o.copa='extendida'
    const z=b-1.071
    for(let j=-2;j<=2;j++){
      const u=x+j*.788
      if(u<l+.41 || u>r-.41)continue
      m.ellipsoid(u,h(u,z)+.706,z,.542,.471+rng()*.196,.657,j%2?0x64843a:0x507138,M.grass,6,3)
      if(j%2)m.ellipsoid(u,h(u,z)+1.081,z+.164,.339,.157,.265,i%2?0xdf4b77:0xf2ba5d,M.plaster,6,3)
    }
  }
  for(const v of [-2.309,2.97]){
    const base=[[l,v],[r,v]]
    ribbon(site,base,.461,piedra,M.ashlar,-.154,false,.675)
    ribbon(site,base,.537,marfil,M.marble,.48,false,.149)
    rect((l+r)*.5,v,r-l,.489,.657)
  }
}

function andenes(site,origen,l,r,porche){
  const {p,city,rng,tree}=site
  for(const [v,w] of [[-5.556,3.588],[5.332,3.653]]){
    const fin=r<554?r:v<0?522.18:566.625
    const tramo=[[l-origen,v],[fin-origen,v]]
    walkway(site,tramo,w,0xe3c7a6,M.paving,.049)
    for(const s of [-1,1]){
      const z=v+s*(w/2-.218)
      ribbon(site,[[l-origen,z],[fin-origen,z]],.182,0x90614b,M.brick,.068)
    }
  }
  if(r>554){
    // Junto a la terraza el paseo gira con la calzada superior.
    const tramo=[[522.18,-34.872],[537.028,-33.259],[540.597,-32.527],[546.427,-32.527]]
    walkway(site,tramo.map(([u,v])=>[u-origen,v-talud]),1.47,0xe3c7a6,M.paving,.049)
  }
  for(const [u,v] of [[466.448,-36.96],[482.32,-37.075]]){
    if(u<l || u>r)continue
    porche(site,u-origen,v-talud,-1,rng)
  }
  for(let t=l+3.121;t<r;t+=16.634){
    const x=t-origen
    if([395.483,443.74,503.539].some(u=>Math.abs(u-t)<4.733))continue
    if(!city.objectAt(...p(x,7.176),1.439))tree(x,7.176,'lamp',4.329)
  }
}

export function* sanLuis(world,porche){
  const {city}=world
  const tramos=[
    [390.984,441.218,[[398.673,439.653]],null],
    [441.218,488.175,[[447.128,487.572]],[443.74,3.628]],
    [488.175,554.13,[[489.321,499.128],[507.807,545.812]],[503.539,4.369]]
  ]
  for(const [l,r,jardines,escalera] of tramos){
    const centro=(l+r)/2,inicio=city.streetProps.length
    const zona=forecourt(world,[...eje(centro,talud),giro],site=>{
      andenes(site,centro,l,r,porche)
      for(const [a,b] of jardines)jardin(site,a-centro,b-centro)
      if(escalera)escalinata(site,escalera[0]-centro,escalera[1])
    },(r-l)/2+12,248)
    settleGarden(city,inicio)
    if(escalera?.[0]===503.539){
      const p=(u,v)=>zona.p(escalera[0]-centro+u,v)
      const vista={key:'SanLuis',description:'Escalinata del paseo de San Luis',
        nombres:['Paseo de San Luis','Parque de San Luis','Escalera de San Luis'],
        access:p(-.676,6.25),face:p(.18,-6.774),pitch:-.14,hour:15.432}
      connectStreet(city,vista,p(0,12.76),p(0,6.65))
      vistaBarrio(city,'Casco histórico',vista)
    }
    yield
  }
  hormiguita(world,[...eje(551.06,-29.644),giro])
  yield
}
