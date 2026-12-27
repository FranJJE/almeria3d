import { forecourt } from './forecourt.js'
import { M } from './mesh.js'
import { mix, smooth } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

// La solería de la entrada se nivela bajo el voladizo. Hacia el
// quiosco y la calle de las Tiendas se funde con la acera existente.
function acera(world,{p,y,yaw,fin,largo}){
  forecourt(world,[...p(0,0),yaw],({city,m,h,y:origen})=>{
    const izquierda=-2.361,derecha=largo-.144,limite=3.608
    const nivel=(u,v)=>{
      const factor=Math.max(smooth(1.438,limite,v),smooth(-.489,izquierda,u),
        smooth(fin+.102,fin+3.49,u),smooth(-1.603,-2.015,v))
      const base=h(u,v)
      const borde=Math.max(smooth(-1.587,izquierda,u),smooth(derecha-.698,derecha,u))
      return mix(Math.max(y-origen,base+.113),base+.117-.058*borde,factor)
    }
    const losa=(x,z,a,b,c,k=0)=>{
      const q=(u,v)=>[u,nivel(u,v)+k,v]
      m.quad(q(x,b),q(a,b),q(a,z),q(x,z),c,M.marble,[x*.468,z*.468,a*.468,b*.468])
    }
    const banda=(u,v,w,d,n,t)=>{
      for(let i=0;i<n;i++)for(let j=0;j<t;j++){
        const x=u+w*i/n,z=v+d*j/t
        losa(x,z,x+w/n,z+d/t,(i+2*j)%3===0?0xd9d3c8:0xe9e3d8)
      }
      const x=u+w/2,z=v+d/2
      city.addStep(...p(x,z),w,d,yaw,origen,(a,b)=>nivel(x+a,z+b))
      city.land.solado(...p(x,z),w,d,yaw)
    }
    banda(izquierda,-1.842,fin-izquierda,limite+1.842,14,12)
    banda(fin,-.032,derecha-fin,limite+.032,15,8)
    // Las franjas oscuras del pavimento cruzan el tramo en el que
    // se aparta la chapa de la alineación del alero.
    for(let j=0;j<12;j++){
      const v=-1.321+j*.412
      for(let i=0;i<14;i++){
        const u=fin-(i+1)*.551
        losa(u,v,u+.551,v+.066,0x635e58,.011)
      }
    }
    for(let j=0;j<8;j++){
      const v=.29+.462*j
      for(let i=0;i<14;i++){
        const u=fin+.257+i*.611
        losa(u,v,u+.611,v+.017,0x9d9385,.009)
      }
    }
  },23,192)
}

// Ya en la plaza, conservar la acera entre la ficha de Langle,
// la esquina y el quiebro del acceso aunque la vía quede más cerca.
function enlazar(desde,hasta,...tramo){
  if(!hasta.streetWalk)return
  const paso=walkingPath(desde.access)
  paso.leg('Plaza Manuel Pérez García',...tramo,hasta.access)
  paso.leadIn=hasta.streetWalk.leadIn
  hasta.streetWalk.leadIn=paso
}

export function plazaRefugios(world,b,plaza){
  const {city}=world,{p,y,yaw,fin,largo,real,entrada,techo}=b.plantaRefugios
  if(real){
    // El umbral es perpendicular a la fachada larga. Se gana profundidad
    // conforme se recorre el panel grabado, hasta alcanzar la hoja de vidrio.
    b.clearance=techo+.174
    b.passages=[{a:p(.113,1.178),b:p(fin-1.137,-.123),width:1.168}]
    city.addCeiling(...p(fin/2,-.706),fin,1.559,yaw,y+techo)
    acera(world,b.plantaRefugios)
  }
  for(const u of [.097,.494,.899])city.fixture(p(fin*u,(real?-1.558:-.394)*u+.221),y+.122,.246)
  city.fixture(p(fin+.214,.126),y+techo-.246,1.051)
  const acceso=p(...entrada)
  const vista={key:'PabellonRefugios',description:'Pabellón de acero y vidrio · Los Refugios',
    aliases:['Pabellón de los Refugios','Pabellón de entrada a los Refugios'],
    access:real?p(-1.293,4.167):p(largo-.322,2.128),face:p(fin+.335,-.247),
    hour:18.521,pitch:real?-.066:-.041}
  const portal={access:acceso,description:'Plaza Manuel Pérez García'}
  const carAccess=real?[-60.281,-186.35]:[-62.03,-181.9]
  for(const punto of [vista,plaza,portal]){
    punto.carAccess=carAccess
    punto.continueOnFoot=true
  }
  connectStreet(city,plaza)
  if(real){
    const llegada=p(fin-1.31,1.117)
    connectStreet(city,vista,p(.329,4.483))
    connectStreet(city,portal,p(fin-1.723,4.191),llegada)
    enlazar(plaza,portal,vista.access,llegada)
    enlazar(portal,plaza,llegada,vista.access)
    enlazar(portal,vista,llegada)
  }else{
    connectStreet(city,vista)
    connectStreet(city,portal)
    enlazar(plaza,portal)
    enlazar(portal,plaza)
  }
  enlazar(plaza,vista)
  vistaBarrio(city,'Centro',vista)
  return portal
}

export function vistaTamayo(city,p){
  const vista={key:'SalidaRefugios',description:'Salida de los Refugios · General Tamayo',
    aliases:['Refugios de la plaza Pablo Cazard','Salida General Tamayo'],
    access:city.survey?p(-2.463,5.014):p(-3.39,2.026),face:p(0,-.175),pitch:-.062,hour:15.524}
  connectStreet(city,vista)
  vista.continueOnFoot=true
  vistaBarrio(city,'Centro',vista)
}

// Al salir a General Tamayo, bordear la cubierta de cristal junto al
// Cervantes hasta ver la Escuela. Así se llega al claustro sin que el
// GPS proponga salir a la calzada y rodear el teatro por el Paseo.
export function pasoRefugiosCazard(city,puerta){
  const vistas=city.vistasBarrio?.get('Centro')
  const plaza=vistas?.get('PabloCazard'),salida=vistas?.get('SalidaRefugios')
  if(!puerta || !plaza || !salida?.streetWalk)return
  connectStreet(city,plaza)
  if(!plaza.streetWalk)return
  const orilla=[salida.access,puerta,[-3.354,343.393],[-5.138,328.593],plaza.access]
  for(const meta of [plaza,salida]){
    const paso=walkingPath(orilla[0])
    paso.leg('Plaza de Pablo Cazard',...orilla.slice(1))
    meta.streetWalk.leadIn=paso
    orilla.reverse()
  }
}
