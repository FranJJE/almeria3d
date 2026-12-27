import { planta } from './accesos-mercado.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { cafePair, table } from './merenderos.js'
import { M, tint } from './mesh.js'
import { connectStreet } from './paseos.js'
import { cartelPuesto, jamones } from './puestos-mercado.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const carbon=0x323234,aluminio=0xc0c3c4,blanco=0xf6f6f2
const roble=0xd49d64,dorado=0xcd9558
const carne=[0xb94045,0xdc847d,0xc55d5c,0xa53838,0xe68874,0xf5c1a8]

function botellas(m,cantidad,x,y,z){
  const tonos=[0x4d5533,0x762832,0x98652d,0x21342e]
  for(let i=0;i<cantidad;i++){
    const u=x+.154*i,c=tonos[i%4]
    m.post(u,y,z,.262,.064,c,M.metal,6,.053)
    m.post(u,y+.257,z,.092,.028,c,M.metal,5)
    paño(m,u,y+.132,z+.062,.088,.103,i%3?blanco:dorado)
  }
}

// Las aristas de la urna dejan ver la mercancía y las bandejas en ambos
// motores, también cuando el material de vidrio se dibuja como opaco.
function vitrina(m,w,k){
  const r=w*.5,reflejo=0xe8eced,amarillo=k===1
  m.box(0,.372,1.187,w,.67,.992,0x858688,M.metal,false)
  m.box(0,.074,1.188,w-.11,.141,.922,carbon,M.metal,false)
  m.box(0,.661,1.178,w+.06,.117,1.053,aluminio,M.chrome)
  m.box(0,1.382,.847,w,.085,.391,aluminio,M.metal)
  m.box(0,1.33,.943,w-.097,.037,.154,amarillo?0xffefcf:0xf9b2b4,M.lamp)
  for(let i=0;i<8;i++){
    const x=(i-3.5)*w/8,c=amarillo?0xe9b760:carne[(k+i)%6]
    m.box(x,.757,1.194,w/8-.027,.136,.819,blanco,M.plaster,false)
    for(const s of [-1,1])m.ellipsoid(x,.848,1.201+.191*s,w*.048,.084,.173,tint(c,s>0?.924:1.034),M.plaster,5,3)
    if(i%2===1){
      paño(m,x,.938,1.59,.316,.172,0x48433f,M.metal)
      letters(m,String(8+i)+',50',[x,.938,1.6],[1,0],.273,.156,blanco)
    }
  }
  for(const x of [-r,0,r]){
    const p=[[.659,1.722],[.92,1.724],[1.293,1.54],[1.388,1.015]]
    for(let i=1;i<p.length;i++)m.tube([x,...p[i-1]],[x,...p[i]],.022,.022,reflejo,M.metal,4,false)
  }
  m.box(0,.985,1.712,w,.016,.029,reflejo,M.metal)
  m.box(0,1.277,1.538,w,.028,.029,aluminio,M.metal)
}

function encimera(m,w){
  m.box(0,.534,1.23,w,1.057,.921,carbon,M.metal,false)
  m.box(0,.992,1.23,w+.079,.169,1.034,roble,M.iroko)
  m.box(0,.392,1.737,w-.219,.582,.098,roble,M.iroko)
  m.box(0,.716,1.72,w-.248,.041,.086,0xffddb4,M.lamp)
  m.box(-1.882,1.352,1.071,.921,.533,.521,aluminio,M.chrome)
  m.box(-1.882,1.369,1.338,.82,.22,.077,carbon,M.metal)
  for(const x of [-2.121,-1.827,-1.574]){
    m.post(x,1.094,1.444,.149,.069,blanco,M.porcelain,7,.093)
    m.post(x,1.235,1.444,.011,.078,0x6c3e2e,M.plaster,7)
  }
  botellas(m,6,1.345,1.075,1.071)
  paño(m,.474,1.362,1.465,.897,.574,carbon)
  for(const [j,t] of ['CAFÉ','TOSTADAS','TAPAS'].entries())letters(m,t,[.474,1.529-.166*j,1.479],[1,0],.726,.17,blanco)
}

function pasteleria(m,w){
  const cacao=0x663827,vainilla=0xf5dfb9
  m.box(0,.438,1.214,w,.875,.929,0x86594a,M.iroko,false)
  m.box(0,.893,1.216,w+.062,.104,1.059,vainilla,M.marble)
  for(let i=0;i<6;i++){
    const x=(i-2.5)*w/6
    m.box(x,.973,1.222,.929,.049,.831,0xf5ecdc,M.porcelain)
    if(i<2){
      m.post(x,.995,1.227,.183,.344,i?cacao:vainilla,M.plaster,12)
      m.post(x,1.168,1.227,.038,.349,i?0x512c1b:0xd08b4c,M.plaster,12)
      for(let j=0;j<7;j++)m.ellipsoid(x+.254*Math.cos(j*.897),1.221,1.227+.254*Math.sin(j*.897),.042,.059,.047,i?0xcb473f:blanco,M.plaster,5,3)
      continue
    }
    for(let k=-1;k<=1;k++)for(const d of [-1,1]){
      const u=x+d*.212,v=1.228+k*.245
      if(i<4){
        for(let l=-1;l<=1;l++)m.ellipsoid(u+.117*l,1.069,v+.063*l*l,.089,l?.061:.096,.095,l?0xd29349:0xd89142,M.plaster,6,3)
      }else{
        m.ellipsoid(u,1.064,v,.183,.076,.067,0xce914b,M.plaster,7,3)
        m.ellipsoid(u,1.115,v,.17,.036,.055,i===5?cacao:0xe9a1a0,M.plaster,7,3)
      }
    }
  }
  for(const s of [-1,0,1])m.box(s*(w/2-.066),1.222,1.699,.032,.619,.032,aluminio,M.chrome)
  m.box(0,1.519,1.247,w,.055,.953,carbon,M.metal)
  m.box(0,1.475,1.608,w-.164,.048,.053,0xffedcb,M.lamp)
  for(const [i,t] of ['B A K O','PASTRY'].entries())letters(m,t,[0,.581-i*.242,1.687],[1,0],2.42,i?.208:.492,vainilla)
  cartelPuesto(m,2.139,1.745,44,'PASTELERÍA','BAKO PASTRY')
}

const gremios=['CARNICERÍA','QUESOS','CHARCUTERÍA','CAFETERÍA LA PLAZA','AVES','IBÉRICOS ORTUÑO','BAKO PASTRY','EMBUTIDOS']

function puesto(m,k,w){
  const bar=k===3 || k===5,tono=bar?carbon:aluminio
  m.box(0,1.551,-1.387,w,3.126,.32,tono,M.metal)
  paño(m,0,1.724,-1.217,w-.462,1.796,0xe5ddd7,M.goods)
  m.box(0,.514,-1.014,w,1.028,.867,tono,M.metal)
  m.box(0,1.042,-1.014,w,.069,.962,aluminio,M.metal)
  m.box(0,3.329,.039,w,.785,3.188,blanco,M.plaster)
  m.box(0,3.971,-1.343,w,.589,.391,0xd7d8d8,M.plaster)
  m.box(0,3.866,-1.131,1.054,.155,.037,0x787777,M.shutter)
  for(const s of [-1,1]){
    m.box(s*(w/2-.078),1.558,.026,.153,3.104,3.234,0xe7e6e1,M.metal)
    m.box(s*(w/2-.078),1.558,1.693,.195,3.104,.146,aluminio,M.chrome)
  }
  if(k<0){
    m.box(0,1.497,1.425,w-.267,2.978,.17,0xb6b8b8,M.shutter)
    m.box(0,.173,1.513,w-.235,.143,.087,aluminio,M.metal)
    m.box(0,.486,1.557,.328,.085,.121,carbon,M.metal)
    return
  }
  letters(m,gremios[k],[k===5 || k===6?-.827:0,3.329,1.648],[1,0],w-1.153,.4,carbon)
  m.box(0,2.904,.704,w-.424,.064,.291,0xfff0d7,M.lamp)
  if(k===6)return pasteleria(m,w-.269)
  if(k===2 || k===7 || k===5)jamones(m,6,-2.576,2.745,-.271)
  botellas(m,6,.98,1.082,-.816)
  if(bar)encimera(m,w-.268)
  else vitrina(m,w-.269,k)
  if(k===5)cartelPuesto(m,1.731,1.727,40,'GASTRONOMÍA','IBÉRICOS ORTUÑO')
}

export function bancadas({m,city,p,y,a,rect},s,centros){
  const giro=s<0?0:Math.PI
  for(const [i,x] of centros.entries()){
    // Dos de las barracas quedan con la persiana bajada.
    const k=s>0?i:[4,0,-1,0,2,-1,0,1][i]
    const z=17.304*s
    m.at(pose(x,planta,z,giro),()=>puesto(m,k,6.551))
    rect(x,z,6.55,3.459,planta+3.743)
    if(k>=0 && (i%2 || k===6)){
      const [u,v]=p(...offset([x,z],.617,.032,giro))
      city.vendors.push({x:u,y:y+planta,z:v,yaw:a+giro+Math.PI,style:1+(i+3+s)%7,phase:i+9+s,gait:0,speed:0})
    }
    if(i===1 || i===3 || i===6)city.fixture(p(x,s*11.967),y+4.861,.53)
    // Campanas de aluminio sobre los dos pasillos longitudinales.
    m.post(x,5.261,s*11.967,1.934,.034,carbon,M.metal,6)
    m.post(x,4.918,s*11.967,.426,.473,aluminio,M.metal,10,.149)
    m.post(x,4.889,s*11.967,.104,.434,0xffe6cb,M.lamp,10)
    for(let j=-4;j<=4;j++)m.floor(x+.692*j,planta+.013,s*14.849,.193,.127,0xe9e0ca,M.marble)
  }
}

function testero(m,levante){
  const u=levante?31.631:-34.162,giro=levante?Math.PI/2:-Math.PI/2
  m.at(pose(u,planta,0,giro),()=>{
    for(const s of [-1,1]){
      const borde=levante?2.151:3.021
      const w=15.651-borde,x=s*(borde+w*.5)
      m.box(x,2.095,.019,w,4.274,.137,0xe3e1dc,M.plaster)
      m.box(x,.394,.071,w,.798,.143,0x939793,M.metal)
      m.box(x,2.994,.17,w,.161,.335,aluminio,M.chrome)
      m.box(x,3.073,.241,w-.18,.06,.231,0xffefd7,M.lamp)
      for(let j=0;j<3;j++){
        const a=s*(borde+(j+.5)*w/3)
        paño(m,a,3.762,.106,1.416,.226,0x525354,M.shutter)
        if((j===0)===levante){
          paño(m,a,1.848,.172,1.193,1.608,carbon)
          paño(m,a,1.848,.185,1.066,1.483,blanco)
          letters(m,'MERCADO',[a,2.471,.195],[1,0],.953,.189,carbon)
          paño(m,a,1.816,.209,.857,.913,0xc3cbc6,M.plaster)
          for(const d of [-1,1])for(let i=0;i<4;i++)paño(m,a+d*.214,1.489+i*.228,.22,.314,.122,d>0?0xc27c53:0x508079)
          paño(m,a,1.271,.209,.811,.037,0x388164,M.plaster)
        }else{
          m.box(a,1.42,.112,2.335,2.813,.156,aluminio,M.chrome)
          paño(m,a,1.478,.202,2.133,2.562,0x495157,M.window)
          paño(m,a,1.495,.214,2.161,.104,blanco,M.plaster)
          paño(m,a,1.49,.215,.081,2.744,aluminio,M.metal)
        }
      }
    }
    m.box(0,3.73,.038,6.239,.924,.17,0xe8e8e4,M.plaster)
    m.box(0,3.618,.183,1.402,.429,.186,0x206248,M.metal)
    letters(m,'SALIDA',[0,3.621,.284],[1,0],1.272,.335,blanco,null,M.backlit)
  })
}

function mesa({m,city,p,y,a,rect},u,v,pareja){
  const giro=Math.PI/2
  m.at(pose(u,planta,v,giro),()=>table(m,carbon,0,1,carbon,roble))
  rect(u,v,.953,2.052,planta+(pareja?1.57:1.04),giro)
  if(pareja)cafePair(city,p(u,v),y+planta,a+giro,pareja,2.54)
  else return freeTable(city,p(u,v),y+planta,a+giro)
}

// Los macetones flanquean el eje corto, por fuera de las columnas.
// Queda libre el itinerario recto que enlaza Juan Leal con Orberá.
function jardinera({m,city,p},u,v){
  m.at(pose(u,planta,v),()=>{
    m.loft([[0,.476,.476],[1.113,.659,.659],[1.118,.724,.724],[1.397,.724,.724],[1.417,.638,.638]],
      blanco,M.porcelain,12)
    m.post(0,1.342,0,.052,.636,0x605138,M.dirt,12)
    m.post(0,1.368,0,2.24,.083,0x806344,M.iroko,7,.051)
    for(let j=0;j<9;j++){
      const x=Math.cos(j*.698),z=Math.sin(j*.698)
      m.ellipsoid(.471*x,1.441,.471*z,.19,.148,.208,0x64713b,M.grass,5,3)
      if(j%2)m.ellipsoid(.561*x,1.523,.503*z,.08,.096,.082,blanco,M.plaster,5,3)
      m.ellipsoid(.483*x,3.474+.132*Math.sin(j*3),.473*z,.636,.656,.65,j%2?0x466436:0x516f41,M.grass,6,4)
    }
    m.ellipsoid(0,3.683,0,.916,.781,.942,0x4c7039,M.grass,8,5)
  })
  city.prop('wall',...p(u,v),0,.726,planta+1.419)
}

export function mesasMercado(site){
  const {p,city}=site
  for(const este of [false,true])testero(site.m,este)
  for(const x of [-3.348,3.348])for(const v of [-9.259,9.259])jardinera(site,x,v)
  mesa(site,-10.846,13.18,7)
  mesa(site,-7.451,13.18,0)
  mesa(site,10.815,13.18,5)
  const seat=mesa(site,14.474,13.18,0)
  const vista={key:'CafeMercado',description:'Mercado Central · Café en la nave',seat,access:seat.cafe.stand,
    face:p(27.994,10.166),pitch:-.108,hour:11.302,carAccess:[211.14,-104.54],continueOnFoot:true,
    aliases:['Cafetería La Plaza','Puesto 40','Ibéricos Ortuño','Café en el mercado','Puesto 44','Bako Pastry']}
  connectStreet(city,vista,p(-1.047,24.49),p(-.171,12.193))
  vistaBarrio(city,'Centro',vista)
}
