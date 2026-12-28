import { replantear } from './fincas.js'
import { numero, porton } from './huecos-tiendas.js'
import { contorno, frente, maceta, paño, reja, volumen } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { along, offset } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M, tint } from './mesh.js'
import { connectStreet } from './paseos.js'
import { ventana } from './ventanas.js'

const cal=0xfff9eb,ocre=0xedbf72,arena=0xefd2ac,rosado=0xe6b8a0,barro=0xb9684c
const piedra=0xbfa283,hierro=0x333434,vidrio=0x445667

// El arco del patio es muy rebajado. El portón tiene dos hojas del
// mismo ancho, con la junta justo debajo del punto más alto.
function cancela(m,x,y,w,c,detalle){
  const punto=(j,r,z)=>[x+w*(j/10-.5),y+2.059+.471*Math.sin(j*Math.PI/10)+r,z]
  paño(m,x,y+.842,.136,w,2.411,c,M.shutter)
  for(let j=0;j<10;j++){
    const a=punto(j,0,.136),b=punto(j+1,0,.136)
    m.quad([a[0],y+2.047,.136],[b[0],y+2.047,.136],b,a,c,M.metal)
    m.quad(a,b,punto(j+1,.219,.136),punto(j,.219,.136),cal,M.plaster)
    if(detalle)m.quad(punto(j,.046,.138),punto(j+1,.046,.138),
      punto(j+1,.132,.138),punto(j,.132,.138),piedra,M.ashlar)
  }
  for(const s of [-1,1])m.box(x+s*(w/2+.102),y+.963,.097,.207,2.638,.139,cal,M.plaster)
  if(!detalle)return
  m.box(x,y+1.159,.162,.055,2.693,.044,hierro,M.metal)
  for(const v of [.114,1.083,1.904])paño(m,x,y+v,.164,w,.075,tint(c,.87),M.metal)
  m.box(x-.133,y+1.033,.209,.183,.041,.09,hierro,M.metal)
}

function adosada(m,w,id,detalle){
  const pared=[barro,0xc67355,0xba7656][id%3]
  const tono=[0xe9e1d5,0xa98c75,0x444846,cal][id%4]
  const s=id%2?-1:1,puerta=-s*w*.301,garaje=s*w*.153
  paño(m,0,1.321,.009,w,3.717,id%3===0?rosado:arena)
  m.box(0,3.18,.065,w,.222,.237,cal,M.marble)
  cancela(m,garaje,0,3.18,tono,detalle)
  porton(m,puerta,-.17,1.257,2.427,detalle,tono,id%3===2)
  const lateral=-s*w*.442
  m.box(lateral,3.259,.075,.319,6.852,.219,pared,M.buffBrick)
  const balcon=s*w*.27,salon=-s*w*.183
  ventana(m,salon,4.633,.04,1.583,2.356,cal,vidrio,detalle,2,true)
  ventana(m,balcon,4.883,.047,2.146,1.767,cal,vidrio,detalle,3)
  const h=[.327,.786,1.541][id%3]
  paño(m,balcon,5.728-h/2,.132,2.03,h,0xc6b29a,M.shutter)
  m.box(balcon,3.61,.156,2.397,.931,.429,pared,M.buffBrick)
  m.box(balcon,4.082,.159,2.441,.072,.468,arena,M.marble)
  m.box(salon,5.921,.083,1.893,.209,.259,arena,M.ashlar)
  m.box(0,6.504,.035,w,.093,.173,arena,M.marble)
  if(detalle){
    reja(m,salon,3.951,.249,1.719,1.043,cal)
    m.box(salon,3.402,.126,1.852,.094,.391,cal,M.marble)
    if(id%3===1)maceta(m,balcon+.612,4.086,.266,.163)
    m.box(puerta+s*.812,1.528,.125,.244,.359,.099,0x986c49,M.metal)
    if(id===8)placaCalle(m,w/2-.843,3.558,'AVIÓN')
  }
}

function medianera(m,w,detalle,id){
  const cerco=0xeacdac
  ventana(m,-w*.264,2.029,.064,3.647,1.461,cerco,vidrio,detalle,5)
  if(detalle){
    reja(m,-w*.264,2.031,.247,3.739,1.627,cal)
    m.box(-w*.264,2.002,.239,3.733,.05,.077,cal,M.metal)
  }
  for(const u of [.057,.321]){
    ventana(m,w*u,4.729,.052,1.22,1.433,cerco,vidrio,detalle)
    if(detalle)reja(m,w*u,4.729,.2,1.306,1.547,hierro)
  }
  if(detalle && id===8){
    m.box(.176,4.48,.251,.899,.617,.526,cal,M.metal)
    m.tube([.175,4.492,.49],[.175,4.492,.526],.25,.25,0x494848,M.metal,13)
    m.box(-w*.466,3.062,.081,.099,6.308,.115,0x917567,M.metal)
    m.box(-w*.414,.683,.109,.453,.578,.132,cal,M.metal)
  }
}

// El bloque catastral llega de Avión a Cruz del Sur. La diferencia de
// cota a lo largo de Avión supera los tres metros. Cada hilera sube
// con la acera, con un testero de ladrillo hacia la plaza.
function hilera(m,b,city,detalle){
  const [a,d,c,e]=contorno(b),n=9
  for(const fondo of [false,true]){
    const lado=(i,t)=>along(along(a,d,i/n),along(e,c,i/n),t)
    const p=i=>lado(fondo?n-i:i,fondo?1:0),q=i=>lado(fondo?n-i:i,.5)
    for(let i=0;i<n;i++){
      const outer=[p(i),p(i+1),q(i+1),q(i)],datum=along(outer[0],outer[1],.5)
      const id=fondo?i+n:i
      volumen(m,{outer,datum,height:6.533},city,barro,({i:k,wall,w,low})=>{
        wall(-w/2,w/2,low,6.533,id%2?barro:0xc5795e,M.buffBrick)
        if(k===0)adosada(m,w,id,detalle)
        if(k===1 && i===n-1 || k===3 && !i)medianera(m,w,detalle,id)
      })
    }
  }
  return true
}

function casita(m,b,city,detalle){
  return volumen(m,b,city,ocre,({i,w,base,low,wall})=>{
    wall()
    if(i>2)return
    paño(m,0,(low+base+.662)/2,.011,w,base+.662-low,0xd4b088,M.marble)
    m.box(0,b.height-.073,.047,w+.074,.163,.189,arena,M.marble)
    if(i===2){
      const x=1.536-w/2
      porton(m,x,base-.065,1.152,2.27,detalle,cal)
      numero(m,x+.898,base+1.866,'8',0x37536e)
      m.box(x,base+2.59,.204,2.033,.228,.492,0xb97148,M.tile)
      if(detalle){
        for(let j=-6;j<=6;j++)m.tube([x+j*.151,base+2.748,0],[x+j*.151,base+2.586,.51],.086,.093,0xbc6341,M.tile,6)
        placaCalle(m,w/2-.889,b.height-.657,'HALCÓN')
      }
    }
    const huecos=i===2?[1.211]:i===1?[0]:[-2.376,-.07,2.383]
    for(const x of huecos){
      ventana(m,x,base+1.647,.072,1.268,1.423,cal,vidrio,detalle)
      if(detalle)reja(m,x,base+1.617,.232,1.408,1.545,cal)
    }
  })
}

function avion41(m,b,city,detalle){
  return volumen(m,b,city,rosado,({i,w,base,low,wall})=>{
    wall()
    if(i!==0 && i!==2)return
    paño(m,0,(low+base+.61)/2,.009,w,base+.61-low,piedra,M.marble)
    for(const y of [base+3.36,b.height-.176])m.box(0,y,.048,w,.217,.103,0xd89a80,M.plaster)
    const puerta=4.622-w/2
    if(i===2){
      porton(m,puerta,base-.088,1.337,2.317,detalle,0x6a483a)
      numero(m,puerta+1.039,base+1.822,'41')
    }
    for(const x of [-w*.31,w*.227]){
      ventana(m,x,base+1.669,.052,1.36,1.617,cal,vidrio,detalle)
      if(detalle)reja(m,x,base+1.669,.175,1.389,1.717,hierro)
      ventana(m,x,base+4.89,.052,1.337,1.904,cal,vidrio,detalle)
      paño(m,x,base+5.059,.118,1.231,1.474,0xe1d6c6,M.shutter)
    }
  })
}

function portal(city,b,i,n,u,calle,mirar,calzada,desvio){
  const t=alta(city,b,i,u-.714,u+.714,'door','',n,null,'Calle '+calle)
  if(!t)return
  const {x,z,yaw,w}=frente(contorno(b),i)
  const p=(u,v)=>offset([x,z],u-w/2,v,yaw)
  const access=p(...mirar)
  t.arrival={access,face:t.face,pitch:-.116,carAccess:calzada,continueOnFoot:true}
  connectStreet(city,t.arrival,...desvio)
}

export function* casasAlmanzora(city){
  const finca=fincasCentro(city)
  const fila=finca(1308.49,-1123.49),halcon=finca(1353.5,-1110.2),avion=finca(1365.2,-1115.5)
  if(fila && !fila.facades && contorno(fila).length===4){
    // Liberar la acera que se estrecha al bajar hacia la curva.
    const [a,b,c,d]=contorno(fila)
    replantear(city,fila,[along(a,d,.048),b,c,d])
    fila.modelo=hilera
  }
  yield
  if(halcon && !halcon.facades && contorno(halcon).length===9){
    halcon.modelo=casita
    portal(city,halcon,2,'8',1.536,'Halcón',[2.994,1.664],[1345.09,-1103.26],
      [[1344.439,-1105.11],[1347.331,-1105.971]])
  }
  if(avion && !avion.facades && contorno(avion).length===4){
    avion.modelo=avion41
    portal(city,avion,2,'41',4.622,'Avión',[3.167,1.54],[1369.263,-1106.959],[[1368.61,-1109.92]])
  }
  yield
}
