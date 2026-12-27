import { forecourt } from './forecourt.js'
import { letters } from './lettering.js'
import { distance, offset, pose } from './math.js'
import { cafePair, parasol, table } from './merenderos.js'
import { M } from './mesh.js'
import { freeTable } from './terraza.js'

const lime=0xfffaeb,ink=0x323234,steel=0xc4c6c1,wood=0x845236,clay=0xc35d32
const eave=3.246,rise=1.414,half=Math.tan(Math.PI/6)

// Cada tramo entre dos pilares incluye la persiana enrollada, la lona
// recogida y las dos ménsulas de forja que vuelan sobre el mostrador.
function counter(m,w){
  m.box(0,.468,-.149,w,1.176,.298,0xe2cbae,M.marble)
  m.box(0,.086,.013,w,.115,.027,0xb6ab99,M.granito)
  m.box(0,1.079,-.078,w+.151,.089,.422,0x444141,M.granito)
  m.box(0,1.102,-.343,w-.34,.038,.151,steel,M.chrome)
  m.box(0,2.788,-.152,w,.446,.238,ink,M.shutter)
  m.box(0,2.551,-.102,w,.083,.194,ink,M.metal)
  m.box(0,2.844,.132,w,.237,.231,0xb6a48b,M.cloth)
  m.box(0,2.721,.238,w,.106,.041,0xe3d3b9,M.cloth)
  m.box(0,2.975,-.79,1.404,.06,.139,0xffe6c1,M.lamp)
  for(const s of [-1,1]){
    const x=s*(w*.5-.118)
    m.box(x,1.986,-.114,.144,1.841,.227,ink,M.metal)
    m.tube([x,2.388,.014],[x,2.969,.632],.028,.027,ink,M.metal,5,false)
    let a=[x,2.814,.42]
    for(let i=1;i<=12;i++){
      const angle=i*.5,r=.155-i*.01
      const b=[x,2.66+r*Math.cos(angle),.42+r*Math.sin(angle)]
      m.tube(a,b,.015,.015,ink,M.metal,4,false)
      a=b
    }
  }
}

function bar(m,i,w){
  counter(m,w)
  if(i===2){
    // Vasos invertidos en la guía del dintel.
    m.box(0,2.628,-.649,1.216,.056,.167,steel,M.chrome)
    for(let j=-4;j<=4;j++){
      const x=j*.124
      m.post(x,2.482,-.65,.122,.013,steel,M.chrome,5)
      m.post(x,2.387,-.65,.101,.054,0x9caeac,M.glass,7,.035)
    }
  }else if(i===1){
    m.box(.893,1.348,-.366,.969,.447,.521,0x4c6063,M.metal)
    m.box(.888,1.596,-.252,1.014,.061,.686,steel,M.chrome)
    for(const x of [.656,1.122]){
      m.post(x,1.388,-.057,.154,.039,steel,M.chrome,6)
      m.post(x,1.126,-.056,.114,.068,lime,M.marble,8,.079)
      m.post(x,1.239,-.056,.011,.071,0x6a3721,M.plain,8)
    }
    // Carta sujeta al montante.
    m.box(-w/2+.116,1.976,.021,.291,.418,.027,lime)
    for(let j=0;j<7;j++)m.box(-w/2+.116,2.123-.049*j,.039,j%2?.164:.212,.013,.01,ink)
  }else{
    m.box(-.721,1.229,-.391,1.192,.229,.452,0x96a7a5,M.window)
    m.box(-.721,1.361,-.391,1.217,.041,.476,steel,M.chrome)
    for(let j=0;j<4;j++)m.post(-1.16+j*.299,1.129,-.136,.069,.112,0xedc384,M.plaster,7)
  }
}

function backBar(m,i,w){
  m.box(0,1.465,-.089,w,3.187,.177,wood,M.iroko)
  if(i===4){
    m.box(0,1.204,.019,1.121,2.416,.076,ink,M.metal)
    m.box(0,1.181,.065,.979,2.358,.036,0x9c633c,M.iroko)
    m.box(-.384,1.136,.118,.053,.337,.088,steel,M.chrome)
    // La pizarra se lee a través del hueco del café.
    m.at(pose(0,0,-.243,Math.PI),()=>{
      m.box(0,1.82,0,2.52,1.324,.104,ink)
      for(const [text,h] of [['EL LENGÜETAS',2.24],['CAFÉ · TOSTADAS',1.907],['ZUMOS · TAPAS',1.583]]){
        letters(m,text,[0,h,.067],[1,0],2.273,.312,h>2?0xf9cc77:lime)
      }
    })
  }else if(i===5){
    for(let j=-1;j<=1;j++){
      const x=j*.807
      m.box(x,1.232,-.534,.789,2.371,.7,steel,M.metal)
      m.box(x,1.362,-.899,.673,1.83,.043,0x456367,M.window)
      for(let k=0;k<4;k++){
        const h=.606+k*.42
        m.box(x,h,-.971,.666,.045,.112,lime,M.metal)
        for(let l=-1;l<=1;l++){
          const c=[0x3c7259,0xc84a2a,0xe6a848,0x388895][(j+l+k+4)%4]
          m.post(x+.184*l,h+.024,-.952,.217,.063,c,M.metal,6,.053)
          m.post(x+.184*l,h+.224,-.952,.086,.025,c,M.metal,5)
        }
      }
    }
  }else{
    m.box(0,.564,-.595,2.15,1.022,.679,steel,M.chrome)
    m.box(0,1.093,-.595,2.23,.081,.724,ink,M.metal)
    m.box(0,2.315,-.63,2.21,.285,.817,steel,M.chrome)
    m.box(0,2.702,-.493,1.617,.629,.563,steel,M.metal)
  }
}

function roof(m,r){
  const v=r+.637,u=v*half
  const top=[0,eave+rise,0]
  m.tri([-u,eave,v],[u,eave,v],top,0x8d4229,M.brick)
  m.tri([-u,eave-.15,v],[0,eave-.15,0],[u,eave-.15,v],ink,M.metal)
  m.box(0,eave-.091,v-.059,2*u,.154,.113,steel,M.metal)
  for(let j=-10;j<10;j++){
    const c=j%3?clay:0xdc8047
    m.tube([u*j/10,eave,v],top,j===-10?.152:.107,.026,c,M.plaster,6,false)
  }
  m.tube([-u,eave-.208,v],[0,eave-.208,0],.065,.077,ink,M.metal,6,false)
}

function hut({m,city,p,y,a},w,d,floor){
  // El Catastro delimita la solera rectangular, no el vuelo de la teja.
  // El hexágono inscrito deja una pequeña franja roja en las esquinas.
  const r=Math.min(w/2,d*Math.cos(Math.PI/6)*.5)
  m.at(pose(0,floor,0),()=>{
    m.box(0,-.174,0,w,.436,d,0xa24233,M.paving)
    for(let i=0;i<6;i++)m.at(pose(0,0,0,-i*Math.PI/3),()=>{
      m.at(pose(0,0,r),()=>{
        if(i<3)bar(m,i,2*r*half)
        else backBar(m,i,2*r*half)
        m.post(r*half,0,0,eave-.132,.122,ink,M.metal,8)
        m.box(0,eave-.235,0,2*r*half,.233,.197,ink,M.metal)
      })
      roof(m,r)
    })
    m.post(0,eave+rise-.163,0,.276,.172,lime,M.plaster,8,.059)
  })
  const [x,z]=p(w*.5-1.016,.181)
  city.vendors.push({x,y:y+floor+.044,z,yaw:a+.58*Math.PI,style:4,phase:0,gait:0,speed:0})
}

function terrace({city,m,p,rect,at,prop,y,h,a},floor){
  // Las sillas se abren hacia las jardineras. Queda una calle central
  // entre las dos hileras para llegar al mostrador desde las fuentes.
  let seat
  for(const [u,v,pair] of [[-5.31,-2.96,2],[-1.53,-2.96],[2.25,-2.96,6],[1.24,2.953],[5.01,2.953,4]]){
    const base=h(u,v)+floor+.024
    m.at(pose(u,base,v),()=>{
      m.box(0,-.097,0,1.476,.194,2.21,0xc0946e,M.paving)
      table(m,ink,0,1,steel)
    })
    city.addStep(...p(u,v),1.476,2.21,a,y+base)
    rect(u,v,.934,2.045,pair?1.57:1.04)
    const s=u+.754
    // La primera sombrilla es más pequeña para dejar a la vista la barra.
    at(s,v,0,()=>parasol(m,0,floor,0,u<-5?1.314:1.846,3.14,pair?0xffefcd:0xeadaad))
    prop(s,v,.059,2.986)
    if(pair)cafePair(city,p(u,v),y+base,a,pair,1.613*pair)
    else{
      const chair=freeTable(city,p(u,v),y+base,a)
      if(v<0)seat=chair
    }
  }
  return seat
}

export function kiosk(world,p,yaw,floor){
  // Se conservan el local del buscador, la silueta lejana y la colisión
  // del pequeño edificio girado respecto del resto de la plaza.
  const b=world.city.buildingAt(...p(-113.96,22.81))
  if(!b || b.modelled || b.passages || b.points.length!==4)return
  const [l,r,q]=b.points,w=distance(l,r),d=distance(r,q)
  if(Math.abs(w-5.76)>.18 || Math.abs(d-6.94)>.18)return
  const a=Math.atan2(r[1]-l[1],r[0]-l[0])
  b.modelled=true
  b.height=eave+floor+rise
  b.rise=0
  for(const rows of b.facades?.values()||[])for(const shop of rows)
    if(shop.kind==='food')shop.aliases=(shop.aliases||'')+' quiosco kiosco el lengüetas terraza Ciudad Jardín'
  forecourt(world,[b.cx,b.cz,a],site=>hut(site,w,d,floor),10,461)
  let seat
  forecourt(world,[...p(-103,25.39),yaw],site=>{seat=terrace(site,floor)},13,274)
  const access=seat.cafe.stand,face=offset(access,7.36,4.61,seat.yaw)
  return [
    {key:'Quiosco',description:'Quiosco El Lengüetas',access:p(-106.84,27.23),face:p(-114.44,23.77),pitch:.026},
    {key:'Cafe',description:'Tomar un café',seat,access,face,pitch:.148,
      activityInfo:{group:'cafe',icon:'cafe',venue:'Plaza de España · Ciudad Jardín',
        hint:'Toma asiento bajo una sombrilla junto a las fuentes.',aliases:'desayunar terraza quiosco cafetería El Lengüetas'}}
  ]
}
