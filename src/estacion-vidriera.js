import { aro, esfera, flor, hierro, oscuro, pletina, rombo, verde } from './estacion-forja.js'
import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { panel } from './viviendas.js'

export const bay=8.265,beam=11.286,rise=5.071
export const vuelo=3.092,libre=4.437
const vidrio=6.371,ancho=vidrio*2/3,base=5.356
const piedra=0xf0d4ae,caliza=0xcfad8c,ladrillo=0xffd18c,barro=0xbd6e4b
const cumbrera=u=>beam+rise*(1-Math.abs(u)/bay)

function porton(m,x,interior){
  const radio=1.207,arranque=2.946
  const p=(j,r,z)=>[x+r*Math.cos(j*Math.PI/16),arranque+r*Math.sin(j*Math.PI/16),z]
  panel(m,x,.014,.036,2*radio,arranque,interior?0x758277:0x39464b,M.window)
  for(let i=0;i<16;i++){
    m.tri([x,arranque,.038],p(i,radio,.038),p(i+1,radio,.038),interior?0xa4b2ac:0x526372,M.window)
    for(const [r,g,z,c] of [[radio-.062,.118,.123,hierro],[radio+.055,.118,.086,interior?ladrillo:barro]])
      m.quad(p(i,r,z),p(i,r+g,z),p(i+1,r+g,z),p(i+1,r,z),c,M.plaster)
    m.quad(p(i,radio-.062,.017),p(i,radio-.062,.123),p(i+1,radio-.062,.123),p(i+1,radio-.062,.017),oscuro,M.metal)
  }
  for(const s of [-1,1]){
    m.box(x+s*radio,arranque/2,.081,.109,arranque,.141,hierro,M.metal)
    for(let i=0;i<6;i++)panel(m,x+s*(radio+.164),.65+i*.368,.019,.204,.085,0x35694c)
  }
  for(const y of [1.029,1.257,2.597,arranque])m.box(x,y,.111,radio*2,.087,.101,hierro,M.metal)
  // Cuatro hojas con zócalo de chapa y dos calles de vidrio en cada hoja.
  for(let j=-4;j<=4;j++){
    const u=j*radio/4,h=arranque+Math.sqrt(radio*radio-u*u)
    const b=j%2?1.043:.013
    m.box(x+u,(b+h)/2,.107,j%2?.039:.078,h-b,.079,verde,M.metal)
    if(j>=4)continue
    const l=x+u+radio/8
    for(const y of [1.152,2.768])aro(m,l,y,.139,.108,.023,hierro,8)
    if(Math.abs(l-x)<1.07)flor(m,l,3.187,.144,.139,hierro)
    if(j%2)continue
    panel(m,x+u+radio/4,.005,.081,radio/2,1.035,hierro,M.metal)
    panel(m,x+u+radio/4,.114,.117,.434,.793,verde,M.metal)
    panel(m,x+u+radio/4,.167,.121,.343,.691,hierro,M.metal)
  }
  for(const s of [-1,1])m.box(x+s*.083,1.227,.183,.035,.311,.046,0xe2b769,M.metal)
}

function bajos(m,interior){
  panel(m,0,-.477,0,2*vidrio,base+.477,ladrillo,M.buffBrick,[0,0,4.412,2.145])
  panel(m,0,-.445,.012,2*vidrio,.937,piedra,M.ashlar,[0,0,3.98,.271])
  for(let i=0;i<6;i++)panel(m,0,.652+i*.368,.014,2*vidrio,.089,barro)
  for(const h of [2.927,4.541,5.121])panel(m,0,h-.101,.021,2*vidrio,.202,hierro,M.metal)
  for(const x of [-vidrio,-ancho/2,ancho/2,vidrio]){
    m.box(x,2.545,.083,.167,5.683,.186,hierro,M.metal)
    for(const s of [-1,1])if(Math.abs(x+s*.511)<vidrio){
      for(let j=0;j<3;j++)panel(m,x+s*.494,3.486+j*.173,.016,.111,.063,0x2d684f)
    }
  }
  for(let j=-1;j<=1;j++)porton(m,j*ancho,interior)
  if(interior){
    m.box(0,4.598,.184,3.052,.473,.178,oscuro,M.metal)
    letters(m,interior,[0,4.587,.281],[1,0],2.65,.421,0xfff0cf)
  }else{
    panel(m,1.559,2.599,.075,.285,.266,hierro)
    letters(m,'6',[1.559,2.73,.085],[1,0],.197,.253,piedra)
  }
}

// En la calle la cortina se dibuja en la pasada transparente. Se ve el
// segundo piñón a través del salón. El interior independiente tiene su
// propio fondo luminoso y los dos letreros de salida.
export function cristales(m,interior=false){
  const c=interior?0xb7d3dd:0x68869e,mat=interior?M.window:M.balustrade
  const y=beam-.094
  panel(m,0,base,-.016,2*vidrio,y-base,c,mat)
  m.tri([-vidrio,y,-.016],[vidrio,y,-.016],[0,y+rise*vidrio/bay,-.016],c,mat)
}

function arco(m){
  const y=8.239,r=6.037
  const p=(a,d,z)=>[d*Math.cos(a),y+d*Math.sin(a),z]
  for(let i=0;i<72;i++){
    const a=i*Math.PI/72,b=(i+1)*Math.PI/72
    m.quad(p(a,r,.098),p(a,r+.306,.098),p(b,r+.306,.098),p(b,r,.098),verde,M.metal)
    m.quad(p(a,r,.098),p(b,r,.098),p(b,r,-.12),p(a,r,-.12),oscuro,M.metal)
    const [x,h]=p((a+b)*.5,r+.15,0)
    rombo(m,x,h,.114,.111,0x462e2a)
  }
  for(const s of [-1,1]){
    m.box(s*(r+.166),(base+y)/2,.04,.304,y-base,.18,verde,M.metal)
    for(let i=0;i<11;i++)rombo(m,s*(r+.165),base+.135+i*.263,.143,.111,0x462e2a)
  }
  // Tres tramos de ocho paños separados por dos montantes de celosía.
  for(let j=-11;j<=11;j++){
    const x=j*vidrio/12,h=beam-.094+rise*(vidrio-Math.abs(x))/bay
    if(Math.abs(j)===4)m.box(x,(base+h)/2,.14,.133,h-base,.245,hierro,M.metal)
    else panel(m,x,base,.04,.048,h-base,hierro,M.metal)
  }
  for(const h of [base,7.094,8.925,10.741,12.493,14.299]){
    const w=2*(vidrio-Math.max(0,h-beam+.094)*bay/rise)
    m.box(0,h,.049,w,.092,.101,hierro,M.metal)
  }
  for(let i=-12;i<12;i++){
    const x=(i+.5)*vidrio/12
    aro(m,x,base-.299,.113,.243,.03,oscuro,10)
    flor(m,x,base-.299,.12,.207,oscuro)
  }
}

// El zócalo de cada montante sobresale junto a las esquinas de la sala.
// Los dos lados comparten el perfil de la vidriera y su límite a pie.
const eje=(bay+vidrio)/2,anchoPie=bay-vidrio+.158,fondoPie=.718
export function piesVidriera(sala,lado){
  for(const s of [-1,1])sala.block(s*eje,lado*(sala.d-.069),anchoPie,fondoPie,2.117)
}

function montante(m,s,interior){
  const w=bay-vidrio,x=eje*s
  m.box(x,5.531,.052,w,12.213,.467,verde,M.metal)
  m.box(x,.446,.09,anchoPie,2.337,.558,caliza,M.ashlar)
  for(const [h,a,g,c] of [[1.428,.193,fondoPie,piedra],[1.711,.341,.615,hierro],
    [2.044,.161,.673,verde],[11.051,.174,.688,hierro],[11.372,.345,.75,verde],[11.718,.231,.916,hierro]])
    m.box(x,h,.069,w+g*.39,a,g,c,M.metal)
  for(const u of [-.79,.79])panel(m,x+u,2.117,.295,.06,8.928,hierro)
  for(const h of [3.576,6.551,9.534]){
    panel(m,x,h-1.041,.293,.948,2.082,barro)
    for(const j of [-1,1])for(const k of [-1,1])
      panel(m,x+k*.207,h+j*.49-.423,.306,.367,.846,0xd78e68)
    rombo(m,x,h,.313,.283,interior?0x9f653a:oscuro)
    flor(m,x,h,.316,.196,piedra)
  }
  for(const h of [2.28,5.073,8.048,10.751]){
    panel(m,x,h-.161,.305,.904,.326,barro)
    flor(m,x,h,.321,.169,piedra)
  }
  if(interior)return
  m.tube([x,12.462,-.171],[x,12.462,.239],.679,.679,hierro,M.metal,20)
  aro(m,x,12.462,.244,.572,.119,verde,20)
  aro(m,x,12.462,.255,.351,.054,verde,16)
  for(const k of [-1,1])flor(m,x+.456*k,12.104,.263,.335,verde)
  m.post(x,13.053,.052,.77,.142,hierro,M.metal,8,.014)
  m.ellipsoid(x,13.392,.052,.112,.128,.112,verde,M.metal,8,4)
}

function fronton(m,interior){
  for(const s of [-1,1]){
    const p=(x,z)=>[s*x,cumbrera(x),z]
    const q=(x,z)=>[s*x,beam-.094+rise*(vidrio-x)/bay,z]
    m.quad(q(0,.071),q(vidrio,.071),p(vidrio,.071),p(0,.071),interior?barro:verde,M.metal,undefined,[0,0,1])
    for(const [a,b,g] of [[p(0,.149),p(vidrio,.149),.127],[q(0,.13),q(vidrio,.13),.089]])
      m.tube(a,b,g,g,hierro,M.metal,5)
    for(let i=0;i<6;i++){
      const x=vidrio*i/6
      m.box(s*x,cumbrera(x)-.626,.127,.106,1.252,.158,hierro,M.metal)
      flor(m,s*(x+.513),cumbrera(x+.513)-.617,.096,.382,interior?hierro:0x858860)
    }
    if(!interior)for(let i=1;i<=16;i++){
      const x=vidrio*i/16
      m.post(s*x,cumbrera(x)+.095,.123,.261,.048,verde,M.metal,5,.021)
    }
    montante(m,s,interior)
  }
  if(!interior){
    m.box(0,16.547,.123,1.086,.837,.514,hierro,M.metal)
    m.ellipsoid(0,16.956,.107,.416,.358,.264,verde,M.metal,10,5)
    flor(m,0,16.579,.412,.447,verde)
    m.post(0,17.274,.101,1.227,.039,oscuro,M.metal,5,.013)
  }
}

export function glassHall(m,exit){
  bajos(m,exit)
  if(exit)cristales(m,true)
  arco(m)
  fronton(m,exit)
  esfera(m,!!exit)
}

export function marquesina(m){
  const w=2*bay-.184,h=libre+.265,d=vuelo
  m.box(0,h,d,w,.221,.106,hierro,M.metal)
  const p=(u,v)=>[u,h+.063+.204*(1-v/d),v]
  m.quad(p(-w/2,d),p(w/2,d),p(w/2,0),p(-w/2,0),0xe2e1d4,M.window)
  for(let j=-12;j<=12;j++){
    const x=w*j/24
    m.tube(p(x,d),p(x,0),.035,.035,hierro,M.metal,4,false)
    if(j%4===0){
      m.tube([x,h+.067,d-.044],[x,h+.067,d+.094],.203,.203,verde,M.metal,10)
      flor(m,x,h+.078,d+.101,.161,hierro)
    }
  }
  for(const x of [-vidrio-.39,-ancho/2,ancho/2,vidrio+.39]){
    m.box(x,h-.087,d/2,.123,.165,d,hierro,M.metal)
    m.at(pose(x,0,0,Math.PI/2),()=>{
      pletina(m,0,h-1.326,1.953,h-.133,.027,.112,oscuro)
      for(let i=0;i<3;i++){
        const r=.281-.068*i
        aro(m,.366+i*.481,h-.169-r,.023,r,.046,hierro)
        flor(m,.366+i*.481,h-.169-r,.03,r*.891,verde)
      }
    })
  }
}
