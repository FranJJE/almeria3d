import { barLubrin } from './lubrin.js'
import { offset } from './math.js'
import { nuevosMinisterios } from './nuevos-ministerios.js'
import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { oliveros } from './plazas-plan.js'

const barrio='Oliveros',hora=11.848
const norte=[[311.511,529.929],[316.196,528.961],[320.881,527.993]]
const canonigo=[[329.819,538.037],[330.594,542.284],[331.368,546.531]]
const alberti=[[325.974,551.886],[321.473,552.98],[316.972,554.075]]
const balboa=[[322.118,501.698],[321.276,505.32],[320.434,508.942]]
const lirola=[[314.624,553.547],[315.331,556.966],[316.038,560.385]]

export function* paseoOliveros(world){
  const {city}=world,real=city.survey
  const zona=city.vistasBarrio.get(barrio),banco=zona?.get('BancoVillaespesa'),biblioteca=zona?.get('Villaespesa')
  const fuente=zona?.get('FuenteOliveros'),iglesia=zona?.get('SantaTeresa'),juegos=zona?.get('JuegosOliveros')
  if(!banco?.streetWalk || !biblioteca?.streetWalk || !iglesia || !fuente || !juegos)return
  const junta=nuevosMinisterios(world)
  yield
  const bar=barLubrin(world)
  if(!bar?.silla || !junta)return
  yield
  const {p:m}=junta,{p:b,silla}=bar,origen=real?oliveros.real:oliveros.local
  const p=(u,v)=>offset(origen,u,v,origen[2])
  const {llegar,vista,enlazar}=paseoBarrio(city,barrio,hora)
  const eje=biblioteca.streetWalk.points
  const machado=[banco.streetWalk.points[1],eje[0],eje[1]]
  const portal=vista('NuevosMinisterios','Nuevos Ministerios',m(real?-2.062:0,real?4.657:3.481),m(.21,0),-.232,eje,
    {aliases:['Hermanos Machado 4','Edificio de Servicios Múltiples']})
  const pie=real?[alberti[1],alberti[0]]:[lirola[1],lirola[0]]
  const acera=real?b(.193,6.553):b(-4.52,2.573)
  const quicio=real?[b(5.831,6.069),b(5.518,1.015),b(4.723,1.015)]:[b(-4.524,1.314)]
  const mostrador=vista('BarLubrin','El toldo de Rafael Alberti',real?b(-.539,.994):b(-3.618,1.314),
    b(.035,0),-.082,[...pie,acera,...quicio],{aliases:['Bar Lubrín','Rafael Alberti 9']})
  const mesa=vista('CafeLubrin','Una mesa en el Lubrín',silla.cafe.stand,b(.124,0),-.096,[...pie,acera],{
    seat:silla,activityInfo:{group:'cafe',icon:'cafe',venue:'Cafetería Lubrín · Oliveros',
      hint:'Descansa frente a Santa Teresa antes de llegar al parque.',aliases:'Tostadas Rafael Alberti'}})
  if(!portal || !mostrador || !mesa)return
  for(const [t,v] of [[junta.t,portal],[bar.t,mostrador]]){
    const {access,face,pitch,streetWalk,carAccess,continueOnFoot}=v
    t.arrival={access,face,pitch,streetWalk,carAccess,continueOnFoot}
  }
  const camino=walkingPath(banco.access)
  camino.leg('Biblioteca Villaespesa',...banco.streetWalk.points.slice(1).reverse())
  camino.leg(real?'Calle Hermanos Machado':'Avenida de la Estación',...eje,portal.access)
  let parque
  if(real){
    const esquina=[303.638,505.281]
    vista('Alberti','Nuevos Ministerios desde Rafael Alberti',[326.44,531.14],[294.33,517.82],-.265,
      [norte[1],norte[2]])
    camino.leg('Nuevos Ministerios',m(-16.921,3.31),esquina)
    camino.leg('Calle Rafael Alberti',...norte,[322.98,531.65])
    camino.leg('Calle Canónigo Molina Alonso',...canonigo,acera)
    llegar(iglesia,[...pie,acera])
    camino.leg('Santa Teresa',iglesia.access,...alberti)
    parque=[[318.889,558.544],[323.327,578.569],p(29.325,-7.329),p(27.29,-2.734),p(10.113,-2.916),p(1.046,8.487)]
    llegar(fuente,[alberti[1],alberti[2],...parque])
  }else{
    camino.leg('Calle de Núñez de Balboa',[325.232,488.643],[325.991,500.946],...balboa,
      [318.651,509.756],[310.548,507.81],[305.489,505.534],[298.246,516.852],[288.975,531.577],[291.672,557.426],acera)
    llegar(iglesia,[lirola[1],lirola[2]])
    camino.leg('Calle de Juan Lirola',...lirola,iglesia.access)
    parque=[p(-39.617,-17.916),p(-44.979,-15.087),p(-46.214,-3.872),p(-41.776,-4.205),
      p(-27.18,-3.591),p(-7.685,-3.472),p(-5.944,1.465),p(1.046,8.487)]
    llegar(fuente,[lirola[1],lirola[2],iglesia.access,...parque])
  }
  camino.leg('Parque de Oliveros',...parque,fuente.access)
  const zonaInfantil=[p(-.762,15.618),p(-23.613,16.101)]
  llegar(juegos,[...fuente.streetWalk.points,...zonaInfantil])
  const paseo=banco.parkWalk=fuente.parkWalk={points:camino.points,edges:camino.edges,hour:hora,
    activity:'PaseoOliveros',from:'Banco de lectura',to:'Fuente de Oliveros',
    aliases:'Jardines de Oliveros Biblioteca Villaespesa Santa Teresa Nuevos Ministerios Lubrín',
    hint:'Cruza frente a la biblioteca, pasa junto al toldo granate y busca el surtidor entre las jacarandas'}
  yield* enlazar(paseo,real?[machado,norte,canonigo,alberti]:[machado,balboa,lirola])
}
