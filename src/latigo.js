import { M } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { bulbs } from './portada-luces.js'
import { blanco, cartel, noche, oro, plata, rojo, rosa, taquilla, tarima } from './pista-feria.js'

const granate=0x932344,r=4.889,recta=13.056,media=recta+Math.PI*r
const coches=[0xb1283e,0x208863,0x1971b7,0xf7b02f,0x8946a3,0xf36421]

// Cada extremo es una semicircunferencia tangente a las dos rectas.
// La cadena recorre la guía a velocidad uniforme, con el enganche
// articulado en la base de cada coche.
function guia(t){
  const s=t<media?1:-1,d=t%media
  const a=Math.max(0,d-recta)/r
  return {x:s*(Math.min(d,recta)-recta/2+r*Math.sin(a)),z:-s*r*Math.cos(a),
    giro:s>0?a:a+Math.PI,a}
}

function cubierta(m,w,d){
  tarima(m,w,d,granate,rosa)
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const u=(i-2.5)*5.663
      m.post(u,.568,s*10.781,4.264,.098,granate,M.metal,6)
      m.box(u,2.371,s*10.85,.068,3.407,.068,0xff908d,M.lamp)
    }
    const a=10.947*s
    for(let i=0;i<10;i++){
      const u=(i-5)*2.903,v=u+2.903
      m.quad([u,4.761,a],[v,4.761,a],[v,6.124,0],[u,6.124,0],i%2?0xc22546:0xee4446,M.cloth)
      m.quad([u,3.908,a],[v,3.908,a],[v,4.761,a],[u,4.761,a],i%2?rojo:granate,M.cloth)
      bulbs(m,(u+v)/2,4.483,s*10.983,v-u,.377,i%2?rosa:oro,.177)
    }
    m.box(0,3.936,a,29.03,.099,.131,blanco,M.lamp)
    m.box(0,4.76,a,29.03,.088,.131,oro,M.lamp)
    const b=s*14.515
    m.tri([b,4.761,-10.947],[b,6.124,0],[b,4.761,10.947],rojo,M.cloth)
    m.box(b,4.314,0,.063,.906,21.894,granate,M.metal)
    for(const dy of [-1,1])m.box(b,4.314+.351*dy,0,.088,.097,21.894,oro,M.lamp)
    m.at(pose(b,0,0,s*Math.PI/2),()=>cartel(m,'LÁTIGO',0,4.881,0,6.275,1.339,rojo))
    cartel(m,'LÁTIGO MACARENO',0,4.851,11.078*s,15.117,1.813,0x931339)
  }
  m.box(0,.718,0,12.875,.353,8.764,granate,M.metal)
  for(const s of [-1,1])m.post(s*6.418,.601,0,.29,4.382,granate,M.metal,24)
  m.box(0,.911,0,12.87,.102,8.579,plata,M.metal)
  for(const s of [-1,1])m.post(s*6.418,.917,0,.051,4.289,plata,M.metal,24)
}

function cercha(m,u,s){
  const v=i=>s*i*1.086
  const alto=i=>5.941-i*.129
  const barra=(a,b)=>m.tube(a,b,.043,.043,plata,M.metal,4,false)
  barra([u,alto(0),0],[u,alto(10),v(10)])
  barra([u,4.306,0],[u,4.306,v(10)])
  for(let i=0;i<10;i++){
    barra([u,alto(i),v(i)],[u,4.306,v(i+1)])
    if(i%2===0)barra([u,alto(i),v(i)],[u,4.306,v(i)])
  }
}

function barandilla(m,l){
  const n=Math.round(l/1.948),paso=l/n
  m.box(0,1.63,0,l,.067,.067,plata,M.chrome)
  m.box(0,.844,0,l,.064,.052,plata,M.metal)
  for(let i=0;i<n;i++){
    const u=(i-n/2)*paso
    if(i%2===0)m.post(u,.586,0,1.067,.041,plata,M.metal,5)
    const punto=j=>[u+paso*.5*(1-Math.cos(Math.PI*j/8)),.78+.655*Math.sin(Math.PI*j/8),0]
    for(let j=0;j<8;j++)m.tube(punto(j),punto(j+1),.027,.027,plata,M.chrome,4,false)
  }
}

function detalle(m,w,d){
  taquilla(m,11.971,9.171,-.062,rojo,oro)
  for(const s of [-1,1]){
    const a=10.426*s,b=13.98*s
    m.at(pose(0,0,a),()=>barandilla(m,27.96))
    m.at(pose(b,0,0,Math.PI/2),()=>barandilla(m,20.852))
    for(let i=0;i<6;i++)cercha(m,(i-2.5)*5.663,s)
    for(let j=0;j<3;j++){
      const v=s*(1.71+3.173*j)
      m.box(0,4.207,v,28.76,.083,.176,plata,M.metal)
      for(let k=0;k<8;k++)m.box((k-3.5)*3.553,4.128,v,2.571,.109,.582,j===2?rosa:blanco,M.lamp)
    }
    for(let i=0;i<13;i++)bulbs(m,(i-6)*.972,.767,s*4.388,.928,.224,i%2?oro:rosa)
  }
  for(const signo of [-1,1]){
    const y=.604
    m.box(0,y,-r*signo,recta,.034,.207,noche,M.metal)
    const p=(a,rad)=>[signo*(recta/2+rad*Math.sin(a)),y,-signo*rad*Math.cos(a)]
    for(let i=0;i<28;i++){
      const a=i*Math.PI/28,b=a+Math.PI/28
      m.quad(p(a,r-.103),p(b,r-.103),p(b,r+.103),p(a,r+.103),noche,M.metal)
    }
  }
}

function cesta(m,c){
  m.post(0,-.139,1.016,.329,.123,noche,M.metal,6)
  m.box(0,.081,.651,.406,.099,1.054,plata,M.metal)
  m.post(0,.068,0,.235,1.073,noche,M.rubber,14)
  m.post(0,.286,0,.11,1.01,plata,M.metal,14)
  m.box(0,.527,.218,1.516,.394,.898,c,M.metal)
  m.box(0,.732,.233,1.438,.097,.817,0x603143,M.cloth)
  for(let i=0;i<10;i++){
    const a=(i-5)*TAU/14,b=a+TAU/14
    const p=(t,r,h)=>[r*Math.sin(t),h,r*Math.cos(t)]
    m.quad(p(a,.997,.327),p(b,.997,.327),p(b,1.04,1.365),p(a,1.04,1.365),c,M.metal)
    m.quad(p(a,1.041,1.391),p(b,1.041,1.391),p(b,1.038,1.299),p(a,1.038,1.299),oro,M.lamp)
    m.tube(p(a,.999,1.419),p(b,.999,1.419),.038,.038,plata,M.chrome,4,false)
  }
  m.box(0,.894,-.529,1.611,.067,.071,plata,M.metal)
  for(const s of [-1,1])m.box(s*.805,.667,-.529,.067,.512,.073,plata,M.metal)
}

// El giro brusco aparece al pasar del arco a la recta. La articulación
// vuelve a la posición inicial antes de cada tangencia, sin saltos.
function* moviles(matriz,parte){
  const carro=i=>t=>{
    const d=(i/12+t/11.38)%1*media*2
    const {x,z,giro,a}=guia(d)
    const yaw=giro-.552+1.439*Math.sin(a)**2
    const [u,v]=offset([x,z],0,-1.016,yaw)
    return matriz(u,.681,v,yaw)
  }
  for(const [i,c] of coches.entries()){
    parte(m=>cesta(m,c),128,carro(i),carro(i+6))
    yield
  }
}

export const latigo={ancho:29.4,fondo:22.58,alto:6.16,alcance:344,estructura:cubierta,detalle,moviles}
