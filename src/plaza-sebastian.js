import { contorno, frente } from './levante-arquitectura.js'
import { clamp, offset, pose } from './math.js'
import { M } from './mesh.js'
import { linkFootpaths } from './enlaces-pie.js'
import { vistaBarrio } from './vistas-barrio.js'
import { papelera, pasoPeatones } from './mobiliario.js'
import { connectStreet, walkingPath } from './paseos.js'
import { plaza, solado, visita } from './plazas.js'
import { espera, parterre } from './sebastian-esculturas.js'
import { paving, ribbon, surface } from './suelo.js'
import { mesaCalle } from './terrazas-centro.js'

// Eje X paralelo a los portales 1 y 2. La punta occidental se abre en
// dos carriles, uno de ellos hacia la plaza de la puerta de Purchena.
const plan={real:[98,-231,-.486],borde:[[-39.574,-16.081],[-11.173,-22.403],[-9.923,-21.762],
  [-7.797,-6.661],[16.549,-6.664],[16.211,-.807],[15.822,1.537],[13.016,19.231],
  [5.934,15.872],[-10.939,8.589],[-21.493,2.966],[-29.337,-1.154],[-38.792,-5.398],
  [-41.093,-8.337],[-41.642,-11.194],[-41.062,-14.163]]}
const piso=.134,metal=0x5d5e60,acero=0x888684,gris=0x969493,miel=0xffdb9c

function farola({m,at,prop,city,p,y,h},u,v){
  at(u,v,0,()=>{
    m.post(0,-.071,0,.853,.103,metal,M.metal,8,.089)
    m.post(0,.761,0,3.376,.065,metal,M.metal,8,.057)
    for(const s of [-1,1])m.tube([0,4.035,0],[.386*s,5.104,0],.037,.026,metal,M.metal,6)
    m.post(0,5.061,0,.039,.368,miel,M.lamp,12)
    m.post(0,5.097,0,.089,.492,metal,M.metal,12,.389)
    m.post(0,5.183,0,.047,.386,acero,M.metal,12,.148)
  })
  prop(u,v,.113,5.229)
  city.fixture(p(u,v),y+h(u,v)+5.04,1.234)
}

function pivote({m,at,prop},u,v){
  at(u,v,0,()=>{
    m.post(0,.021,0,.936,.066,acero,M.chrome,8,.061)
    m.post(0,.792,0,.043,.069,0xe0d1ad,M.metal,8)
    m.post(0,.929,0,.046,.069,gris,M.metal,8)
  })
  prop(u,v,.087,.97)
}

// Tres huellas largas. El desnivel se pierde por los dos extremos
// para que se pueda subir por la terraza o por el lado de Triunfo.
const sobre=u=>clamp((11.651-Math.abs(u))/3.446,0,1)
function peldaño(site,v0,v1,sube,c){
  const {m,p,city,y,h,a,on}=site
  const w=11.651,z=(v0+v1)/2,d=v1-v0
  const altura=(u,v)=>h(u,v)+piso+.006+sube*sobre(u)
  const punto=(u,v)=>[u,altura(u,v),v]
  const suelo={...site,on:punto}
  paving(suelo,[[-w,v0],[w,v0],[w,v1],[-w,v1]],c,M.paving,0,4.783,[],.968)
  city.addStep(...p(0,z),2*w,d,a,y,(u,v)=>altura(u,v+z))
  for(let i=0;i<24;i++){
    const u=w*(i/12-1),t=u+w/12
    m.quad(on(u,v1,piso-.082),on(t,v1,piso-.082),punto(t,v1),punto(u,v1),0x897f77,M.granito)
  }
}

function graderio(site){
  const {m,city,p,h,y,a,tree}=site
  peldaño(site,-2.083,-1.644,.074,0xb7aca8)
  peldaño(site,-2.493,-2.083,.148,0xc0b5b1)
  peldaño(site,-6.644,-2.493,.222,0xc4bdba)
  for(const [u,altura] of [[-7.186,7.103],[-.443,7.993],[6.201,7.343],[13.112,6.967],[-33.023,6.425]]){
    const v=u< -25?-9.336:-3.341
    const pie=tree(u,v,'tree',altura)
    if(!pie)continue
    pie.copa='redonda'
    const t=piso+.041+.222*sobre(u)
    m.box(u,h(u,v)+t-.048,v,1.278,.113,1.204,0x766f64,M.granito)
    m.floor(u,h(u,v)+t+.024,v,1.124,1.069,0x554b44,M.rejilla,[0,0,21,21])
  }
  for(const u of [-4.403,10.177,-36.817])farola(site,u,u< -30?-12.846:-3.282)
  // Los tramos se buscan como bancos normales. El pasamanos enlaza
  // solo los respaldos, sin invadir el espacio para levantarse.
  for(let i=-3;i<=3;i++){
    const u=i*2.013,v=-1.291
    const banco=city.prop('bench',...p(u,v),a+Math.PI,.451,.676)
    banco.y=y+h(u,v)+piso
    banco.finish={family:'prefabricado',paint:0x716966}
    const altura=h(u,v)+piso
    m.box(u,altura+.461,v,1.984,.024,.588,metal,M.metal)
    for(const s of [-1,1])m.box(u+s*.851,altura+.534,v-.21,.041,.242,.067,metal,M.metal)
    const punto=x=>[x,h(x,v)+piso+.659,v-.21]
    m.tube(punto(u-1.007),punto(u+1.007),.061,.061,0x897f74,M.chrome,8)
  }
}

function mesas(site){
  const {m,at,prop}=site
  for(let i=0;i<6;i++)mesaCalle(site,-29.081+i*3.156,-12.823-i*.731,-.228,i,true,0xf1eddf,piso+.032)
  const seat=site.city.cafeSeats.at(-1)
  vistaBarrio(site.city,'Centro',{key:'CafeBarea',description:'Café en la terraza de Barea',seat,
    access:seat.cafe.stand,face:site.p(-19.436,-18.747),pitch:-.105,hour:11.37,
    aliases:['Desayuno en San Sebastián','Terraza de Barea']})
  for(const [u,v] of [[-12.388,-9.271],[8.443,-2.913]]){
    at(u,v,0,()=>m.at(pose(0,piso,0),()=>papelera(m,0x667370,metal)))
    prop(u,v,.267,1.178)
  }
}

function adoquines(site,borde){
  paving(site,borde,0xe0cec1,M.paving,piso,5.862,[],1.147)
  surface(site,borde,piso)
  ribbon(site,[[15.365,1.846],[12.786,18.447]],.294,0xab9d98,M.granito,piso+.012)
  ribbon(site,[[-21.583,2.689],[-10.813,8.214],[6.099,15.581],[12.726,18.746]],.162,gris,M.granito,piso+.019)
  // Bolardos a lo largo del parterre, abiertos al paso adaptado.
  for(let j=0;j<12;j++){
    const [x,z]=offset([-21.326,2.694],j*2.557,0,.451)
    pivote(site,x,z)
  }
  farola(site,-12.033,7.002)
  farola(site,6.456,15.886)
  farola(site,-28.837,-1.499)
}

function puerta(site){
  const {m,on,rect,city,p,y,h}=site
  for(const [d,altura] of [[1.209,.115],[.764,.201]]){
    const l=2.241+d*.319
    solado(site,[[-l,-.039],[l,-.039],[l,d],[-l,d]],0xe5d1b3,M.marble,altura)
    m.quad(on(-l,d,-.077),on(l,d,-.077),on(l,d,altura),on(-l,d,altura),0xceae8b,M.marble)
  }
  for(const s of [-1,1]){
    rect(s*2.922,.298,1.354,.762,6.737)
    for(const u of [1.476,2.872,4.328])pivote(site,s*u,1.727)
    const x=s*6.047
    m.post(x,h(x,1.596)+.004,1.596,.034,.176,0xffdca9,M.lamp,10)
    city.fixture(p(x,1.596),y+h(x,1.596)+2.984,1.649)
  }
}

function murcia(site){
  const {m,at,rect}=site
  for(let j=-9;j<=10;j++){
    const u=j*1.939
    at(u,1.806,0,()=>m.box(0,.301,0,.281,.484,.212,0xada293,M.granito))
    rect(u,1.806,.281,.212,.559)
  }
}

function cruce(site){
  // El sentido de circulación viene de la calle Granada.
  pasoPeatones(site,-1.973,2.104,Math.PI/2)
  for(const s of [-1,1]){
    const z=2.188*s
    site.patch(0,z,2.943,.692,0xd4b397,M.tactile,s>0?.123:.161,.641)
  }
}

export function* plazaSebastian(world,b){
  const p=contorno(b)
  if(p.length!==8)return
  plaza(world,plan,(s,borde)=>{
    adoquines(s,borde)
    graderio(s)
    mesas(s)
  },51,213)
  yield
  const s=plaza(world,plan,s=>{
    parterre(s)
    espera(s,5.264,2.819,piso)
  },26,181)
  visita(s,'Centro','Espera','La Espera · Plaza de San Sebastián',[3.492,3.265],[5.611,1.504],-.044,15.956,
    ['Bronce de Javier Huecas'])
  // El GPS entra por el paso de cebras y rodea el parterre. Proyectar
  // la posición de la estatua sobre la calle atravesaría los setos.
  const vistas=world.city.vistasBarrio.get('Centro')
  const paso=[[114.625,-217.927],[114.384,-222.918],[109.21,-227.264]]
  const atrio=vistas.get('Sebastian'),bronce=vistas.get('Espera'),cafe=vistas.get('CafeBarea')
  for(const [key,nombres] of [
    ['CafeBarea',['Café en la terraza de Barea']],
    ['Sebastian',['San Sebastián','Plaza de San Sebastián','Triunfo de la Inmaculada']],
    ['Espera',['La Espera','Escultura La Espera','La Espera de Javier Huecas','Javier Huecas']]
  ]){
    const vista=vistas.get(key)
    if(!vista)continue
    // Con el nombre completo la escultura tiene preferencia sobre las
    // coincidencias parciales de las calles del entorno.
    vista.nombres=nombres
    const tramo=vista===cafe && atrio?[atrio.access,vista.access]:[vista.access]
    connectStreet(world.city,vista,...paso,...tramo.slice(0,-1))
    if(vista.streetWalk){
      // Aparcar antes del paso sin tapar la rampa de la plaza.
      vista.carAccess=[107.03,-217.48]
      const llegada=walkingPath(vista.carAccess)
      llegada.leg('Plaza de San Sebastián',[107.03,-221.81],paso[2],...tramo)
      vista.streetWalk.leadIn=llegada
      vista.continueOnFoot=true
    }
  }
  if(atrio?.streetWalk && bronce?.streetWalk && cafe?.streetWalk){
    const ruta=walkingPath(bronce.access)
    ruta.leg('Plaza de San Sebastián',atrio.access,cafe.access)
    bronce.parkWalk=cafe.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoSebastian',
      from:'La Espera',to:'Terraza de Barea',aliases:'Plaza de San Sebastián Inmaculada Javier Huecas',
      hint:'Pasa por delante de la iglesia y sube a la terraza de la plaza'}
    const cruce=(x,z)=>Math.abs(x-paso[0][0])<1.53 && Math.abs(z-paso[0][1])<3.93
    yield* linkFootpaths(world.city,[ruta],[],[atrio.streetWalk,bronce.streetWalk,cafe.streetWalk],cruce)
  }
  yield
  for(const [i,dibuja] of [[0,puerta],[7,murcia]]){
    const {x,z,yaw}=frente(p,i)
    plaza(world,{real:[x,z,yaw]},dibuja,23,147)
  }
  plaza(world,{real:[114.625,-217.927,-.0332]},cruce,5,106)
  yield
}
