import { views } from './arrivals.js'
import { linkFootpaths } from './enlaces-pie.js'
import { distance, nearest, offset } from './math.js'
import { districtView } from './parcelas.js'
import { connectStreet, walkingPath } from './paseos.js'
import { districtEntry } from './rincones.js'
import { vistaBarrio } from './vistas-barrio.js'

const market='El Quemadero',ring='Plaza de Toros'

export function* connectRestoy(city){
  const plan=city.quemadero,home=city.districtViews?.get(market)
  if(!plan || !home)return
  const {x,z,r,a}=city.land.arena
  const gate=d=>offset([x,z],0,d,a+Math.PI/2)
  const sol=(d,u=0)=>offset([x,z],u,d,a-Math.PI/2)
  const vilches=d=>offset([x,z],0,d,a)
  // La vista de llegada coincide con lugar=11&vista=Ruedo en ambos planos.
  const entry=city.entrances.get(11)
  const [,access,face,pitch]=views.Ruedo
  const world=p=>entry?.transform?entry.transform(p):p
  const carAccess=entry?.carAccess||[95,-645]
  const sand={key:'Ruedo',description:'Ruedo',access:world(access),face:world(face),pitch,carAccess}
  // El eje de Restoy desemboca en Sombra o Palcos. Sol está al otro
  // lado del coso, frente a la calle Usandizaga del plano incluido.
  const east={key:'Sol',description:'Puerta de Sol',access:city.survey?sol(56.42,-3.276):sol(60.244,-2.943),
    face:sol(r+2.724),pitch:city.survey?-.19:-.265,
    carAccess:city.survey?sol(49.106,-3.276):[162.19,-716]}
  districtView(city,ring,'Puerta de Sombra',gate(26.28),[x,z],-.039,
    {carAccess,angles:[sand,east],aliases:'Palcos Restoy Vilches'})
  const shade=city.districtViews.get(ring)
  if(!shade?.angles.includes(sand))return
  const {points,edges,leg}=plan.path
  const entrance=points.slice(points.indexOf(plan.crossings.at(-1)))
  const door=gate(r+4.8)
  leg('Puerta de Sombra',door,shade.access,gate(22))
  leg('Ruedo',[x,z],sand.access)
  const walk=plan.walk={points,edges,onCrossing:plan.onCrossing,from:'Abastos',to:'Ruedo',
    icon:'market',activity:'Restoy',aliases:'calle Restoy Puerta de Sombra Palcos'}
  plan.links=[
    {access:home.access,goal:districtEntry(ring,'Ruedo'),label:'GPS al ruedo'},
    {access:sand.access,goal:districtEntry(market),label:'GPS al mercado'}
  ]
  home.parkWalk=sand.parkWalk=walk
  connectStreet(city,home,...(city.survey?[]:points.slice(1,3).reverse()))
  const stall=home.angles.find(a=>a.scale)
  if(stall){
    connectStreet(city,stall,...(home.streetWalk?.points.slice(1)||[home.access]))
    // Al terminar un pedido se sale directamente por la plaza sin buscar
    // una calle en el lado opuesto de la manzana.
    walk.leadIn={points:[stall.access,...points],edges:[{road:{name:home.description}},...edges]}
  }
  connectStreet(city,shade,...entrance,door)
  connectStreet(city,sand,...entrance,door,shade.access,gate(22),[x,z])
  if(!shade.angles.includes(east))return
  connectStreet(city,east,east.carAccess)
  const main={access:entry?.access||[95,-649],description:'Puerta Grande'}
  connectStreet(city,main,city.survey?vilches(49.012):carAccess)
  const streets=[sand,main,east].map(t=>t.streetWalk)
  if(streets.some(t=>!t))return
  const [west,south,sun]=streets
  for(const punto of [shade,sand,east])punto.continueOnFoot=true
  // Mantener la llegada del barrio dentro del túnel. La fachada se ve
  // completa desde la acera opuesta, antes del paso de Calvario.
  if(city.survey){
    const palcos={key:'Palcos',description:'Exterior de la Puerta de Sombra',access:gate(54),face:gate(26.28),
      pitch:-.198,carAccess:gate(50),continueOnFoot:true,aliases:'Palcos Calvario Restoy',hour:15.751}
    connectStreet(city,palcos,west.points[0])
    if(palcos.streetWalk && vistaBarrio(city,ring,palcos))streets.push(palcos.streetWalk)
  }
  // Desde la isleta evitar el pedestal por poniente y usar el paso
  // marcado de Vilches, frente a la heladería del número 33.
  const cafe=city.vistasBarrio?.get(ring)?.get('CafeJijona')
  const lado=(u,d)=>offset([x,z],u,d,a)
  const bordillo=lado(-.91,61.65),acera=lado(-10.56,61.65)
  if(cafe){
    const tramo=[main.access,lado(-.91,58.4),bordillo,acera]
    connectStreet(city,cafe,...tramo)
    if(cafe.streetWalk){
      const llegada=walkingPath(carAccess)
      llegada.leg('Avenida de Vilches',...tramo.slice(0,3))
      llegada.leg('Paso de peatones',acera)
      llegada.leg(cafe.description,cafe.access)
      cafe.carAccess=carAccess
      cafe.continueOnFoot=true
      cafe.streetWalk.leadIn=llegada
    }
  }
  const cruces=(u,v)=>plan.onCrossing(u,v) || distance([u,v],south.points[0])<8.87 ||
    distance([u,v],sun.points[0])<6.982 || !!cafe && nearest(u,v,bordillo,acera).d<1.46
  // El GPS entre los tres túneles usa el centro de la arena. Encontrar
  // la calle más cercana desde el albero llevaría a través del graderío.
  const pasos=[
    ['Puerta Grande',city.survey?south.points[0]:main.access,vilches(r+4.4),vilches(21.3),[x,z]],
    ['Ruedo',vilches(21.3),sand.access],
    ['Puerta de Sol',city.survey?sun.points[0]:east.access,sol(r+4.8),[x,z]]
  ]
  // Compartir los túneles con la llegada de Restoy, sin cambiar el
  // destino del paseo del mercado, que termina en la arena.
  const travesia=walkingPath(east.access)
  if(city.survey)travesia.leg('Circunvalación Plaza de Toros',sun.points[0])
  travesia.leg('Puerta de Sol',sol(r+4.8))
  travesia.leg('Ruedo',[x,z],gate(22))
  travesia.leg('Puerta de Sombra',shade.access)
  east.parkWalk=shade.parkWalk={points:travesia.points,edges:travesia.edges,activity:'SolYSombra',
    from:'Puerta de Sol',to:'Puerta de Sombra',aliases:'Plaza de Toros ruedo Palcos',
    hint:'Entra por el túnel de Sol y cruza el albero hasta el de Sombra'}
  if(cafe?.streetWalk){
    streets.push(cafe.streetWalk)
    pasos.push(['Avenida de Vilches',south.points[0],main.access])
  }
  yield* linkFootpaths(city,[],pasos,streets,cruces)
  east.parkWalk.canJoin=sun.canJoin
}
