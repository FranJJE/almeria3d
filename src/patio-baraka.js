import { letters } from './lettering.js'
import { arco, maceta, paño } from './levante-arquitectura.js'
import { offset, pose, TAU } from './math.js'
import { M } from './mesh.js'
import { districtRooms, registerRoom } from './rooms.js'
import { samovar, servirTe } from './samovar.js'
import { walkLevel } from './suelo.js'

const cal=0xfff0cc,ocre=0xc88354,arena=0xefd396,verde=0x116c68,azul=0x19506e
const nuez=0x654130,bronce=0xc9894d,carmin=0xa63840,pan=0xeca94d,miel=0xffd982
const ancho=5.141,fondo=5.821,alto=4.812

// Dos cuadrados girados forman la estrella del zócalo de azulejos.
function estrella(m,x,y,z,r,c){
  const u=r*.71
  m.quad([x-u,y-u,z],[x+u,y-u,z],[x+u,y+u,z],[x-u,y+u,z],c,M.plain)
  m.quad([x-r,y,z+.001],[x,y-r,z+.001],[x+r,y,z+.001],[x,y+r,z+.001],c,M.plain)
}
function zocalo(m,w){
  paño(m,0,.622,.008,w,1.244,verde,M.porcelain,[0,0,w*3,4])
  for(const h of [.09,.93,1.211])m.box(0,h,.024,w,.051,.041,arena,M.marble)
  const n=Math.floor(w/.416)
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    estrella(m,u,.514,.025,.201,cal)
    estrella(m,u,.514,.028,.137,i%2?azul:ocre)
    estrella(m,u,1.066,.027,.077,miel)
  }
}
function farol(m,x,y,z,c){
  m.post(x,y+.302,z,alto-y-.302,.016,bronce,M.metal,6)
  m.post(x,y-.272,z,.492,.161,c,M.lamp,8)
  m.post(x,y+.219,z,.159,.219,bronce,M.metal,8,.032)
  m.post(x,y-.401,z,.156,.038,bronce,M.metal,8,.201)
  for(let j=0;j<8;j++){
    const a=TAU*j/8
    m.post(x+.161*Math.sin(a),y-.264,z+.161*Math.cos(a),.489,.014,nuez,M.metal,5)
  }
}
function fuente(m,r){
  const z=.804
  for(const [h,t,a,b,c] of [[0,.124,1.071,1.071,cal],[.123,.281,.98,.98,verde],
    [.402,.067,1.032,1.032,cal],[.468,.012,.886,.886,0x40999e],[.472,.408,.189,.096,cal],
    [.87,.087,.113,.436,arena],[.955,.053,.446,.423,cal],[1.007,.009,.394,.394,0x40999e],
    [1.01,.152,.094,.035,bronce]]){
    m.post(0,h,z,t,a,c,h===.468||h===1.007?M.pool:M.marble,8,b)
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8
    m.at(pose(0,0,z,a),()=>{
      m.tube([0,1.013,.395],[0,.952,.494],.013,.011,0xbbefff,M.jet,5)
      m.tube([0,.952,.494],[0,.483,.629],.011,.008,0xbbefff,M.jet,5)
      estrella(m,0,.264,.913,.106,miel)
    })
  }
  m.post(0,1.156,z,.173,.013,0xbbefff,M.jet,7)
  r.block(0,z,2.079,2.079,1.151)
}

// Los bancos y los cojines se reparten por huecos entre pilares.
function galeria(m,r,s){
  for(const z of [-3.883,0,3.883]){
    const x=s*3.308
    m.at(pose(x,0,z,s*Math.PI/2),()=>{
      arco(m,0,2.39,.039,1.662,.214,arena)
      arco(m,0,2.39,.045,1.827,.047,ocre)
      m.box(0,4.418,0,3.89,.768,.36,cal,M.plaster)
      for(const d of [-1,1]){
        m.box(d*1.778,2.186,0,.224,.426,.27,cal,M.marble)
        m.box(d*1.778,2.291,0,.245,.079,.311,arena,M.marble)
      }
    })
    m.box(s*4.793,.258,z,.672,.496,3.417,nuez,M.iroko)
    m.box(s*4.769,.524,z,.687,.15,3.43,s<0?carmin:verde,M.cloth)
    m.box(s*4.996,.947,z,.193,.825,3.426,s<0?carmin:verde,M.cloth)
    for(let i=-1;i<=1;i++)m.at(pose(s*4.743,.817,z+i*.957,.027,.048,-s*.198),()=>{
      m.box(0,0,0,.246,.521,.654,i?pan:carmin,M.cloth)
    })
    r.block(s*4.798,z,.718,3.494,1.361)
    m.post(s*3.557,.473,z,.081,.529,nuez,M.iroko,10)
    m.post(s*3.557,0,z,.48,.26,bronce,M.metal,10,.175)
    m.post(s*3.557,.556,z,.024,.432,0xc79150,M.metal,10)
    maceta(m,s*3.56,.576,z,.136,s>0?cal:pan)
    r.block(s*3.557,z,1.052,1.052,.912)
    farol(m,x,3.071,z,s>0?miel:0xff9f56)
  }
  for(const z of [-5.673,-1.942,1.942,5.673]){
    const x=s*3.308
    m.post(x,0,z,2.251,.146,cal,M.marble,10)
    m.box(x,3.312,z,.369,2.128,.37,cal,M.plaster)
    for(const h of [.144,2.159])m.box(x,h,z,.424,.273,.427,arena,M.marble)
    r.block(x,z,.429,.425)
  }
  for(const z of [-5.147,5.061]){
    maceta(m,2.576*s,0,z,.439,s>0?carmin:cal)
    r.block(2.576*s,z,.94,.922,1.073)
  }
}

function mostrador(m,r){
  m.box(0,.52,-3.344,3.825,1.04,1.31,verde,M.porcelain)
  m.box(0,1.065,-3.344,3.886,.082,1.395,cal,M.marble)
  m.box(0,.905,-2.682,1.625,.246,.021,nuez,M.iroko)
  for(let i=-5;i<=5;i++){
    estrella(m,i*.326,.419,-2.686,.15,cal)
    estrella(m,i*.326,.419,-2.681,.088,ocre)
  }
  r.block(0,-3.344,3.889,1.4,1.143)
  r.person(-1.087,-4.531,Math.PI,4)
  m.box(0,2.139,-fondo+.115,4.267,1.561,.213,verde,M.iroko)
  letters(m,'ALMEDINA BARAKA',[0,2.512,-fondo+.238],[1,0],3.844,.344,cal)
  letters(m,'TÉ CON HIERBABUENA',[0,1.956,-fondo+.238],[1,0],2.713,.213,miel)
  r.block(0,-fondo+.12,4.227,.24)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=(.917+.344*i)*s,z=-3.357
      m.post(x,1.106,z,.21+i*.047,.12,carmin,M.metal,10)
      m.post(x,1.312+i*.047,z,.046,.128,bronce,M.metal,10,.034)
    }
    farol(m,1.493*s,2.682,-3.583,miel)
  }
  samovar(m,r)
}

function patio(m,r,techo){
  m.box(0,-.106,0,ancho*2,.211,fondo*2,arena,M.tile)
  techo.box(0,alto+.11,0,ancho*2+.24,.22,fondo*2+.24,nuez,M.iroko)
  // Una montera entre las vigas da luz al espacio de la fuente.
  techo.box(0,alto-.017,0,5.496,.047,6.818,0xd4eafa,M.lamp)
  for(let i=-4;i<=4;i++)techo.box(0,alto-.126,i*1.262,ancho*2,.229,.158,nuez,M.iroko)
  for(const s of [-1,1]){
    m.box(s*(ancho+.067),alto/2,0,.135,alto,2*fondo,cal,M.plaster)
    m.box(0,alto/2,s*(fondo+.067),2*ancho,alto,.135,cal,M.plaster)
    m.at(pose(0,0,-s*fondo,s>0?0:Math.PI),()=>zocalo(m,2*ancho))
    m.at(pose(s*ancho,0,0,s*Math.PI/2),()=>zocalo(m,2*fondo))
    galeria(m,r,s)
  }
  m.at(pose(-.857,0,fondo-.08,Math.PI),()=>{
    arco(m,0,2.111,.083,.966,.151,ocre)
    m.box(0,1.106,0,1.978,2.209,.164,nuez,M.iroko)
    for(const s of [-1,1]){
      paño(m,s*.469,1.154,.083,.841,1.867,verde)
      m.box(s*.17,1.141,.088,.048,.367,.065,bronce,M.metal)
    }
    letters(m,'SALIDA',[0,2.491,.096],[1,0],1.037,.272,nuez)
  })
  r.block(-.857,fondo-.08,2.141,.178,2.5)
  fuente(m,r)
  mostrador(m,r)
}

export function patioBaraka(city,fachada,yaw,portal){
  const origen=offset(fachada,0,-fondo,yaw)
  // El GPS de la sala y el del paseo deben acabar en el mismo sitio.
  // El portal del plano aproximado deja más hueco al tren turístico.
  const [x,z]=portal.access
  const puerta=offset([0,0],x-origen[0],z-origen[1],-yaw)
  const y=walkLevel(city,...portal.access)
  registerRoom(city,districtRooms.baraka,[...origen,1,yaw],y,{
    name:'Almedina Baraka',label:'Baraka',title:'Patio de la tetería',actionIcon:'cafe',
    aliases:'Almanzor 27 Tetería Almedina Baraka té moruno hierbabuena samovar',
    carAccess:portal.carAccess,streetWalk:portal.streetWalk,continueOnFoot:true,
    doors:[[...puerta,2.4]],exitDistance:.817,w:ancho,d:fondo,h:alto,
    entry:[-.857,fondo-1.11,.142,.073],exit:[-.857,fondo-.26],
    exitAt:(u,v)=>v>fondo-1.359 && Math.abs(u+.857)<1.17?0:null,
    exitLabels:['Salir a Almanzor'],hint:'Rodea la fuente para servir un té en la barra.',
    draw:patio,arrivals:{TeMoruno:[.132,-1.691,-.083,.23]},...servirTe
  })
}
