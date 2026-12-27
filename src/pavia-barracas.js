import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { along, distance, offset, pose } from './math.js'
import { M, UP } from './mesh.js'
import { expositor, reparto } from './pavia-venta.js'

const gris=0x535454,aluminio=0xc0c1ba,cal=0xfffaeb,oscuro=0x313236,azul=0x1c6082
const persianas=[0x963c37,0x86413e,0xb52e2d,0xad6c5e,0x96736b]
const lona=[0x328c84,0x51a39e,0x267d77,0x4f9992]

// 7073801WF4777S y 7073701WF4777S. Los dos pabellones no son paralelos.
// Cada lado lleva sus números desde el primer extremo hacia el segundo.
const norte=[
  [3.154,-15.009,33,8],[3.996,16.046,25],[6.463,18.225,48],[10.193,18.258,47],
  [12.583,16.158,46,10],[12.245,-14.526,36],[9.333,-17.305,35],[5.789,-17.413,34]
]
const sur=[
  [-4.427,14.787,20,8],[-3.235,-14.453,12],[-5.961,-17.592,11],[-9.655,-17.719,10],
  [-12.023,-15.086,9,10],[-13.209,15.202,23],[-10.911,18.236,22],[-7.214,18.354,21]
]

function toldo(m,ancho,y,n,abre){
  const w=ancho+.213,r=w*.5,c=lona[n%4],d=abre?1.373+n%3*.156:.377,h=y-(abre?.487:.108)
  for(const s of [-1,1]){
    const x=s*(r-.074)
    m.tube([x,y-.353,.058],[x,h-.04,d-.044],.026,.028,aluminio,M.metal,4,false)
    if(abre)m.tube([x,y-.313,.061],[x,h-.039,d*.514],.023,.022,aluminio,M.metal,4,false)
  }
  m.quad([-r,h,d],[r,h,d],[r,y,.038],[-r,y,.038],c,M.cloth)
  m.box(0,y+.021,.094,w,.072,.135,aluminio,M.metal)
  const punto=(j,v=0)=>[w*(j/24-.5),h-.195-.032*Math.sin(Math.PI*j/2)+v,d]
  for(let i=0;i<24;i++){
    const a=punto(i),b=punto(i+1)
    m.quad(a,b,[b[0],h+.01,d],[a[0],h+.01,d],c,M.cloth)
    if(abre)m.quad(punto(i,-.019),punto(i+1,-.019),b,a,cal,M.cloth)
  }
}

function rotulo(m,n,r,h){
  const mar=n===45 || n===46 || n===47
  m.box(0,h+.297,.047,2*r,.67,.118,mar?azul:cal,M.metal)
  letters(m,mar?'PESCADERÍA':'FRUTAS Y VERDURAS',[0,h+.421,.119],[1,0],2*r-.347,.44,mar?cal:oscuro)
  letters(m,mar?'EL FARO':'LA TITA',[0,h+.148,.12],[1,0],2*r-.633,.319,mar?0x9fe5e8:0xaa3829)
  for(const s of [-1,1]){
    const x=s*(r-.193)
    if(mar){
      m.ellipsoid(x,h+.311,.118,.123,.064,.023,cal,M.metal,6,3)
      m.tri([x,h+.31,.126],[x+s*.149,h+.223,.128],[x+s*.149,h+.399,.128],cal,M.metal)
    }else{
      m.ellipsoid(x,h+.315,.114,.111,.111,.036,0xe68c24,M.plaster,7,3)
      m.tri([x,h+.4,.128],[x+s*.124,h+.446,.128],[x+s*.106,h+.525,.128],0x368039,M.cloth)
    }
  }
}

function barraca(site,detalle,u,v,giro,w,n,arriba,desnivel){
  const {m,h,rect}=site,tipo=reparto(n),y=h(u,v)
  const r=w*.5,d=Math.min(r-.292,1.538),top=arriba-y,alto=Math.min(2.626,top-.537)
  // Los testeros conservan el chaflán a ambos lados de la persiana.
  m.at(pose(u,y,v,giro),()=>{
    for(const s of [-1,1]){
      const x=(r+d)*s*.5
      paño(m,x,(top-.602)*.5,0,r-d,top+.602,gris)
      paño(m,x,.149,.007,r-d,.308,0x64625f,M.granito)
      paño(m,s*d,alto*.463,.018,.05,alto*1.135,aluminio,M.metal)
    }
    m.quad([-r,alto,.004],[r,alto,.004],[r,top+desnivel,.004],[-r,top-desnivel,.004],gris,M.plaster)
    const placa=(d+r)*.5
    paño(m,placa,alto-.179,.032,.279,.283,cal,M.porcelain)
    paño(m,placa,alto-.082,.045,.214,.017,0x954541,M.plaster)
    letters(m,String(n),[placa,alto-.193,.047],[1,0],.246,.239,oscuro)
    paño(m,0,alto+.141,.03,.379,.131,aluminio,M.shutter)
    if(tipo){
      const pan=tipo==='ropa'?M.showcase:M.grocers
      paño(m,0,alto*.5-.101,-1.356,2*d,alto+.315,0xb7b5af,pan,
        [.086,tipo==='pescado'?.251:.501,.947,tipo==='pescado'?.494:.743])
      for(const s of [-1,1])m.quad([s*d,-.179,0],[s*d,-.179,-1.357],[s*d,alto,-1.357],[s*d,alto,0],
        0xd7d1c1,M.tile)
      m.floor(0,.068,-.66,2*d,1.391,aluminio,M.tile)
      m.floor(0,alto,-.662,2*d,1.391,gris,M.metal)
      m.box(0,alto-.084,-.429,d*1.625,.058,.093,0xffe6bc,M.lamp)
      const posicion=offset([u,v],0,.447,giro)
      rect(...posicion,2*d+.074,.878,1.35,giro)
      detalle.push({u,v,y,giro,w:d*2,n,tipo})
    }else{
      // El perfil ondulado del cierre corre de arriba abajo.
      m.quad([d,-.372,.012],[d,alto,.012],[-d,alto,.012],[-d,-.372,.012],
        persianas[n%5],M.shutter,[0,0,1,2.52*d],[0,0,1])
      paño(m,0,1.023,.037,2*d,.036,0x664a43,M.metal)
      paño(m,0,.076,.037,2*d,.044,0x655955,M.metal)
    }
    toldo(m,d*2,top-.22,n,tipo)
    if(n>=45)rotulo(m,n,r,top+.147)
  })
}

export function pabellon(site,detalle,positivo){
  const {m,city,p}=site
  const contorno=positivo?norte:sur
  const plano=contorno.map(([u,v])=>[u,v])
  const centro=positivo?8.23:-8.065
  const altura=v=>city.survey?positivo?3.871-v*.012:3.573:3.611-v*.061
  city.solidShape(plano.map(([u,v])=>p(u,v)),3.78)
  const alero=([u,v],dy=0)=>[u+Math.sign(u-centro)*.221,altura(v)+dy,v+Math.sign(v)*.209]
  for(const [i,l] of contorno.entries()){
    const b=contorno[(i+1)%contorno.length],n=l[3]||1
    const giro=Math.atan2(b[1]-l[1],b[0]-l[0]),w=distance(l,b)/n
    const desnivel=(altura(b[1])-altura(l[1]))/(2*n)
    for(let k=0;k<n;k++){
      const [u,v]=along(l,b,(k+.5)/n)
      const numero=l[2]-k
      barraca(site,detalle,u,v,giro,w,numero<1?numero+24:numero,altura(v),desnivel)
    }
    const a=alero(l),d=alero(b)
    m.quad([l[0],altura(l[1]),l[1]],[b[0],altura(b[1]),b[1]],d,a,gris,M.metal)
    m.quad(a,d,alero(b,.172),alero(l,.172),aluminio,M.metal)
    m.tri(alero(l,.172),alero(b,.172),[centro,altura(0)+.262,0],0xaaa79d,M.granito,UP)
    if(i===1 || i===3 || i===5 || i===7)m.post(l[0],-.419,l[1],altura(l[1])+.471,.067,aluminio,M.metal,6)
  }
  for(const v of [-10.37,-3.36,5.931]){
    const y=altura(v)+.604
    m.box(centro,y,v,1.015,.773,.656,0xd4d3c8,M.metal)
    m.floor(centro,y+.399,v,.73,.583,0x636661,M.rejilla)
  }
}

export function puestoPavia({m,city,p,y,a},{u,v,y:base,giro,w,n,tipo}){
  m.at(pose(u,base,v,giro),()=>expositor(m,w,n,tipo))
  if(tipo==='ropa' || n===45 || n===47)return
  const [x,z]=p(...offset([u,v],n%2?.334:-.343,-.563,giro))
  city.vendors.push({x,z,y:y+base+.068,yaw:a+giro+Math.PI,style:1+n%7,phase:n,gait:0,speed:0})
}
