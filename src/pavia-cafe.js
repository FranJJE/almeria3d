import { churro, plate } from './desayuno.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { cafePair, table } from './merenderos.js'
import { M } from './mesh.js'
import { cafeTable } from './mobiliario.js'
import { connectStreet } from './paseos.js'
import { freeTable } from './terraza.js'
import { vistaBarrio } from './vistas-barrio.js'

const chapa=0x5b625e,metal=0xa3a59f,cal=0xfff7e8,granate=0x8e3341,negro=0x303536

function barra(m,w,lona){
  m.box(0,.222,-.166,w,1.622,.313,0xa69b85,M.granito,false)
  m.box(0,1.067,-.072,w,.086,.693,cal,M.marble)
  m.box(0,2.446,-.123,w,.455,.196,chapa,M.metal)
  paño(m,0,2.399,.013,w,.328,lona===granate?0xae6a5a:0xb6aea7,M.shutter,[0,0,w,.273])
  m.box(0,2.233,-.407,w*.619,.069,.159,0xffe6bf,M.lamp)
  for(const s of [-1,1])m.box(s*(w-.172)*.5,1.464,-.071,.177,2.845,.214,metal,M.metal)
  m.quad([-w/2,2.842,0],[w/2,2.842,0],[w/2,2.243,1.711],[-w/2,2.243,1.711],lona,M.cloth)
  for(const s of [-1,1]){
    const x=(w/2-.121)*s
    m.tube([x,2.054,.031],[x,2.233,1.675],.029,.026,metal,M.metal,4,false)
    for(const v of [.1,.45,.8])m.post(s*(w*.414-v*.336),1.109,.037,.119,.056,cal,M.porcelain,7,.074)
  }
  paño(m,0,2.153,1.711,w,.189,lona,M.cloth)
  paño(m,0,2.081,1.72,w,.024,cal,M.cloth)
}

function tejado(m,w,d,moderno){
  const u=w/2+.352,v=d/2+.352
  m.box(0,2.708,0,w+.407,.094,d+.41,metal,M.metal)
  if(moderno){
    m.box(0,2.935,0,2*u,.411,2*v,0x89928d,M.granito)
    return
  }
  for(const s of [-1,1]){
    m.quad([-u,2.675,s*v],[u,2.675,s*v],[u-.75,3.291,s*(v-.75)],[-u+.75,3.291,s*(v-.75)],chapa,M.metal)
    m.quad([s*u,2.675,-v],[s*u,2.675,v],[s*(u-.75),3.291,v-.75],[s*(u-.75),3.291,-v+.75],chapa,M.metal)
    m.box(0,3.071,s*(v-.49),w-.929,.109,.126,metal,M.metal)
  }
  m.box(0,3.267,0,w-.639,.151,d-.623,chapa,M.metal)
  m.box(0,3.393,0,w-1.071,.19,d-1.107,negro,M.window)
  m.box(0,3.532,0,w-.924,.174,d-.945,chapa,M.shutter)
}

function quiosco({city,m,h,y,p,a,rect},u,v,giro,k){
  const w=k%2?5.86:5.09,d=k%2?4.363:4.791
  const suelo=h(u,v)+.092,lona=[granate,0x346460,0x715555,0xb54231][k]
  rect(u,v,w,d,3.559,giro)
  m.at(pose(u,suelo,v,giro),()=>{
    tejado(m,w,d,k%2)
    m.box(0,.008,0,w,.098,d,metal,M.tile)
    m.at(pose(0,0,d*.5),()=>{
      barra(m,w,lona)
      m.box(-.646,1.405,-.224,.816,.522,.561,0x646565,M.metal)
      m.box(-.646,1.529,.041,.691,.143,.06,0x242a2a,M.metal)
      for(const s of [-1,1]){
        m.box(-.646+s*.171,1.388,.083,.086,.122,.091,metal,M.chrome)
        m.post(-.646+s*.171,1.112,.089,.133,.071,cal,M.porcelain,7,.089)
      }
      paño(m,.71,1.36,.134,.648,.504,negro)
      for(const [j,n] of ['CAFÉ','CHURROS','TOSTADAS'].entries())letters(m,n,[.71,1.504-j*.142,.149],[1,0],.567,.134,cal)
    })
    for(const s of [-1,1])m.at(pose(s*w*.5,0,0,-s*Math.PI/2),()=>barra(m,d,lona))
    m.box(0,1.216,-d*.5,w,3.338,.142,0x88867c,M.granito)
    paño(m,0,1.787,-d*.5+.089,w-.418,1.396,0xb8aa98,M.goods)
    for(const s of [-1,1])m.box(s*(w/2-.571),1.786,-d*.5+.242,.952,1.441,.143,0x424441,M.metal)
    m.box(0,1.032,-d*.5+.327,w-.484,.125,.466,metal,M.metal)
    for(let i=0;i<5;i++){
      const x=-1.24+i*.6
      m.post(x,1.095,-d*.5+.41,.338,.106,i%2?0xa8662f:0xebe4c2,M.plaster,8)
    }
  })
  const [x,z]=p(...offset([u,v],.302,d*.5-.913,giro))
  city.vendors.push({x,z,y:y+suelo+.052,yaw:a+giro+Math.PI,style:1+k,phase:k,gait:0,speed:0})
}

function mesa({city,m,h,y,p,a,rect},u,v,giro,pareja,desayuno){
  const suelo=h(u,v)+.082
  m.at(pose(u,suelo,v,giro),()=>{
    m.box(0,-.139,0,1.419,.278,2.192,0xa49d94,M.paving,false)
    table(m,pareja?0xb94129:0xde7332,0,1,0x464543)
    if(desayuno)for(const s of [-1,1])m.at(pose(-s*plate.x,cafeTable.surface,s*plate.z,s>0?0:Math.PI),()=>{
      m.post(0,0,0,.027,.136,cal,M.porcelain,12,.145)
      for(const i of [-1,1])m.at(pose(0,.054,i*.051,i*.361),()=>churro(m))
    })
  })
  city.addStep(...p(u,v),1.419,2.192,a+giro,y+suelo)
  rect(u,v,.961,2.046,pareja?1.57:1.04,giro)
  if(pareja)cafePair(city,p(u,v),y+suelo,a+giro,pareja,5.18)
  else return freeTable(city,p(u,v),y+suelo,a+giro,{order:desayuno?'churros':undefined})
}

export function esquinasPavia(site,coche){
  const {city,p}=site
  let k=0
  for(const s of [-1,1])for(const t of [-1,1]){
    if(city.survey){
      quiosco(site,s*10.142,t*29.84,t>0?Math.PI:0,k)
      mesa(site,s*10.16,t*24.873,Math.PI/2,k===3?4:0)
      mesa(site,s*13.24,t*24.873,Math.PI/2,k===0?2:0)
    }else quiosco(site,s*18.653,t*13.937,s*Math.PI/2,k)
    k++
  }
  const seat=city.survey?mesa(site,4.913,26.074,-.542,0,true):mesa(site,17.832,8.729,.56,0,true)
  const desayuno={key:'DesayunoPavia',continueOnFoot:true,description:'Churros en la plaza de Pavía',
    aliases:'café desayunar quiosco mercado kiosco',seat,access:seat.cafe.stand,
    face:city.survey?p(12.944,14.377):p(1,11.44),pitch:-.039,hour:10.416,carAccess:coche}
  if(city.survey)connectStreet(city,desayuno)
  else connectStreet(city,desayuno,p(0,20.941),p(14.739,20.941),p(14.739,8.753))
  vistaBarrio(city,'La Chanca',desayuno)
}
