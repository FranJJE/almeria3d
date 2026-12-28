import { alongBeach, localBeach } from './carmen-plan.js'
import { frenteCostaSol } from './costa-sol-casas.js'
import { forecourt } from './forecourt.js'
import { mix } from './math.js'
import { M, UP } from './mesh.js'
import { paseoBarrio } from './paseo-barrio.js'
import { pasarelasPlaya } from './paseo-mar.js'
import { walkingPath } from './paseos.js'
import { mesa, toldo } from './zapillo-paseo.js'

const p=localBeach,mar=alongBeach,hora=17.318
const paseo='Paseo Marítimo Carmen de Burgos',patio='Patio Miguel Naveros'
const naranja=0xf28725,verde=0x326558,rojo=0xb64130,blanco=0xfff9ea

// La banda de palmeras separa los toldos de las bicis. Las bandas de
// paso están en los huecos de esa fila, fuera de los alcorques y bancos.
function cruce({m,on},x,z){
  for(let j=-2;j<=2;j++){
    const u=x+j*.451
    const a=on(u-.136,z-1,-.002),b=on(u+.136,z-1,-.002)
    m.quad(on(u-.136,z+1,-.002),on(u+.136,z+1,-.002),b,a,blanco,M.stripe,undefined,UP)
  }
}

// En el plano local la arena baja antes de que termine el andén. Hacer
// coincidir el remate de éste y la arena con los extremos de cada rampa.
function rebaje(world,u,desde,hasta,bordillo=false){
  const fondo=hasta-desde
  forecourt(world,[...p(u,(desde+hasta)/2),.66],({m,city,p,y,a})=>{
    const pie=(x,z)=>city.land.height(...p(x,z))-y-.078
    const nivel=(x,z)=>mix(city.land.base(...p(x,-fondo/2))-y+(bordillo?.112:-.024),
      pie(x,fondo/2),z/fondo+.5)
    const punto=(x,z)=>[x,nivel(x,z),z]
    for(let i=0;i<8;i++){
      const l=fondo*(i/8-.5),r=l+fondo/8
      m.quad(punto(-1.3,r),punto(1.3,r),punto(1.3,l),punto(-1.3,l),
        i%2?0xd29080:0xe9c1a8,M.paving,[0,0,1.3,fondo/16],UP)
    }
    for(const x of [-1.3,1.3]){
      const z=fondo/2
      m.quad(punto(x,-z),punto(x,z),[x,pie(x,z)-.23,z],[x,pie(x,-z)-.23,-z],0xbd8473,M.plaster)
    }
    city.addStep(...p(0,0),2.6,fondo,a,y,nivel)
  },4,185)
}

function* terrazas(world){
  const real=world.city.survey
  if(!real){
    pasarelasPlaya(world,[-344.67,-287.86])
    rebaje(world,-383.041,-4.331,.289)
    rebaje(world,-360.693,-3.993,.345)
    rebaje(world,-327.868,-3.521,.54)
    rebaje(world,-287.86,.773,3.355,true)
    yield
  }
  let silla
  const posiciones=real?[[-376.48,-9.493],[-334.328,-9.519],[-309.947,-9.587]]:
    [[-350.39,-20.218],[-336.038,-15.99],[-314.445,-18.485]]
  for(const [k,[u,v]] of posiciones.entries()){
    forecourt(world,[...p(u,v),.66],site=>{
      const c=[naranja,verde,rojo][k],ancho=k===0?8.264:7.18
      site.patch(0,-1.551,ancho+.427,7.625,0xebd2b6,M.paving,-.058,2.638)
      toldo(site,0,0,ancho,k===1?0xbedabd:k===2?rojo:0xffd065)
      if(!k){
        mesa(site,-2.523,0,naranja,6)
        silla=mesa(site,0,0,naranja,0,'zumo')
        mesa(site,2.523,0,verde,2)
      }else{
        mesa(site,-1.375,0,c,k===1?2:0)
        mesa(site,1.375,0,c,k===1?0:4)
      }
      if(real){
        const x=[-381.728,-341.44,-317.48][k]
        cruce(site,x-u,-3.666-v)
        if(k===2)cruce(site,-290.474-u,-3.558-v)
      }
    },k===2?25:12,237)
    yield
  }
  return silla
}

function ficha(t,v){
  if(!t || !v)return
  const {access,face,pitch,carAccess,streetWalk,continueOnFoot}=v
  t.arrival={access,face,pitch,carAccess,streetWalk,continueOnFoot}
}

export function* paseoCostaSol(world){
  const {city}=world,real=city.survey
  const zona=city.vistasBarrio?.get('El Zapillo')
  if(!zona?.has('TresTorres') || !real && city.map.source!=='local')return
  const locales=yield* frenteCostaSol(city)
  if(!locales.zumo || !locales.india || !locales.plaza)return
  const silla=yield* terrazas(world)
  const {vista,enlazar}=paseoBarrio(city,'El Zapillo',hora)
  const calle=real?p(-320.855,-35.063):p(-323.949,-45.611)
  const galeria=real?p(-320.596,-30.817):p(-323.66,-35.51)
  const boca=real?p(-319.8,-12.031):p(-323.664,-20.48)
  const plaza=real?p(-332.749,-13.21):p(-333.904,-19.582)
  const india=real?p(-310.42,-13.035):p(-315.885,-22.146)
  const coto=real?[p(-295.84,-37.186),p(-294.621,-33.462),p(-288.961,-16.633),p(-289.057,-13.33)]:
    [calle,galeria,boca]
  const costa=real?[p(-385.365,-18.512),p(-383.752,-12.982)]:[p(-373.276,-23.469),p(-368.43,-23.587)]
  const zumos=real?p(-377.467,-12.966):p(-351.377,-24.273)
  const giro=real?[p(-381.728,-12.753),p(-381.728,-6.315),p(-381.728,-1.827)]:
    [p(-356.084,-23.498),p(-360.676,-19.405),p(-360.585,-8.708),p(-360.693,-.694)]
  const entrada=real?[calle,galeria,boca]:[calle,p(-323.76,-41.37),galeria,boca]
  const salir=real?[...costa,zumos]:[...costa,p(-361.477,-23.867),zumos]
  const acceso=real?[p(-292.9,-37.304),...coto.slice(1)]:[p(-287.48,-3.041),p(-287.648,.924)]
  const pasarela=mar(-287.86,real?1.367:3.71),arena=mar(-287.86,22.464),oeste=mar(-344.67,1.367)
  const tahiti=mar(real?-381.728:-379.928,1.367)
  const orilla=real?[...acceso,p(-290.474,-6.339),p(-290.474,-1.612),pasarela]:[...acceso,pasarela]
  const inicio=vista('PatioNaveros',patio+' hacia el mar',galeria,boca,-.133,entrada.slice(0,-2),
    {aliases:['Costa del Sol','El Zapillo']})
  ficha(locales.plaza,vista('PlazaPlaya','Terraza de Plaza Market Playa',plaza,locales.plaza.wall,-.249,entrada))
  ficha(locales.india,vista('IndiaPlaya','Los toldos de La India Playa',india,locales.india.wall,-.22,coto))
  ficha(locales.zumo,vista('Martinez','Mostrador de Martínez',zumos,locales.zumo.wall,-.168,salir))
  vista('ZumoMartinez','Zumo de naranja junto al mar',silla.cafe.stand,p(real?-376.48:-350.39,4),.072,
    salir,{seat:silla,
      activityInfo:{group:'cafe',icon:'cafe',title:'Tomar un zumo de naranja',venue:'Martínez · El Zapillo',
        hint:'Siéntate a la sombra del toldo amarillo frente al mar.',
        aliases:'The Martinez Juice Company batidos terraza playa paseo marítimo Costa del Sol'}})
  const torre=real?[...costa,...giro]:[costa[0],p(-378.356,-20.636),p(-383.041,-14.442),p(-383.041,.378)]
  vista('Tahiti','El edificio Tahití y la primera línea',tahiti,p(-397.44,-19),-.414,torre)
  vista('PasarelaPoniente','La pasarela de poniente',mar(-344.67,13.314),mar(-347.316,38),.052,
    [...entrada,real?p(-317.48,-10.65):p(-328.089,-12.242),
      real?p(-317.48,-1.641):p(-327.868,.565),mar(real?-317.48:-327.868,1.367),oeste])
  const fin=vista('ArenaZapillo','Desde la arena hacia el Tahití',arena,p(-377.353,-12.36),-.092,orilla,
    {aliases:['Playa de El Zapillo','Coto de Doñana','Playa de San Miguel']})
  if(!inicio || !fin)return
  const ruta=walkingPath(galeria),ramales=[]
  ruta.leg(patio,boca)
  if(real)ruta.leg(paseo,p(-330.231,-11.974),plaza,p(-365.1,-13.324))
  else ruta.leg(paseo,plaza,p(-341.08,-19.425),p(-343.533,-24.102))
  ruta.leg('Terraza de Martínez',zumos,...giro,tahiti)
  if(!real)ruta.leg(paseo,mar(-360.693,1.367))
  ruta.leg(paseo,oeste,mar(-317.48,1.367),pasarela)
  ruta.leg('Playa de El Zapillo',mar(-287.86,9.816),arena)
  ramales.push([paseo,boca,india])
  if(real){
    const playmar=zona.get('Playmar')
    if(playmar)ramales.push([paseo,pasarela,mar(-222.58,1.353),playmar.access])
  }
  const camino=inicio.parkWalk=fin.parkWalk={points:ruta.points,edges:ruta.edges,hour:hora,
    activity:'PaseoCostaSol',from:patio,to:'Arena de El Zapillo',
    aliases:'Costa del Sol Tahití Zapillo Paseo Marítimo Carmen de Burgos Martínez Playa',
    hint:'Sal al paseo, gira hacia el toldo amarillo y busca los balcones del Tahití. Vuelve por el lado del mar hasta la pasarela de madera'}
  yield* enlazar(camino,[],ramales)
}
