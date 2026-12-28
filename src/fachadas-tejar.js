import { paño, reja, volumen } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { drawFronts } from './tiendas.js'
import { ventana } from './ventanas.js'

const aluminio=0xe6e1d4,vidrio=0x535e63,ocaso=0xa85d46,arena=0xdec594,granate=0x713625

function crujia(m,x,w,pisos,alto,k,obra,detalle){
  const paso=(alto-3.682)/pisos,balcon=k===1 && w>2.546
  const z=balcon?0:k%3===0?.37:0
  if(z)m.box(x,3.682+paso*pisos/2,z/2,w-.023,paso*pisos,z,obra?ocaso:arena,obra?M.brick:M.plaster)
  for(let i=0;i<pisos;i++){
    const y=3.682+paso*i,d=Math.min(w-.503,balcon?2.379:1.647),h=balcon?2.363:1.56,centro=y+2.477-h/2
    ventana(m,x,centro,z+.045,d,h,aluminio,vidrio,detalle)
    if(balcon){
      m.box(x,y+.017,.51,w,.178,1.128,aluminio,M.marble)
      if(detalle){
        reja(m,x,y+.567,1.061,w-.048,.917,aluminio)
        for(const s of [-1,1])m.box(x+s*(w/2-.043),y+.577,.517,.064,1.063,1.023,aluminio,M.metal)
      }else paño(m,x,y+.55,1.07,w,.942,aluminio,M.rail)
    }
    if(!detalle)continue
    const l=((i*5+k*3)%7)*.192+.135
    paño(m,x,centro+h/2-l/2,z+.112,d,l,k%2?0xc1bba4:0x9d8b70,M.shutter,[0,0,d,l])
    if((k+2*i)%5===0 && !balcon){
      const u=x-d*.205
      m.box(u,y+.545,z+.234,.876,.506,.483,aluminio,M.metal)
      paño(m,u,y+.539,z+.483,.727,.378,0x646565,M.rejilla,[0,0,9,5])
    }
  }
}

function bloque(m,b,city,detalle){
  const {obra,lados}=b.tejar,fondo=obra?ocaso:arena,base=city.land.base(b.cx,b.cz)
  const pisos=Math.round((b.height-3.645)/3.103)
  volumen(m,b,city,fondo,({i,w,wall,low})=>{
    if(!lados.includes(i)){wall();return}
    wall(-w/2,w/2,low,3.636,obra?0x9a7761:0xd9c298,M.ashlar)
    wall(-w/2,w/2,3.636,b.height,fondo,obra?M.brick:M.plaster)
    const n=Math.max(1,Math.round(w/3.331))
    for(let k=0;k<n;k++)crujia(m,(k+.5-n/2)*w/n,w/n,pisos,b.height,k,obra,detalle)
    for(const y of [3.636,b.height])m.box(0,y,.098,w+.022,.174,.333,aluminio,M.marble)
    const locales=b.facades?.get(i)||[]
    const cierre=(l,r)=>{
      if(r-l<1.713)return
      const ancho=r-l,piezas=Math.max(1,Math.round(ancho/3.448)),d=ancho/piezas
      for(let j=0;j<piezas;j++){
        const x=l+(j+.5)*d
        paño(m,x,1.114,.042,d-.347,3.831,granate,M.metal)
        paño(m,x,1.114,.066,d-.535,3.617,obra?0xa1978a:0xbfb5a3,M.shutter,[0,0,d-.535,3.617])
      }
    }
    let izq=0
    for(const t of locales){
      cierre(izq-w/2,t.l-w/2)
      izq=t.r
    }
    cierre(izq-w/2,w/2)
    if(city.survey && i===lados[0] && w>7.5){
      m.box(w/2-1.189,3.229,.136,2.035,.492,.282,aluminio,M.marble)
      letters(m,'CALLE TEJAR',[w/2-1.189,3.226,.288],[1,0],1.907,.249,granate)
    }
  })
  for(const rows of b.facades?.values()||[])drawFronts(m,rows,city,base+b.height,base+3.546,detalle)
  return true
}

export function fachadasTejar(city){
  const casa=fincasCentro(city)
  const filas=city.survey?[
    [1361.91,1472.33,false,0,1],[1355.91,1489.6,false,3,2,1],
    [1384.15,1474.64,true,2,0],[1376.86,1501.23,true,0,1,2]
  ]:[[1351.25,1489.93,false,2,1,3]]
  for(const [x,z,obra,...lados] of filas){
    const b=casa(x,z)
    if(!b || b.minHeight || b.plinth)continue
    b.tejar={obra,lados}
    b.modelo=bloque
    if(!city.survey)continue
    for(const fila of b.facades?.values()||[])for(const t of fila){
      if(t.kind==='door' && t.number==='7')t.aliases='Edificio Berenguel'
      if(t.kind==='door' && t.number==='8'){
        t.nombres=['Calle Abrucena 8','Edificio Miramar']
        t.street='Calle Tejar'
      }
    }
  }
}
