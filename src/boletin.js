import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M, Mesh } from './mesh.js'
import { clips } from './voice-bank.js'

const tinta=0x203042,papel=0xfaf8eb,rojo=0xbf2339,azul=0x1d526d
const panel=[-2.441,1.235,-.334],mesa=[0,-6.775]

// Viñetas originales de las tres visitas de la edición del juego.
// Cada una se imprime en la hoja que cambia al accionar el panel.
function pista(m){
  paño(m,0,0,0,1.571,.653,0x71b9db)
  for(const s of [-1,1]){
    paño(m,.457*s,-.054,.003,.624,.37,papel)
    for(let i=0;i<5;i++)paño(m,(.27+.1*i)*s,.032,.006,.052,.086,azul)
    paño(m,.572*s,-.144,.008,.201,.135,0x298d9c)
  }
  paño(m,0,-.268,.012,1.57,.114,0xc27659)
  paño(m,0,-.029,.015,.033,.419,azul)
  paño(m,0,.139,.018,.389,.254,papel)
  paño(m,0,.111,.022,.213,.141,rojo)
  paño(m,0,.113,.025,.166,.099,papel)
  paño(m,0,.063,.029,.25,.033,rojo)
  m.tube([.281,.183,.034],[.281,.183,.038],.098,.098,0xe97725,M.plain,15)
}

function plaza(m){
  paño(m,0,0,0,1.571,.653,0x6abbd3)
  for(let i=-2;i<=2;i++){
    const x=i*.311,h=i===1?.519:i?.384:.312
    paño(m,x,h/2-.229,.004,.312,h,i===1?0xf9cfad:papel)
    paño(m,x,h-.231,.009,.311,.024,0xcf7047)
    paño(m,x-.034,-.131,.014,.091,.206,tinta)
    paño(m,x+.08,-.09,.014,.067,.117,azul)
    if(i===1)paño(m,x,.169,.014,.145,.131,tinta)
  }
  paño(m,0,-.273,.018,1.57,.105,0xe7d2ab)
  paño(m,0,-.216,.024,.886,.09,0xb46045)
  paño(m,0,-.164,.028,.8,.063,0x598742)
  for(const x of [-.21,0,.21]){
    paño(m,x,-.094,.031,.024,.164,0x784c35)
    m.tube([x,-.011,.036],[x,-.011,.039],.109,.109,x?0x80a151:0x357051,M.plain,9)
  }
}

function compra(m){
  paño(m,0,0,0,1.571,.653,0xf4bf56)
  paño(m,0,-.211,.004,1.568,.231,0x429573)
  for(const x of [-.319,-.217]){
    m.at(pose(x,.086,.009,0,0,-.219),()=>{
      paño(m,0,0,0,.082,.391,0xbd7539)
      for(let j=-1;j<=1;j++)paño(m,0,j*.097,.004,.066,.028,0xf5c782)
    })
  }
  paño(m,.257,.069,.021,.128,.344,0x4c6737)
  paño(m,.257,.245,.023,.047,.085,0x394839)
  paño(m,.257,.038,.026,.102,.141,papel)
  for(const x of [-.096,.076])m.tube([x,.015,.03],[x,.015,.036],.097,.097,rojo,M.plain,12)
  paño(m,0,-.143,.04,.992,.236,rojo)
  paño(m,0,-.029,.044,1.099,.044,papel)
  for(let i=-4;i<=4;i++)paño(m,i*.106,-.137,.045,.045,.14,0xffcb95)
}

const noticias=[
  {tema:'El Puche',titular:'Partido en El Puche',voice:'radioPuche',foto:pista},
  {tema:'Plaza Galeno',titular:'Un paseo por Galeno',voice:'radioGaleno',foto:plaza},
  {tema:'Alcampo',titular:'La cesta de Alcampo',voice:'radioAlcampo',foto:compra}
]

function portada({titular,foto},i){
  const m=new Mesh(512)
  paño(m,0,0,0,1.799,2.139,papel)
  paño(m,0,.878,.009,1.645,.276,rojo)
  letters(m,'La Voz de Almería',[0,.877,.02],[1,0],1.512,.192,papel)
  letters(m,'Almería · A tu aire',[0,.653,.019],[1,0],1.171,.094,tinta)
  paño(m,0,.582,.012,1.562,.014,tinta)
  letters(m,titular,[0,.423,.02],[1,0],1.59,.185,tinta)
  m.at(pose(0,-.069,.015),()=>foto(m))
  for(let j=-1;j<=1;j++){
    const x=j*.536
    paño(m,x,-.483,.01,.452,.042,j?azul:rojo)
    for(let k=0;k<6;k++){
      const w=k===5?.26:k===j+3?.422:.479
      paño(m,x+(w-.479)/2,-.563-.053*k,.011,w,.021,0x718189)
    }
  }
  letters(m,'Edición '+(i+1)+' / '+noticias.length,[0,-.939,.015],[1,0],1.19,.114,rojo)
  return m
}

function modelo(r,u,y,v,a=0){
  const [x,z]=r.point(u,v)
  return pose(x,r.y+y,z,r.yaw+a)
}

export function portadas(m,r){
  const [x,z,a]=panel
  r.block(x,z,2.167,.694,2.975,a)
  m.at(pose(x,0,z,a),()=>{
    for(const s of [-1,1]){
      m.box(s*.69,.131,0,.161,.26,.651,tinta,M.metal)
      m.box(s*.69,.404,0,.077,.569,.092,tinta,M.metal)
    }
    m.box(0,1.562,0,2.014,2.366,.139,tinta,M.metal)
    m.box(0,2.811,0,2.016,.246,.143,rojo,M.metal)
    letters(m,'Portada',[0,2.821,.089],[1,0],1.116,.201,papel)
    letters(m,'Redacción',[0,1.719,-.08],[-1,0],1.775,.282,papel)
  })
  const [u,v]=offset(panel,0,.085,a)
  const pos=modelo(r,u,1.559,v,a)
  r.mobiles=noticias.map((n,i)=>{
    const mesh=portada(n,i)
    return {mesh,motion:(_t,s)=>(s?.portada??0)===i?pos:null}
  })
}

// Se conserva en el banco el nivel del MP3 cada 50 ms. El vúmetro de la
// pared usa ese nivel incluso al jugar en silencio y al cambiar de cámara.
export function piloto(m,r){
  const z=-10.396,y=2.977
  m.box(0,y,z,4.708,.473,.123,0x0b1c2b,M.metal)
  const luz=new Mesh()
  paño(luz,0,0,0,1.782,.321,0xff2232,M.light)
  letters(luz,'En el aire',[0,.006,.014],[1,0],1.584,.245,0xffffff,null,M.backlit)
  letters(m,'Estudio 1',[0,y,z+.074],[1,0],1.483,.23,papel)
  const central=modelo(r,0,y,z+.092)
  r.mobiles.push({mesh:luz,motion:(_t,s)=>s?.boletin?central:null})
  const rayas=new Mesh(),pares=[]
  paño(rayas,0,0,0,.094,.231,0x60ef9c,M.light)
  for(let i=0;i<9;i++)for(const s of [-1,1]){
    const x=s*(.993+i*.133)
    paño(m,x,y,z+.077,.091,.231,0x244249)
    pares.push(modelo(r,x,y,z+.091))
  }
  r.mobiles.push({mesh:rayas,copies(t,s){
    if(!s?.boletin)return []
    const {voice,start}=s.boletin,nivel=Number(clips[voice][3][Math.floor((t-start)*20)]||0)
    return pares.slice(0,nivel*2)
  }})
}

function control(x,z){
  if(Math.abs(x)<2.188 && z< -3.916 && z>mesa[1]+.18)return 'radio'
  const u=x-panel[0],v=z-panel[1]
  if(v>.186 && Math.hypot(u,v)<2.909)return 'portada'
}

export const edicion={
  start(){return {portada:0,boletin:null}},
  actionIcon:'news',
  action(s,x,z){
    const puesto=control(x,z),tema=noticias[s.portada].tema
    if(puesto==='radio')return s.boletin?'Parar el boletín':'Emitir · '+tema
    if(puesto==='portada')return 'Cambiar portada · '+tema
  },
  operate(s,sim){
    const {walker}=sim
    if(control(...this.local(walker.x,walker.z))==='portada'){
      s.portada=(s.portada+1)%noticias.length
      return noticias[s.portada].titular+' · Pasa al estudio del fondo'
    }
    if(s.boletin){
      s.boletin=null
      return 'Fin de la emisión'
    }
    const {voice}=noticias[s.portada],label=clips[voice]
    const duracion=label[3].length/20+.14
    s.boletin={voice,start:sim.time,duracion}
    sim.announce(label[2],duracion*1000)
  },
  advanceMotion(s,dt,sim){
    if(s.boletin && sim.time-s.boletin.start>=s.boletin.duracion)s.boletin=null
  },
  drawPlan(g,deck,s){
    g.fillStyle='#ffcb56'
    g.fillRect(panel[0]-1,panel[1]-.304,2,.608)
    g.fillStyle=s?.boletin?'#ff5257':'#6ddcfd'
    g.fillRect(-1.741,mesa[1]-.426,3.482,.852)
  }
}
