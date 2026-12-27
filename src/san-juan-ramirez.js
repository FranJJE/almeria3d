import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { alta, fincasCentro } from './locales-centro.js'
import { cuarterones, paño, reja, volumen } from './levante-arquitectura.js'
import { placa } from './huecos-almedina.js'
import { ventana } from './ventanas.js'

const cal=0xffeed9,hierro=0x323234,amarillo=0xe0b779,crema=0xeed4af
const cerco=0xe6c394,teja=0x964230,vino=0x8c2930,vidrio=0x4b595d
const gris=0x776b5e

function toldillo(m,x,w,nombre){
  m.box(x,3.027,.179,w,.397,.312,vino,M.cloth)
  for(const s of [-1,1])m.box(x,3.027+s*.198,.169,w+.024,.035,.373,cal,M.metal)
  letters(m,nombre,[x,3.025,.344],[1,0],w-.239,.211,cal)
}

function balcón(m,x,w,detalle){
  const y=3.76
  m.box(x,y-.049,.281,w,.169,.663,cerco,M.marble)
  m.box(x,y+.051,.281,w+.093,.064,.709,cal,M.marble)
  for(const h of [.181,.929])m.box(x,y+h,.629,w,.033,.031,gris,M.metal)
  if(!detalle){
    paño(m,x,y+.52,.624,w,.914,gris,M.rail)
    return
  }
  for(const s of [-1,1])m.box(x+s*w/2,y+.929,.337,.029,.041,.606,gris,M.metal)
  const n=Math.ceil(w/.167)
  for(let i=0;i<=n;i++){
    const u=x+w*(i/n-.5)
    m.box(u,y+.518,.624,.021,.894,.023,gris,M.metal)
    if(i===n)continue
    for(const s of [-1,1])
      m.tube([u,y+.463,.629],[u+.5*w/n,y+.461+s*.187,.641],.011,.011,cerco,M.metal,4,false)
  }
}

function alto(m,w,n,detalle){
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    paño(m,x,5.237,.054,1.395,2.724,crema,M.shutter)
    for(const s of [-1,1])m.box(x+s*.787,5.258,.075,.161,2.815,.121,cal,M.marble)
    for(const h of [6.617,6.735])m.box(x,h,.098,1.899,.096,.163,cal,M.marble)
  }
  balcón(m,0,n===1?1.934:w-.268,detalle)
}

function cafetería(m,b,city,detalle){
  return volumen(m,b,city,amarillo,({i,w,low,wall})=>{
    wall()
    const principal=i===5
    if(i!==0 && !principal)return
    paño(m,0,(3.63+low)/2,.023,w,3.63-low,crema)
    paño(m,0,(1.039+low)/2,.032,w,1.039-low,teja)
    for(const s of [-1,1])m.box(s*(w/2-.117),3.765,.063,.221,7.585,.117,cal,M.plaster)
    if(principal){
      cuarterones(m,-3.009,-.071,.042,.972,2.943,0x35312d,detalle)
      const u=.518
      for(const x of [u-1.304,u+1.304]){
        ventana(m,x,1.297,.064,1.462,2.595,gris,vidrio,detalle,2,true)
        m.box(x,2.491,.131,1.553,.311,.193,0xb6b0a7,M.shutter)
        if(detalle){
          paño(m,x,.478,.187,1.451,.926,0x5e4836,M.iroko)
          for(const y of [.819,1.937,2.187])paño(m,x,y,.197,1.465,.038,cal,M.metal)
        }
      }
      toldillo(m,u,4.647,'CAFETERÍA CHURRERÍA RAMÍREZ')
      placa(m,u,2.452,'14',true)
      m.box(3.393,1.695,.091,.114,3.465,.113,teja,M.metal)
    }else{
      ventana(m,.342,1.681,.079,1.418,1.078,gris,vidrio,detalle,2)
      m.box(.342,1.131,.139,1.544,.075,.184,cal,M.marble)
      toldillo(m,.342,2.225,'CHURRERÍA')
      placa(m,-1.519,3.078,'ALMEDINA')
    }
    for(const y of [3.483,7.218,7.394])m.box(0,y,.048,w,.106,.183,cal,M.marble)
    alto(m,w,principal?3:1,detalle)
    if(detalle)for(const y of [3.332,3.389])m.box(0,y,.129,w,.042,.046,hierro,M.metal)
  })
}

function esquinaSur(m,b,city,detalle){
  return volumen(m,b,city,0xd78d74,({i,w,base,low,wall})=>{
    wall()
    if(i!==3 && i!==0)return
    paño(m,0,(low+1.07)/2,.028,w,1.07-low,0xc1a78d,M.ashlar)
    for(const y of [3.424,b.height-.041])m.box(0,y,.058,w,.197,.279,crema,M.marble)
    const n=i===3?2:5
    for(let j=0;j<n;j++){
      const x=w*((j+.5)/n-.5)
      if(j===0 && i===3)cuarterones(m,x,base-.047,.09,1.316,2.977,0x684433,detalle)
      else{
        ventana(m,x,base+1.681,.053,1.096,1.674,hierro,vidrio,detalle)
        if(detalle)reja(m,x,base+1.665,.17,1.167,1.738,hierro)
      }
      ventana(m,x,4.84,.041,1.306,2.406,gris,vidrio,detalle)
      if(i===3 || j<2)m.at(pose(x,-.168,0),()=>balcón(m,0,1.841,detalle))
    }
    if(i===0)placa(m,-w/2+.969,3.019,'SAN JUAN')
  })
}

export function churreriaRamirez(city){
  const finca=fincasCentro(city),b=finca(-652.05,140.57)
  if(!b)return
  const enfrente=finca(-644.86,160.01)
  if(enfrente)enfrente.modelo=esquinaSur
  const negocio=alta(city,b,5,1.942,6.556,'cafe','Churrería Ramírez','14',null,'Calle San Juan')
  if(!negocio)return
  Object.assign(b,{height:7.558,modelo:cafetería})
  negocio.aliases='Cafetería Churrería Ramírez Manolo churros Almedina'
  negocio.arrival={description:'Churrería Ramírez',access:[-659.436,142.916],face:negocio.face,pitch:-.178,
    carAccess:[-656.197,144.527],continueOnFoot:true}
  return negocio
}
