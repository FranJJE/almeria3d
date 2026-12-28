import { paseoBarrio } from './paseo-barrio.js'
import { walkingPath } from './paseos.js'
import { patioPuche } from './puche-patio.js'
import { galeriasPuche } from './puche-galerias.js'

const barrio='El Puche',hora=15.734
const alboran=[[2886.095,-426.265],[2885.777,-430.763],[2885.459,-435.26]]
const avenida=[2843.491,-537.765],isleta=[2835.221,-536.869]
const mare=[avenida,[2838.884,-537.269],isleta]
const iglesia=[isleta,[2831.572,-536.589],[2826.918,-536.082]]
const nijar=[[2910.827,-423.908],[2907.405,-429.97],[2903.983,-436.032]]
const mariana=[[2830.278,-514.941],[2823.707,-512.179],[2817.136,-509.418]]

export function* paseoGalerias(world){
  const {city}=world,real=city.survey
  const zona=city.vistasBarrio?.get(barrio),mural=zona?.get('MuralPuche'),fin=zona?.get('MadreDeDios')
  const grada=zona?.get('PistaPuche')
  if(!mural?.streetWalk || !grada?.parkWalk || !fin)return
  const casas=yield* galeriasPuche(world)
  if(!casas)return
  const {vias,escalera}=casas,{p}=vias[0]
  const {llegar,vista,enlazar}=paseoBarrio(city,barrio,hora)
  const paso=(q,x,a,b)=>[q(x,a),q(x,0),q(x,b)]
  const bajo=real?paso(p,51.886,2.902,-2.974):paso(p,85.44,5.183,-4.917)
  const cruce=real?paso(p,27.744,2.89,-2.974):paso(p,42.816,5.036,-5.431)
  const escalones=escalera.slice(0,-1)
  const alto=vista('GaleriaPuche','El descansillo de los dúplex',escalera.at(-1),real?p(47.875,-6.493):p(72,-16),.057,
    [bajo[1],bajo[0],...escalones],{aliases:['Puche Sur','escalera de Malagueñas','pasarelas']})
  if(!alto)return
  yield
  const {centro,seat,acceso,face}=patioPuche(world,real?vias[2]:vias[0])
  yield
  const camino=walkingPath(mural.access)
  const salida=mural.streetWalk.points.toReversed()
  const ramales=[['Grada de la pista',...grada.parkWalk.points.slice(grada.parkWalk.points.indexOf(mural.access))],
    ['Escalera de la galería',bajo[0],...escalera],['Banco del patio',centro,acceso]]
  const cruces=[bajo,cruce]
  let desdePatio
  const galeria=real?p(37.72,2.764):p(47.177,5.685)
  const portico=real?p(10.773,-3.119):p(27.27,5.266)
  const calle=real?[cruce[1],cruce[2]]:[cruce[1],cruce[0]]
  vista('Malaguenas','Los puentes de Malagueñas',galeria,real?p(58.32,3.407):p(34.15,-3.114),-.186,
    [cruce[1],cruce[0]])
  vista('PorticoPuche','La entrada a las galerías',portico,real?p(18.337,1.084):p(36.871,-.733),-.286,calle)
  if(real){
    const r=vias[1].p,t=vias[2].p
    const romances=paso(r,74.103,2.912,-2.986),tangos=paso(t,72.557,2.955,-2.931)
    const entrada=r(11.247,3.124),balcon=r(48.732,2.918)
    const toldos=t(38.587,-2.745)
    vista('Romances','Calle Romances bajo los pasadizos',balcon,r(18.712,-.441),-.207,
      [romances[1],romances[0]])
    desdePatio=[tangos[1],tangos[0]]
    vista('Tangos','Calle Tangos hacia Mare Nostrum',toldos,t(9.717,-4.204),-.16,[tangos[1],tangos[2]])
    camino.leg('Murales de Ítaca',...salida.slice(1,-2))
    camino.leg('Calle Mar de Alborán',...alboran,p(50.751,20.44),p(87.513,19.732),p(92.679,14.971))
    camino.leg('Calle Malagueñas',p(93.114,4.628),p(92.679,2.907),bajo[0],galeria,...cruce,portico)
    camino.leg('Avenida Mare Nostrum',p(8.213,-15.977),r(7.094,7.058),entrada)
    camino.leg('Calle Romances',r(28.521,2.92),balcon,...romances)
    camino.leg('Patio de los Tangos',centro,...tangos)
    camino.leg('Calle Tangos',toldos,t(8.177,-3.135),t(7.218,-6.784),avenida)
    camino.leg('Avenida Mare Nostrum',...mare,...iglesia)
    llegar(fin,[iglesia[1],iglesia[2]])
    cruces.push(alboran,romances,tangos,mare,iglesia)
  }else{
    camino.leg('Murales de Ítaca',...salida.slice(1,8),[2896.415,-377.429],[2901.023,-398.452],[2901.775,-412.765])
    camino.leg('Carretera de Níjar',...nijar,[2914.918,-442.684])
    const patio=p(73.224,5.463)
    desdePatio=[bajo[1],bajo[0],patio]
    camino.leg('Casas de El Puche',p(128.66,5.478),p(105.75,5.654),bajo[0],patio)
    camino.leg('Patio de los dúplex',centro,p(69.885,5.512),galeria,cruce[0],portico)
    camino.leg('Placeta de los dúplex',[2870.549,-543.438],[2848.888,-530.955],[2833.292,-521.968])
    const esquina=[2811.359,-517.364]
    camino.leg('Calle Mariana Pineda',...mariana,esquina)
    llegar(fin,[mariana[1],mariana[2],esquina])
    cruces.push(nijar,mariana)
  }
  vista('PatioTangos','El banco del patio de los Tangos',acceso,face,-.139,[...desdePatio,centro],{seat})
  camino.leg('Santa María Madre de Dios',fin.access)
  const paseo=mural.parkWalk=fin.parkWalk={points:camino.points,edges:camino.edges,hour:hora,
    activity:'PaseoGalerias',from:'Murales de Ítaca',to:'Santa María Madre de Dios',
    aliases:'El Puche Sur Malagueñas Romances Tangos dúplex pasarelas galerías',
    hint:'Pasa por el centro vecinal y cruza hacia los dúplex blancos. Hay una escalera junto a la primera galería'}
  city.pistaPuche.pasos=cruces.map(t=>t[1])
  if(!real)city.pistaPuche.pasos.push(nijar[2],p(135.35,5.467))
  yield* enlazar(paseo,cruces,ramales)
}
