import { fachadaPuga } from './fachada-puga.js'
import { forecourt } from './forecourt.js'
import { letreroPuga } from './letrero-puga.js'
import { contorno, frente } from './levante-arquitectura.js'
import { colocar } from './locales-centro.js'
import { offset } from './math.js'
import { M } from './mesh.js'
import { connectStreet } from './paseos.js'
import { districtRooms } from './rooms.js'
import { tabernaPuga } from './taberna-puga.js'
import { vistaBarrio } from './vistas-barrio.js'

function jardineras(world,t,yaw){
  forecourt(world,[...t.wall,yaw],({m,at,prop})=>{
    for(const u of [-4.773,-1.541]){
      at(u,.657,0,()=>{
        m.post(0,-.068,0,.444,.37,0xf5eddf,M.marble,12,.568)
        m.post(0,.376,0,.101,.582,0xe6ddce,M.marble,12)
        m.post(0,.469,0,.025,.539,0x44332a,M.dirt,12)
        m.ellipsoid(0,1.034,0,.61,.692,.637,0x39602a,M.grass,10,7)
        for(let i=0;i<12;i++){
          const a=i*2.399
          m.ellipsoid(.437*Math.sin(a),.713+i*.057,.446*Math.cos(a),
            .204,.233,.223,i%2?0x2d542d:0x527737,M.grass,6,4)
        }
      })
      prop(u,.657,.579,1.716)
    }
  },7,143)
}

export function* jovellanos(world,finca){
  const {city}=world,b=finca(-212.185,-33.63)
  const t=b?.facades?.get(2)?.find(t=>t.title==='Casa Puga')
  if(t && !b.facades.has(3)){
    const {w,yaw}=frente(contorno(b),2)
    if(Math.abs(w-11.04)>.1)return
    b.height=8.734
    b.frentesCentro??=[]
    b.frentesCentro[2]=b.frentesCentro[3]=fachadaPuga
    Object.assign(colocar(t,b,2,.037,w-.037),{number:'7',modelo:letreroPuga,nombres:['Bar Casa Puga','Taberna Casa Puga']})
    const p=(u,v)=>offset(t.wall,u,v,yaw)
    const carAccess=p(-1.913,4.924),puerta=p(3.328,1.142)
    const acceso={access:p(1.663,2.724),face:p(.993,0),pitch:-.423,carAccess,
      continueOnFoot:true,description:'Casa Puga · Jovellanos 7'}
    connectStreet(city,acceso,carAccess)
    t.arrival=acceso
    tabernaPuga(city,t.wall,yaw,carAccess)
    const sala=city.rooms.get(districtRooms.puga),entrada={access:puerta,description:sala.name}
    connectStreet(city,entrada,carAccess,p(.082,2.431))
    sala.streetWalk=entrada.streetWalk
    sala.continueOnFoot=true
    jardineras(world,t,yaw)
    vistaBarrio(city,'Centro',{...acceso,key:'CasaPuga',roomId:districtRooms.puga,hour:15.736,
      aliases:['Jovellanos','Taberna','Lope de Vega','Casa Puga']})
  }
  yield
}
