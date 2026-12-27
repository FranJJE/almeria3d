import { acosta, casasHercules, hercules } from './casas-hercules.js'
import { portalesAcosta } from './casas-acosta.js'
import { casasReina } from './casas-reina.js'
import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { fincasCentro } from './locales-centro.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const metal=0x868682,blanco=0xf5f2e5,negro=0x242421,granate=0x895246

// Señales de dos caras en la embocadura de Hércules. La flecha apunta
// a poniente desde Acosta y a levante desde el pie de la Alcazaba.
function indicaciones({m,at,prop}){
  const u=.125,z=1.078
  prop(u,z,.072,3.951)
  at(u,z,-1.658,()=>{
    m.post(0,-.093,0,4.259,.048,metal,M.metal)
    for(const [j,nombre] of ['ALMEDINA','ALCAZABA','SAN JUAN'].entries()){
      const y=3.878-j*.414,tono=j?granate:blanco,c=j?blanco:negro
      m.box(0,y,0,1.698,.379,.113,metal,M.metal)
      m.box(0,y,0,1.657,.345,.128,c)
      m.box(0,y,0,1.618,.298,.143,tono)
      for(const s of [-1,1]){
        const d=.086*s
        letters(m,nombre,[.162,y-(j===0?.054:0),d],[s,0],1.176,j?.147:.118,c)
        if(!j)letters(m,'BARRIO DE',[.314,y+.076,d],[s,0],.841,.08,c)
        m.box(-.621,y,0,.252,.024,.178,c)
        for(const lado of [-1,1])m.tube([-.746,y,d],[-.65,y+lado*.093,d],.016,.016,c,M.metal,4)
      }
    }
    m.box(0,2.658,0,1.624,.311,.117,negro)
    m.box(0,2.658,0,1.561,.262,.132,blanco)
    for(const s of [-1,1])letters(m,'AYUNTAMIENTO',[0,2.659,s*.084],[s,0],1.407,.129,negro)
  })
  // Poste de la antigua acometida junto al cierre occidental.
  prop(-9.387,-.426,.125,7.88)
  at(-9.387,-.426,0,()=>{
    m.post(0,-.42,0,8.35,.143,0x92755b,M.iroko,8,.096)
    m.box(0,7.667,0,1.211,.114,.131,metal,M.metal)
    for(const x of [-.501,-.244,.312,.526])m.post(x,7.688,0,.219,.054,0xab9f83,M.marble,6)
    m.box(.13,2.679,.045,.36,.594,.284,0x88867e,M.metal)
    paño(m,.13,2.679,.197,.318,.556,0xc0b5a3,M.metal)
  })
}

// Las búsquedas de puerta no deben colocar la cámara entre el solar
// y la malla, ni al fondo de la calle estrecha detrás de una reja.
function llegadas(city,inicio){
  const paradas=new Map([
    [hercules+' 4',[-433.383,-12.33]],[hercules+' 6',[-433.021,-15.438]],
    [acosta+' 13',[-400.89,-2.3]],[acosta+' 22',[-426.397,-2.551]],[acosta+' 18',[-403.9,-5.46]],[acosta+' 16',[-394.89,-7.91]]
  ])
  for(const t of city.frontage.slice(inicio)){
    const access=paradas.get(t.street+' '+t.number)
    if(!access)continue
    const q=city.net.nearest(...access,{drive:true,radius:14,filter:e=>e.road.name===t.street})
    if(q)t.arrival={access,face:t.face,carAccess:[q.x,q.z],pitch:-.146}
  }
}

function accesos(city){
  const carAccess=[-441.81,-2.99]
  const subida={
    key:'Hercules',description:'Calle Hércules y Baluarte del Saliente',
    access:[-434.012,-8.222],face:[-466.311,-35.02],pitch:-.21,hour:12.463,
    carAccess,continueOnFoot:true
  }
  connectStreet(city,subida,carAccess,[-437.732,-5.681])
  vistaBarrio(city,'La Hoya',subida)
  const esquina={
    key:'Almanzor',description:'Almanzor y la calle de la Reina',
    access:[-443.512,-11.324],face:[-429.8,-1.47],pitch:-.176,hour:17.254,
    carAccess,continueOnFoot:true
  }
  connectStreet(city,esquina,carAccess)
  vistaBarrio(city,'Casco histórico',esquina)
}

export function* esquinaAlmanzor(world){
  const {city}=world
  if(!city.solarHercules)return
  const finca=fincasCentro(city),inicio=city.frontage.length
  casasHercules(city,finca)
  casasReina(city,finca)
  portalesAcosta(city,finca)
  yield
  forecourt(world,[-434,-15,0],indicaciones,13,157)
  accesos(city)
  llegadas(city,inicio)
}
