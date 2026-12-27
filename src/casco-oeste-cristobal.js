import { M, UP, tint } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { TAU, distance, mix, offset, pose, random, smooth } from './math.js'
import { paving, surface } from './suelo.js'
import { esparto } from './levante-cite.js'
import { agave } from './nature.js'
import { vistaBarrio } from './vistas-barrio.js'
import { connectStreet, walkingPath } from './paseos.js'
import { places } from './almeria.js'
import { gavion, luzDePaso } from './cerro-gaviones.js'
import { barandillaCentral, plazaCerro, zigzag } from './cerro-plaza.js'
import { bajada, giro, jardin, origen, posito } from './cerro-sendas.js'
import { ejesHistoricos, jardinLocal } from './cerro-jardines.js'
import { caminoSanCristobal } from './cerro-camino.js'
import { taludCerro } from './cerro-ladera.js'

const marmol=0xfffaeb, sombra=0xc9bdab, roca=0xe0c2ae, bronce=0x362b26, luz=0xffb258
const centro=city=>city.survey?[-410.99,-273.62,-.7325]:[-404.67,-270.31,-.052]
const nivel=city=>city.land.base(...centro(city))+(city.survey?.839:.951)

// El perfil lejano conserva el alcance de la muralla, pero sus focos
// bañan los dos cuerpos superiores y la talla, dejando el arco en penumbra.
export function sagradoCorazon(world){
  const {city}=world
  if(!city.survey && city.map.source!=='local')return
  const [x,z,a]=centro(city),m=new LandmarkMesh(),base=nivel(city)+.795
  city.solid(x,z,6.42,6.42,a,14.4)
  m.at(pose(x,base,z,a),()=>{
    basamento(m)
    m.at(pose(0,8.876,0),()=>talla(m))
  })
  luzDePaso(m,0,(x,y)=>y-base<5.856?.159:y-base<8.86?.892:1)
  world.attachLandmark(x,z,m,17,2950,0)
}

const arco=(i,r=1.421)=>[-r*Math.cos(Math.PI*i/16),3.081+r*Math.sin(Math.PI*i/16)]
const talud=y=>3.21-y*.081
function basamento(m){
  m.box(0,-.415,0,6.51,.85,6.51,roca,M.plaster)
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
    const p=(u,y,v=0)=>[u,y,talud(y)+v]
    for(const s of [-1,1]){
      const l=s*1.421
      m.quad(p(l,0),p(s*talud(0),0),p(s*talud(5.8),5.8),p(l,5.8),0xefdacd,M.ashlar,[0,0,.43,1.56],[0,.081,1])
      m.quad(p(l,0),[l,0,1.421],[l,3.081,1.421],p(l,3.081),sombra,M.ashlar,[0,0,.58,1.22],[-s,0,0])
    }
    for(let i=0;i<16;i++){
      const [x,y]=arco(i),[u,h]=arco(i+1)
      m.quad(p(x,y),p(u,h),p(u,5.8),p(x,5.8),0xefdacd,M.ashlar,[x*.274,y*.269,u*.274,1.56])
      m.quad(p(x,y),[x,y,1.421],[u,h,1.421],p(u,h),0xd6c6ab,M.ashlar,[i*.12,0,(i+1)*.12,.55])
    }
  })
  m.box(0,5.825,0,5.563,.115,5.563,0xb9986c,M.marble)
  for(const [y,h,r,t,c] of [[5.87,1.658,2.507,2.421,0xd4b198],[7.528,1.312,2.338,2.302,0xe5c3a9],[8.839,.045,2.343,2.343,luz]]){
    const borde=(x,h)=>[[-x*.65,h,x],[x*.65,h,x],[x,h,x*.65],[x,h,-x*.65],[x*.65,h,-x],[-x*.65,h,-x],[-x,h,-x*.65],[-x,h,x*.65]]
    const b=borde(r,y),q=borde(t,y+h)
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      m.quad(b[i],b[j],q[j],q[i],c,h<.1?M.lamp:M.plaster)
      m.tri(q[i],q[j],[0,y+h,0],c,M.marble,UP)
    }
  }
}

function talla(m){
  m.ellipsoid(0,-.062,0,.849,.472,.789,marmol,M.marble,14,7)
  const rings=[
    [.218,.72,.487,0,0,.023],[.515,.631,.456,.013,.043,.039],
    [1.617,.593,.46,-.018,.024,.064],[2.415,.601,.481,.021,0,.082],
    [3.371,.568,.424,0,0,.114],[3.589,.617,.476,0,.029,.045],
    [3.935,.666,.409,0,.045,-.061],[4.086,.568,.304,0,.058,-.068],
    [4.191,.206,.204,0,.063,-.112]
  ]
  const at=(j,i)=>{
    const [y,rx,rz,x,z,turn]=rings[j],t=i*TAU/32+turn
    const f=1+.069*Math.sin(i*TAU*9/32)+.054*Math.sin(i*TAU*5/32+j*.29)
    return [x+rx*f*Math.cos(t),y+.028*Math.sin(3*t),z+rz*f*Math.sin(t)]
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<32;i++){
    m.quad(at(j-1,i+1),at(j-1,i),at(j,i),at(j,i+1),marmol,M.marble)
  }
  // Las mangas no son simétricas. El antebrazo derecho se alza hacia
  // la bahía y la mano izquierda se abre hacia abajo.
  for(const s of [-1,1]){
    const h=s<0?4.046:3.068,codo=s<0?3.629:h
    m.loft([[codo-.531,.063,.133,s*.793,.161],[codo-.407,.245,.284,s*.827,.239],
      [codo-.088,.261,.326,s*.832,.243],[3.771,.221,.319,s*.602,.096],
      [4.017,.118,.218,s*.493,.043]],marmol,M.marble,10)
    m.tube([s*.832,codo-.142,.243],[s*1.085,h,.532],.216,.094,marmol,M.marble,10)
    m.ellipsoid(s*1.162,h+(s<0?.075:-.022),.581,.146,.097,.083,marmol,M.marble,8,4)
  }
  m.loft([[4.018,.33,.278,0,.087],[4.389,.364,.286,0,.081],
    [4.821,.297,.286,-.007,.158],[5.024,.177,.167,-.007,.12],[5.069,0,0,0,.12]],0xe4d9c6,M.marble,12)
  m.ellipsoid(0,4.633,.293,.255,.318,.261,marmol,M.marble,12,8)
}

// El remate octogonal deja vistos los focos rasantes. La rejería se
// retranquea detrás de las dovelas para conservar el grosor de la bóveda.
function rejas(m){
  for(let j=0;j<4;j++)m.at(pose(0,0,0,j*Math.PI/2),()=>{
    for(let i=0;i<16;i++){
      const p=(j,r)=>{
        const [u,h]=arco(j,r)
        return [u,h,talud(h)+.041]
      }
      m.quad(p(i,1.416),p(i+1,1.416),p(i+1,1.661),p(i,1.661),
        i%2?0xcfaa8b:0xdcb79b,M.plaster,[0,0,1,1],[0,.081,1])
      const [x,y]=arco(i,1.365),[u,h]=arco(i+1,1.365)
      m.tube([x,y,2.65],[u,h,2.65],.057,.057,bronce,M.metal,6,false)
      m.tri([x,y,2.598],[u,h,2.598],[0,3.081,2.598],0x4a3830,M.metal,[0,0,1])
    }
    const p=(x,y)=>[x,y,2.61]
    m.quad(p(-1.417,0),p(1.417,0),p(1.417,3.081),p(-1.417,3.081),0x776b62,M.glass,[0,0,2,2])
    // Dos hojas caladas con una franja lisa bajo el arco.
    for(let i=-14;i<=5;i++){
      const inicio=i*.28,u=Math.max(inicio,-1.364),v=Math.min(inicio+2.286,1.364)
      if(v<=u)continue
      for(const s of [-1,1]){
        const q=(x,d)=>[s*x,x-inicio+d,2.638]
        m.quad(q(u,-.033),q(v,-.033),q(v,.033),q(u,.033),0x281e1a,M.metal,undefined,[0,0,1])
      }
    }
    for(const s of [-1,1]){
      const u=s*1.378
      m.box(u,1.533,2.65,.095,3.077,.091,bronce,M.metal)
      m.box(u*1.663,.242,3.21,1.759,.487,.061,0xd5b198,M.marble)
      m.box(u*.097,1.21,2.733,.036,.331,.074,0xb98c5c,M.metal)
      m.box(u*1.197,8.925,1.979,.281,.213,.129,bronce,M.metal)
      m.box(u*1.197,8.988,1.929,.242,.112,.19,luz,M.lamp)
    }
    m.box(0,2.225,2.65,.081,4.432,.091,bronce,M.metal)
    for(const y of [.038,2.286,3.081])m.box(0,y,2.667,2.787,.091,.092,bronce,M.metal)
    m.box(0,4.448,2.736,.129,.054,.107,luz,M.lamp)
    m.box(0,5.916,2.639,4.955,.084,.173,bronce,M.metal)
    for(let k=-2;k<=2;k++)m.box(k,5.962,2.622,.927,.045,.099,luz,M.lamp)
    m.box(0,7.559,2.387,2.99,.048,.095,luz,M.lamp)
    m.box(0,8.843,2.321,3.024,.03,.063,0xffe6bf,M.lamp)
  })
}

function relieves(m){
  const surco=0x9e8d78
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const x=s*(i*.054+.177),h=4.78-.04*i
      m.tube([x,h,.314],[x+s*.062,4.28,.306-i*.095],.055,.084,sombra,M.marble,7)
      m.tube([x+s*.06,4.312,.306-i*.095],[x+s*.114,4.067,.345-i*.083],.084,.033,sombra,M.marble,7)
    }
    m.tube([s*.027,4.702,.535],[s*.153,4.69,.485],.022,.031,sombra,M.marble,7)
    m.ellipsoid(s*.087,4.652,.534,.044,.014,.017,surco,M.marble,6,4)
    m.tube([s*.013,4.537,.55],[s*.123,4.469,.491],.024,.041,sombra,M.marble,7)
    m.tube([s*.197,4.593,.408],[s*.063,4.311,.412],.052,.074,sombra,M.marble,7)
    m.ellipsoid(s*.064,4.393,.414,.104,.158,.095,sombra,M.marble,7,5)
    m.tube([s*.198,4.079,.369],[0,3.991,.498],.046,.044,sombra,M.marble,6)
    m.tube([s*.29,4.016,.356],[s*.063,3.528,.539],.051,.023,0xfffef3,M.marble,6)
    m.ellipsoid(s*.046,3.797,.497,.067,.067,.053,sombra,M.marble,8,4)
    const h=s<0?4.046:3.068
    m.tube([s*1.076,h,.619],[s*1.042,h+.162,.685],.046,.026,marmol,M.marble,6)
    for(let i=0;i<4;i++){
      const x=1.347+i*.014,y=h+(s<0?.249-i*.052:-.066-i*.034)
      m.tube([s*1.211,h+.079-i*.037,.557+i*.024],[s*x,y,.555+i*.052],.037,.023,marmol,M.marble,6)
      const u=s*(.677+i*.083)
      const codo=s<0?3.629:h
      m.tube([u,codo+.084,.46],[u,codo-.419,.382],.03,.057,0xeee7d7,M.marble,6)
    }
    m.ellipsoid(s*.206,.396,.384,.134,.097,.168,marmol,M.marble,8,4)
    for(let i=0;i<5;i++)m.ellipsoid(s*(.139+i*.042),.381,.516-i*.013,.023,.04,.067,marmol,M.marble,6,4)
  }
  m.tube([0,4.735,.511],[0,4.56,.566],.019,.043,marmol,M.marble,7)
  m.tube([-.064,4.473,.512],[.062,4.473,.512],.016,.016,surco,M.marble,6)
  m.tube([0,3.777,.498],[0,3.671,.488],.092,.014,sombra,M.marble,8)
  m.tube([0,3.843,.51],[0,3.936,.51],.017,.017,sombra,M.marble,6)
  m.tube([-.043,3.901,.51],[.043,3.901,.51],.014,.014,sombra,M.marble,6)
  for(let i=0;i<16;i++){
    const p=i=>[.587*Math.cos(TAU*i/16),3.448-.047*Math.sin(TAU*i/16),.457*Math.sin(TAU*i/16)+.037]
    m.tube(p(i),p(i+1),.048,.048,0xe6d9bb,M.marble,6,false)
  }
  m.tube([-.301,3.415,.45],[-.394,2.521,.392],.056,.059,0xe4d8c0,M.marble,7)
  for(let i=0;i<7;i++)m.box(-.386+i*.011,2.536+i*.12,.441,.122,.027,.053,sombra,M.marble)
}

function peldaño({city,m,p,a,y},u,v,h,w,d){
  city.addStep(...p(u,v),w,d+.016,a,y+h)
  m.box(u,h-.575,v,w,1.126,d+.006,0xd4b185,M.plaster,false)
  m.floor(u,h,v,w,d+.008,0xefe3d5,M.tile,[0,0,w*.36,d*.36])
  m.box(u,h-.018,v+d*.5,w,.056,.071,0xe6d6c6,M.marble)
}

function pretil(site,u,v,w,turn=0){
  const k=w/2,x=k*Math.cos(turn),z=k*Math.sin(turn)
  gavion(site,[u-x,v-z],[u+x,v+z],.607,.607,{d:.381,rail:.386,red:true,color:0xdfdbdb})
}

function atrio(s,ancho){
  const {m,a,p,y,city}=s
  const w=2*ancho
  m.box(0,-2.564,0,w,5.117,w,roca,M.stone,false)
  m.floor(0,0,0,w,w,0xefe3d5,M.tile,[0,0,w/3,w/3])
  city.addStep(...p(0,0),w,w,a,y)
  for(const sign of [-1,1]){
    m.floor((ancho-.64)*sign,.017,0,.162,w,marmol,M.marble)
    m.floor(0,.017,(ancho-.64)*sign,w-1.42,.162,marmol,M.marble)
    pretil(s,sign*(ancho-.168),0,w,Math.PI/2)
    pretil(s,sign*(ancho*.5+1.695),-ancho+.169,ancho-3.82)
  }
  for(let j=0;j<4;j++){
    const turn=Math.PI*j/2
    const cara={...s,p:(u,v)=>offset(p(0,0),u,v,a+turn),a:a+turn}
    m.at(pose(0,0,0,turn),()=>{
      for(const sign of [-1,1]){
        const u=sign*2.529
        city.solid(...cara.p(u,3.83),1.515,1.301,cara.a,.89)
        m.box(u,.414,3.83,1.547,.858,1.326,0xd1dde3,M.stone)
        m.box(u,.864,3.83,1.571,.079,1.352,marmol,M.marble)
        m.box(u,.92,3.83,1.338,.054,1.17,0xf4ca9f,M.sand)
        agave(m,u,.941,3.76,.693,s.rng,true)
        for(let i=0;i<4;i++){
          const z=4.401-i*.266
          m.box(sign*1.737,(i+2)*.159,z,.024,.048,.077,luz,M.lamp)
        }
      }
      for(let i=0;i<5;i++)peldaño(cara,0,4.404-i*.266,(i+1)*.159,3.514,.266)
    })
  }
  // Salida posterior hacia las torres. Su rasante se funde con la ladera
  // a ambos lados del umbral sin modificar el relieve del camino.
  const largo=city.survey?6.833:2.144
  const ladera=(u,v)=>mix(0,city.land.base(...p(u,v))-y+.064,smooth(0,largo,-v-ancho))
  const path=[[-3.72,-ancho+.002],[-3.72,-ancho-largo],[3.72,-ancho-largo],[3.72,-ancho+.002]]
  const rampa={...s,h:ladera,on:(u,v)=>[u,ladera(u,v),v]}
  paving(rampa,path,0xe8cda7,M.tile,0,3,[],.794)
  surface(rampa,path,0)
}

function bancales(s,inicio,fin,h,ancho){
  const {city,m,p,a,rng,y}=s
  const n=city.survey?4:1
  const largo=city.survey?fin-inicio:2.132,d=largo/n,w=city.survey?5.949:1.937
  for(const sign of [-1,1]){
    const x=sign*(ancho+w*.5)
    for(let i=0;i<n;i++){
      const rise=h*(i*d/(fin-inicio)),v=inicio+(i+.5)*d,prof=city.survey?4.644:2.132
      const top=rise+.156
      city.solid(...p(x,v),w,d,a,1.138)
      m.box(x,top-prof*.5,v,w-.24,prof,d-.18,0xc0ad99,M.ashlar,false)
      gavion(s,[x-w/2+.065,v+d/2-.133],[x+w/2-.065,v+d/2-.133],
        top+.054,top+.054,{d:.317,alto:1.955,color:0xd9e1eb,solido:false,rocalla:1})
      m.floor(x,top+.011,v,w-.41,d-.448,0xb99872,M.dirt,[0,0,1.7,1])
      for(let j=0;j<(city.survey?8:3);j++){
        const u=x+(rng()-.5)*(w-.761),z=v+(rng()-.5)*(d-.726)
        if(j%3===0)agave(m,u,top+.021,z,.615+rng()*.56,rng,true)
        else esparto(m,u,top+.022,z,.375+rng()*.647,rng)
        if(j%2)m.ellipsoid(u+.117,top+.018,z,.287,.154,.203,tint(0xe4ccab,.66+rng()*.389),M.rock,6,3)
      }

      for(const u of [x+(w-.259)*.5,x-(w-.259)*.5]){
        gavion(s,[u,v-d/2],[u,v+d/2-.157],top+.085,top+.085,
          {d:.245,alto:2.31,color:0xd9e1eb,solido:false,rocalla:u<x?1:-1})
        m.box(u,top-.806,v+d*.5,.144,.146,.119,bronce,M.metal)
        m.box(u,top-.768,v+d*.5+.036,.117,.086,.126,luz,M.lamp)
      }
      if(city.survey)city.fixture(p(x-sign*(w-.259)/2,v+d*.5+.123),y+top-.735,.413)
    }
    if(!city.survey){
      const x=sign*(ancho+.157)
      for(let i=0;i<4;i++){
        const z=inicio+largo+(i+.5)*.49
        const rise=h*(z-inicio)/(fin-inicio)
        m.box(x,rise-.158,z,.278,1.371,.49,roca,M.stone)
        m.box(x,rise+.512,z,.316,.072,.497,marmol,M.marble)
        city.solid(...p(x,z),.261,.457,a,.522)
      }
    }
    pretil(s,sign*(ancho+inicio)*.5,inicio-.169,inicio-ancho-.376)
  }
}

function escalinata(s){
  const {city,p,y}=s
  const real=city.survey
  const inicio=real?9.749:6.162,fin=real?25.886:10.278,desnivel=real?-6.34:-1.028
  const ancho=real?4.661:3.214
  atrio(s,inicio)
  bancales(s,inicio,fin,desnivel,ancho)
  barandillaCentral(s,inicio,fin,desnivel,ancho)
  city.fixture(p(0,3.277),y+4.801,.616)
  city.fixture(p(0,1.867),y+10.669,.562)
  return plazaCerro(s,fin,desnivel)
}

function vistas(city,p){
  const real=city.survey
  const lugar=places[10]
  const acceso={...lugar,description:lugar.name,access:real?p(-2.141,35.6):p(-.447,14.71),face:p(0,0),
    pitch:real?-.206:-.245,carAccess:real?[-379.08,-263.25]:[-388.68,-275.36],
    roadside:[...p(0,0),real?-.106:-.242]}
  const calle=real?p(-1.96,30.56):p(1.412,14.58)
  connectStreet(city,acceso,calle)
  city.entrances.set(lugar.id,acceso)
  const {carAccess,roadside}=acceso
  const sagrado={key:'SanCristobal',continueOnFoot:true,description:'Cerro de San Cristóbal · Sagrado Corazón',carAccess,roadside,
    access:real?p(.87,28.023):p(-1.371,14.536),face:p(0,0),pitch:real?-.247:-.251,hour:15.416}
  connectStreet(city,sagrado,calle)
  vistaBarrio(city,'La Hoya',sagrado)
  const mirador={key:'MiradorCerro',continueOnFoot:true,description:'Desde San Cristóbal · vistas a la bahía',carAccess,roadside,
    access:real?p(1.541,8.739):p(1.121,5.827),face:[-236,157],pitch:.217,hour:19.03}
  if(real)connectStreet(city,mirador)
  else connectStreet(city,mirador,calle,p(1.412,10.36))
  vistaBarrio(city,'La Hoya',mirador)
}

// Se aprovechan los ejes peatonales del extracto. Al separar los
// tramos el GPS puede nombrar cada parte de la subida y sus descansos.
function paseoCerro(city,p,jardines){
  const cima=city.vistasBarrio.get('La Hoya')?.get('MiradorCerro')
  if(!cima)return
  const real=city.survey,ruta=walkingPath(jardines.access)
  if(real){
    const base=jardines.streetWalk.points[0]
    const red=city.net.route(base,cima.access,false)
    if(!red || red.edges.some(e=>!e.road.foot) || distance(red.points.at(-1),cima.access)>3.15)return
    // La proyección sobre el eje cae 73 cm cuesta abajo. El camino de
    // subida arranca en el jardín, mirando ya al primer rellano.
    for(const q of red.points.slice(1)){
      const [x,z]=q
      const via=z> -193?'Jardines de Pósito':x> -360?'Vía crucis':
        z> -243?'Escaleras del cerro':'Plaza de Ángela Fornovi'
      ruta.leg(via,q)
    }
  }else{
    ruta.leg('Jardines del cerro de San Cristóbal',p(0,17.704))
    ruta.leg('Plaza de Ángela Fornovi',p(1.412,14.58),p(1.412,10.36))
  }
  ruta.leg('Mirador de San Cristóbal',cima.access)
  jardines.parkWalk=cima.parkWalk={points:ruta.points,edges:ruta.edges,activity:'PaseoCerro',
    from:real?'Jardines de Pósito':'Jardines del cerro',to:'Mirador de San Cristóbal',hour:18.648,
    hint:real?'Sube en zigzag por los seis tramos de escalera y asómate a la bahía desde el mirador':
      'Sube entre los bancales y cruza la plaza hasta el mirador de la bahía',
    aliases:'Cerro de San Cristóbal Sagrado Corazón Ángela Fornovi Vía Crucis atardecer'}
}

function vistaJardines(city,p){
  const real=city.survey
  const entrada=city.entrances.get(10)
  const jardines={key:'JardinesCerro',continueOnFoot:true,description:'Cerro de San Cristóbal · jardines y escalinata',
    access:real?jardin(-.49,62.654):p(.028,34.71),face:p(0,0),pitch:real?-.172:-.209,hour:15.333,
    carAccess:real?[-325.742,-206.216]:entrada.carAccess,roadside:real?[...p(0,0),-.131]:entrada.roadside}
  if(real){
    connectStreet(city,jardines,jardin(0,63.19))
    // El peldaño que enlaza el aparcamiento con el jardín no figura
    // en la red. Evitar la vuelta completa por el Camino y la cima.
    const paso=walkingPath(jardines.carAccess)
    paso.leg(jardines.description,[-328.45,-200.95],[-339.27,-192.88],[-356.52,-183.8],
      [-357.96,-186.3],[-362.71,-183.26],jardines.access)
    jardines.streetWalk.leadIn=paso
  }else{
    connectStreet(city,jardines,p(1.412,14.58),p(0,17.704))
    const paso=walkingPath(places[10].access)
    paso.leg(jardines.description,jardines.access,p(0,17.704),entrada.access)
    entrada.streetWalk.leadIn=paso
  }
  paseoCerro(city,p,jardines)
  vistaBarrio(city,'La Hoya',jardines)
}

export function* cerro(world){
  const {city}=world,[x,z,a]=centro(city)
  const p=(u,v)=>offset([x,z],u,v,a),y=nivel(city),mat=pose(x,y,z,a)
  const talla=new LandmarkMesh()
  talla.at(pose(x,y+.795,z,a),()=>{
    rejas(talla)
    talla.at(pose(0,8.876,0),()=>relieves(talla))
  })
  world.attachLandmark(x,z,talla,17,245,.593)
  yield
  const m=new LandmarkMesh(),cerca=new LandmarkMesh()
  const site={city,m,cerca,p,a,y,rng:random(389)}
  let plaza
  m.at(mat,()=>cerca.at(mat,()=>{plaza=escalinata(site)}))
  world.attachLandmark(...p(0,17),m,36,766,0)
  world.attachLandmark(...p(0,17),cerca,36,69,.064)
  vistas(city,p)
  if(!city.survey){
    yield
    const local={...site,m:new LandmarkMesh(),cerca:new LandmarkMesh()}
    local.m.at(mat,()=>local.cerca.at(mat,()=>jardinLocal(local,plaza)))
    world.attachLandmark(...p(0,29),local.m,18,452,.076)
    world.attachLandmark(...p(0,29),local.cerca,18,78,.049)
    vistaJardines(city,p)
    return
  }
  yield
  const codo={...site,m:new LandmarkMesh(),cerca:new LandmarkMesh()}
  let salida
  codo.m.at(mat,()=>codo.cerca.at(mat,()=>{salida=zigzag(codo,plaza)}))
  world.attachLandmark(...p(-3,54),codo.m,19,689,.097)
  world.attachLandmark(...p(-3,54),codo.cerca,19,63,.045)
  for(const [u,v,r,crear] of [[22,-2,49,bajada],[21,66,46,posito],[2,28,47,ejesHistoricos]]){
    yield
    const m=new LandmarkMesh(),cerca=new LandmarkMesh()
    const s={city,m,cerca,p:jardin,a:giro,y:0,rng:site.rng}
    const mat=pose(origen[0],0,origen[1],giro)
    m.at(mat,()=>cerca.at(mat,()=>crear(s,salida)))
    world.attachLandmark(...jardin(u,v),m,r,514,.091)
    world.attachLandmark(...jardin(u,v),cerca,r,86,.048)
  }
  yield
  caminoSanCristobal(world)
  vistaJardines(city,p)
  yield* taludCerro(world)
}
