import { replantear } from './fincas.js'
import { contorno, frente, maceta, paño, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { bounds, pose } from './math.js'
import { M } from './mesh.js'
import { ventana } from './ventanas.js'

const ladrillo=0xffe6c6,mortero=0xe7d2b7,blanco=0xfffaeb,marco=0xeee9e1,barro=0x813a29
const cierres=[0xd4e1df,0xb4c1bc,0xf8f2de,0xdac1a3,0x874533,0xbbd8e0]

// En las alas que se abren al mar, los machones de ladrillo alternan
// con terrazas abiertas, galerías acristaladas y persianas recogidas.
function terraza(m,x,y,paso,planta,j,detalle){
  const k=j*7+planta*3+(j%3)*planta
  const w=paso-1.157,baranda=k%5!==2,cristal=k%4===0
  paño(m,x,y+1.412,.027,w,2.789,0x785946)
  ventana(m,x,y+1.23,.061,w-.287,2.394,marco,0x426073,detalle,3)
  m.box(x,y+.017,.359,paso-.714,.201,.746,mortero,M.marble)
  m.box(x,y+2.774,.353,w,.196,.712,barro,M.iroko)
  if(cristal)ventana(m,x,y+1.402,.664,w-.093,2.531,marco,0x436470,detalle,3)
  const h=([.186,.388,1.116,2.433,.092,.827,.226,2.534])[k%8]
  paño(m,x,y+2.669-h/2,cristal?.721:.568,w-.093,h,cierres[(k+planta)%6],M.shutter,[0,0,w,h])
  if(!baranda || !detalle){
    paño(m,x,y+.542,.794,w,.926,barro,M.shutter,[0,0,w,1])
  }else{
    for(let i=0;i<18;i++)m.box(x+w*((i+.5)/18-.5),y+.536,.776,.064,.884,.087,barro,M.metal)
    for(const sy of [.149,.971])m.box(x,y+sy,.778,w,.068,.113,barro,M.metal)
  }
  if(!detalle)return
  if(k%7===1 && h<1.38 && !cristal)maceta(m,x+.793,y+.142,.436,.213,0xcb2756)
  if(k%4===1){
    const u=x-paso*.5
    m.box(u,y+2.15,.975,.834,.606,.418,marco,M.metal)
    m.post(u,y+1.825,1,.063,.078,marco,M.metal,6)
    m.at(pose(u,y+2.145,1.192,0,Math.PI/2),()=>m.post(0,0,0,.026,.228,0x707371,M.metal,10))
  }
}

function jardin(m,w,base,alto,detalle,inicio){
  const n=10,paso=w/n
  for(let i=0;i<=n;i++){
    const u=paso*(i-n/2)
    m.box(u,alto/2,.346,1.159,alto,.768,ladrillo,M.buffBrick)
    if(i===n)continue
    const x=u+paso/2
    paño(m,x,base+.619,.013,paso,1.76,0xaba49b)
    paño(m,x,.637,.043,paso-.796,1.228,0x403633,M.shutter,[0,0,paso,1.22])
    for(let j=0;j<3;j++)terraza(m,x,1.466+j*2.965,paso,j,inicio+i,detalle)
    if(detalle && i>0)ventana(m,u,2.971,.759,.758,.719,blanco,0x465964,true)
  }
  m.box(0,alto-.21,.336,w,.421,.766,ladrillo,M.buffBrick)
  m.box(0,alto,.329,w+.112,.127,.832,blanco,M.marble)
}

function hotel(m,b,city,detalle){
  const h=b.height
  return volumen(m,b,city,ladrillo,({i,w,base,low,wall})=>{
    wall(-w/2,w/2,low,h,ladrillo,M.buffBrick)
    if(i===4 || i===10){
      jardin(m,w,base,h,detalle,i===4?0:10)
      return
    }
    const corredor=i===2 || i===12
    if(i===7 || i===0 || w<3)return
    if(corredor){
      const paso=w/9
      for(let j=0;j<3;j++)for(let k=0;k<9;k++){
        const x=(k-4)*paso
        ventana(m,x,2.435+j*3.049,.023,paso-.689,.873,marco,0x4f6168,detalle,4)
        if(detalle && k>0)ventana(m,x-paso/2,2.362+j*3.049,.017,.24,.697,marco,0x486878,false)
      }
    }else if(i===3 || i===11){
      for(let j=0;j<3;j++)for(const u of [-2.197,2.134]){
        const v=2.431+j*2.965
        ventana(m,u,v,.021,1.311,.947,marco,0x4b6571,detalle,2)
        if(detalle && j===0)paño(m,u,v,.132,1.298,.925,barro,M.rejilla)
      }
    }else if(i===1 || i===13){
      for(let j=0;j<3;j++)ventana(m,0,1.602+j*3.081,.018,w-.961,1.313,marco,0x436179,detalle,3)
    }
    paño(m,0,base+.187,.018,w,.791,0xd2c3ad,M.marble,[0,0,w/2,.379])
    if(detalle)m.box(0,h+.016,.021,w+.054,.119,.205,blanco,M.marble)
  },h,0xbcb9ac)
}

function pabellon(m,b,city,detalle){
  return volumen(m,b,city,0xf6e2bb,({i,w,base,wall})=>{
    wall()
    if(i===3)return
    const n=i===1?4:6,paso=w/n
    for(let j=0;j<n;j++){
      const u=(j+.5-n/2)*paso
      paño(m,u,base+1.415,.013,paso-.514,2.575,0x89614a)
      ventana(m,u,base+1.324,.035,paso-.782,2.43,barro,0x314453,detalle,4,true)
      m.box(u-paso*.461,b.height*.49,.14,.394,b.height+.19,.318,0xffedcc,M.plaster)
      if(detalle)m.box(u,base+2.869,.292,paso-.435,.18,.62,mortero,M.marble)
    }
    m.box(0,b.height-.106,.027,w+.118,.291,.293,0xfff3d9,M.marble)
  },b.height,0xead8b9)
}

function portal(m,b,city,detalle){
  return volumen(m,b,city,ladrillo,({i,w,wall})=>{
    wall()
    if(i!==2)return
    for(let j=0;j<3;j++)ventana(m,0,1.433+j*3.381,.024,3.126,2.617,blanco,0x4a626b,detalle,3,true)
    m.box(0,2.839,.623,4.421,.238,1.382,mortero,M.marble)
    if(detalle)m.box(0,2.702,1.201,3.584,.067,.117,0xffe2a2,M.lamp)
  })
}

export function casaLuxor(city){
  const finca=fincasCentro(city),b=finca(7421.18,174.52)
  if(!b || b.facades)return
  const p=contorno(b)
  if(p.length!==16 || frente(p,4).w<48 || frente(p,12).w<47)return
  // La ortofoto permite distinguir el pabellón bajo de las dos alas
  // de tres alturas. Los dos volúmenes comparten un tabique, sin
  // extender la última planta hasta la avenida de Luxor.
  const planta=p.slice(7,11)
  replantear(city,b,[...p.slice(0,8),...p.slice(10)])
  b.height=10.668
  b.modelo=hotel
  const caja=bounds(planta)
  city.addBuilding({points:planta,height:4.513,type:'yes'},caja)
  city.buildings.at(-1).modelo=pabellon
  const escalera=finca(7419.84,164.89)
  if(escalera && !escalera.facades){
    escalera.height=11.168
    escalera.modelo=portal
  }
  const t=alta(city,b,11,3.68,5.423,'door','Casa Luxor','92',null,'Avenida Brighton')
  if(t){
    t.nombres=['El Hotel','Apartamentos Luxor']
    t.aliases='Costacabana Brigthon 92 Charles Dickens'
  }
  return t
}
