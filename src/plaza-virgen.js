import { M } from './mesh.js'
import { along, distance, offset, TAU } from './math.js'
import { letters } from './lettering.js'
import { arboles, flores, isla, plaza, rueda, solado, visita } from './plazas.js'
import { ribbon } from './suelo.js'
import { nozzle } from './familias.js'

const piedra=0xefdcc0,cal=0xfcf1dc,bronce=0x4c6254,hierro=0x2b3937
export const glorieta=[-97.82,299.73,.3626]
const plan={
  real:glorieta,local:[-115.5,309,1.598],
  // Del acceso del Milagro al zaguán de la Escuela de Arte. El último
  // paño enlaza con la acera, sin cubrir la calzada de Martínez Almagro.
  borde:[[-8.724,-52.767],[4.17,-56.727],[7.39,-55.061],[14.474,-22.123],[14.678,-20.852],
    [14.325,-20.654],[17.507,7.637],[36.101,5.225],[38.786,23.693],[35.26,23.084],
    [-9.96,19.351],[-8.461,2.777],[-5.89,-11.436],[-4.554,-23.667],[-6.188,-38.276]],
  reducido:[[-8.574,-17.554],[8.574,-17.554],[8.574,6.937],[-8.574,6.937]]
}

// Dos pequeñas composiciones de bulto redondo. Las flores y el seto dejan
// a la vista las peanas desde el eje que va de la fuente a la iglesia.
function madre(m){
  m.box(0,.277,.163,1.518,.698,1.572,0xcfbeaa,M.marble)
  m.box(0,.638,.169,1.603,.111,1.641,cal,M.marble)
  const forma=(x,y,z,w,h,d)=>m.ellipsoid(x,y,z,w,h,d,piedra,M.marble,14,9)
  forma(0,1.467,-.142,.496,.842,.381)
  forma(0,2.139,-.086,.468,.381,.291)
  forma(-.074,2.593,-.057,.288,.427,.291)
  forma(.027,2.487,.046,.26,.282,.299)
  for(const s of [-1,1]){
    const pierna=[s*.569,.861,.522]
    m.tube([s*.212,.934,-.117],pierna,.282,.184,piedra,M.marble,12)
    forma(...pierna,.183,.19,.207)
    m.tube(pierna,[-s*.199,.801,.883],.17,.109,piedra,M.marble,12)
    forma(-s*.277,.787,.913,.193,.094,.1)
    const brazo=[s*.487,1.571,.187]
    m.tube([s*.268,2.203,-.095],brazo,.211,.152,piedra,M.marble,12)
    forma(...brazo,.148,.156,.168)
    m.tube(brazo,[s*.066,1.619+.174*s,.478],.146,.092,piedra,M.marble,12)
    forma(s*.081,1.616+.174*s,.463,.212,.112,.13)
  }
  forma(.104,1.924,.303,.214,.359,.201)
  forma(.206,2.224,.366,.201,.232,.199)
  m.tube([.121,2.172,.414],[-.299,2.421,.209],.099,.071,piedra,M.marble,10)
}

function dominico(m){
  m.box(0,.79,0,.842,1.938,.731,piedra,M.marble)
  m.box(0,1.781,0,.934,.103,.794,cal,M.marble)
  letters(m,'P. BALLARÍN',[0,1.192,.372],[1,0],.728,.121,bronce)
  m.post(0,1.826,0,.334,.298,bronce,M.metal,12,.37)
  m.ellipsoid(0,2.205,-.015,.519,.23,.282,bronce,M.metal,16,8)
  m.post(0,2.232,.057,.342,.192,bronce,M.metal,9,.097)
  m.ellipsoid(0,2.673,.094,.179,.261,.201,bronce,M.metal,14,9)
  m.ellipsoid(0,2.536,.142,.162,.126,.159,bronce,M.metal,11,7)
  m.tube([0,2.702,.268],[0,2.591,.331],.037,.036,bronce,M.metal,7)
  for(const s of [-1,1]){
    m.tube([.034*s,2.134,.264],[.371*s,2.356,.167],.035,.069,bronce,M.metal,8)
    m.ellipsoid(.177*s,2.655,.076,.048,.077,.053,bronce,M.metal,6,6)
  }
}

function surtidor({m,city,prop,x,y,z}){
  const n=city.survey?8:32
  const radio=1.744,boquilla=city.survey?1.204:.761
  m.post(0,-.489,0,.912,radio,piedra,M.ashlar,n)
  m.post(0,.357,0,.17,radio+.08,cal,M.marble,n)
  m.post(0,.483,0,.062,radio-.154,0x378996,M.water,n)
  for(let i=0;i<5;i++){
    const a=TAU*i/5
    nozzle(m,boquilla*Math.cos(a),.562,boquilla*Math.sin(a),.686,10+i*.271,y)
  }
  m.post(0,.501,0,.624,.235,cal,M.marble,10,.187)
  if(city.survey){
    m.post(0,.841,0,.296,.236,piedra,M.ashlar,24,.969)
    m.post(0,1.123,0,.118,1.003,cal,M.marble,24)
    m.post(0,1.222,0,.026,.87,0x569b9f,M.water,24)
  }else m.post(0,1.072,0,.164,.195,piedra,M.marble,16,.508)
  nozzle(m,0,1.245,0,.94,10,y)
  prop(0,0,radio+.084,1.185)
  ;(city.fuentesBarrio??=[]).push({x,z,index:10})
}

function arriate(site,x,l,r,s){
  const w=2.63,{m,h}=site
  const p=[[x-w/2,l],[x+w/2,l],[x+w/2,r],[x-w/2,r]]
  isla(site,p,0x67854c,.09)
  ribbon(site,p,.347,0x457630,M.grass,.085,true,.358)
  for(const q of [l+1.53,r-1.6])flores(site,[x-.56,q],[x+.56,q+.374],s>0?0xc38f44:0xce795b)
  for(let j=0;j<=4;j++){
    const u=x+s*.697,v=l+(r-l)*(j+.433)/5
    m.ellipsoid(u,h(u,v)+.337,v,.546,.424,.496,j%2?0x537a39:0x566a38,M.grass,8,4)
  }
}

// Las cicas junto a las verjas se abren hasta casi tocar el seto.
// La misma textura de las palmeras se reparte sobre hojas más cortas.
function cica({m,h,rng},x,z){
  const y=h(x,z)+.497
  m.post(x,y-.438,z,.477,.155,0x896245,M.palm,8,.176)
  const fase=rng()*TAU
  for(let i=0;i<17;i++){
    const a=fase+i*2.39996,u=Math.cos(a),v=Math.sin(a),l=1.194-i*.044
    const hoja=(t,s)=>{
      const w=s*(.157+.084*Math.sin(t*Math.PI)),r=t*l
      return [x+r*u-v*w,y+t*(1.459+i*.032)-t*t*1.393,z+r*v+u*w]
    }
    for(let k=0;k<4;k++){
      const p=k/4,q=p+.25
      m.quad(hoja(p,-1),hoja(q,-1),hoja(q,1),hoja(p,1),i%3?0xb7c987:0x98b478,M.frond,[p,0,q,1],[0,1,0])
    }
  }
}

// Setos recortados de la glorieta. La cara que da al paseo es recta,
// mientras que la exterior se abre hacia la fuente siguiendo los ficus.
function bordura(site,x,l,r,s){
  const {m,h,rng}=site,interior=x-1.339*s
  const p=[[interior,l],[x+s*(s>0?1.249:.82),l],[x+s*2.489,r],[interior,r]]
  isla(site,p,0x758749,.089)
  ribbon(site,p,.416,0x548134,M.grass,.081,true,.424)
  for(let j=0;j<p.length;j++){
    const a=p[j],b=p[(j+1)%p.length],d=distance(a,b)
    const n=Math.ceil(d/2)
    for(let i=0;i<n;i++){
      const u=along(a,b,i/n),v=along(a,b,(i+1)/n)
      const poste=(q,y)=>[q[0],h(...q)+y,q[1]]
      const fuera=([x,z])=>[x+.241*(b[1]-a[1])/d*s,z+.241*(a[0]-b[0])/d*s]
      const e=fuera(u),f=fuera(v)
      m.quad(poste(e,.074),poste(f,.074),poste(f,.469),poste(e,.469),hierro,M.rail,[0,0,d/n,.992])
      m.tube(poste(e,.468),poste(f,.468),.018,.018,hierro,M.metal,4,false)
    }
  }
  for(const z of [l+1.481,r-1.414]){
    cica(site,x+s*.47,z)
    flores(site,[x-.549,z+1.047],[x+.56,z+1.071],s>0?0xbd6f47:0xbc5a63)
  }
  for(const v of [-26.298,-21.664,-16.429,-11.207]){
    const u=x+s*(.532+rng()*.491)
    m.ellipsoid(u,h(u,v)+.352,v,.859,.532,.773,rng()>.5?0x527b35:0x7d573c,M.grass,8,4)
  }
}

function mobiliario(site){
  const {m,city,p,h,a}=site
  // La diagonal peatonal del plano atraviesa los bancos de poniente.
  // El paso útil va entre las dos hileras y a ambos lados de los faroles.
  const pie=(x,z,tipo,r,alto,giro=0)=>{
    const q=p(x,z)
    if(city.collision(...q,.79) || city.net.surface(...q,.768,true))return
    const o=city.prop(tipo,...q,a+giro,r,alto)
    o.finish={family:'forja',paint:hierro,rejilla:tipo==='bench'}
    return o
  }
  for(const s of [-1,1]){
    for(const z of [-29.342,-22.653,-14.207,-8.554]){
      pie(s<0?-1.925:4.791,z,'bench',.47,.937,-s*Math.PI/2)
    }
  }
  for(const [x,z] of [[.157,-32.379],[.841,-19.003],[1.933,-4.227],[10.082,-24.352],[13.657,-12.584],[13.835,5.222]]){
    if(!pie(x,z,'lamp',.12,4.655))continue
    m.post(x,h(x,z)-.057,z,.399,.242,hierro,M.metal,8,.192)
    m.post(x,h(x,z)+.342,z,.111,.21,hierro,M.metal,8,.171)
  }
}

function ficus(site){
  const {city,a}=site
  arboles(site,[[-6.207,-2.433],[8.713,-9.442],[7.176,-24.568],[-5.349,-17.283]],'ficus',6.572)
  for(const o of city.obstacles.scan(-116,249,-76,318)){
    if(o.type!=='tree' && o.type!=='palm')continue
    const [u,v]=offset([0,0],o.x-site.x,o.z-site.z,-a)
    if(Math.abs(u)>9.7 || v>13.26 || v< -48.1)continue
    const y=city.land.base(o.x,o.z)
    // Conservar los pies y su radio. La palmera junto al quiosco y la
    // de la entrada del colegio sobresalen de la doble hilera recortada.
    if(v< -44 || v>9 && u>0 && u<2){
      Object.assign(o,{type:'palm',height:8.48,y:y+.029})
      continue
    }
    const jardin=v>=-32.62 && v<=-6.216 && Math.abs(u-1.4)<7.858
    Object.assign(o,{type:'tree',yaw:a,copa:'ficus',height:v< -4?6.458:7.421,poda:true,
      anchoCopa:v< -4?2.492:2.739,y:y+(jardin?.089:.029)})
  }
}

function paseo(site,borde){
  const {city,h,p,m,tree}=site,real=city.survey
  solado(site,borde,real?0xdbcab7:0xe9d9c0,M.paving,.029,3.54)
  if(!real)for(const r of [2.242,2.853])ribbon(site,rueda(0,0,r,32),.157,0xad755a,M.tile,.046,true)
  surtidor(site)
  if(real){
    ficus(site)
    mobiliario(site)
  }else{
    for(const s of [-1,1])arboles(site,[[s*6.06,-2.61],[s*6.06,-13.795],[s*5.743,4.382]],'ficus',6.451)
  }
  const fila=real?[-32.618,-6.216]:[-15.905,-.683]
  for(const s of [-1,1]){
    const x=real?s>0?6.983:-4.117:5.991*s
    if(real)bordura(site,x,...fila,s)
    else arriate(site,x,...fila,s)
    const u=x-.326*s,v=(fila[0]+fila[1])/2+(real?.648:.113)
    site.at(u,v,Math.PI*.5*s,s>0?()=>dominico(m):()=>madre(m))
    site.rect(u-.154*s,v,s>0?.883:1.482,s>0?.948:1.571,s>0?2.945:3.027)
    if(!real)for(const k of [-12.859,-3.713]){
      const banco=x-s*2.077
      tree(banco,k,'bench',.934,Math.PI*.5*-s)
    }
  }
  if(!real)for(const x of [-3.621,3.621]){
    const z=1.792
    if(city.collision(...p(x,z),.435) || city.net.surface(...p(x,z),.354))continue
    m.post(x,h(x,z)-.068,z,.744,.266,cal,M.marble,8,.164)
    m.post(x,h(x,z)+.553,z,.213,.181,hierro,M.metal,8,.128)
    tree(x,z,'lamp',4.942)
  }
  visita(site,'Centro','JardinesMar','Jardines de la Virgen del Mar',real?[2.184,-11.876]:[1.863,-4.756],
    real?[-4.489,-18.95]:[-6.109,-8.374],.023,12.729,['Monumento a la Madre','Padre Ballarín','Jardín de Santo Domingo'])
}

export function plazaVirgen(world){
  plaza(world,plan,paseo,61,258)
  const centro=world.city.vistasBarrio?.get('Centro')
  const jardines=centro?.get('JardinesMar'),templo=centro?.get('VirgenMar')
  if(world.city.survey){
    if(jardines)jardines.carAccess=[-102.22,283.54]
    if(templo)templo.carAccess=[-82.45,334.79]
  }
  if(jardines)jardines.nombres=['Plaza de la Virgen del Mar','Plaza de Santo Domingo','Fuente de la Virgen del Mar']
  if(templo)templo.nombres=['Santo Domingo','Iglesia de Santo Domingo','Virgen del Mar','Plaza Virgen del Mar 4','Templo de la Patrona','Patrona de Almería']
}
