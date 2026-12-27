import { letters } from './lettering.js'
import { contorno, frente, paño, volumen } from './levante-arquitectura.js'
import { alta } from './locales-centro.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const azul=0x203878,verde=0xb3df4d,blanco=0xfffdf1,oscuro=0x171f37
function cruz(m,u,v,z){
  m.box(u,v,z,.873,.316,.072,verde,M.lamp)
  m.box(u,v,z,.316,.873,.073,verde,M.lamp)
}

function botica(m,w,detalle,real){
  const alto=real?3.875:3.383
  m.box(0,alto*.5-.098,.112,w,alto+.369,.208,azul,M.metal)
  const escaparate=Math.min(4.66,w*.192)
  for(const s of [-1,0,1]){
    const x=s*w*.349
    paño(m,x,1.207,.224,escaparate,2.511,0x293f4c,M.window)
    for(const t of [-1,0,1])m.box(x+t*escaparate/2,1.241,.254,.068,2.563,.086,oscuro,M.metal)
    m.box(x,1.93,.26,escaparate,.067,.088,oscuro,M.metal)
    if(s){
      letters(m,'FARMACIA',[x,alto-.527,.238],[1,0],w*.26,.602,verde,null,M.backlit)
      letters(m,'500 VIVIENDAS',[x,alto-1.026,.241],[1,0],w*.271,.37,blanco)
      if(detalle)m.box(x,1.145,.263,escaparate,.399,.025,0x829cbb,M.glass)
    }
  }
  const l=escaparate/2
  for(const s of [-1,1]){
    const x=s*(l+.603)
    m.box(s*l*.48,1.148,.294,l*.969,.333,.028,0xcdedec,M.glass)
    m.box(s*.114,1.21,.318,.041,.57,.047,blanco,M.metal)
    m.box(x,1.453,.273,.752,1.029,.087,blanco,M.metal)
    paño(m,x,1.816,.323,.742,.191,0x29716a)
    letters(m,s===1?'HORARIO':'GUARDIA',[x,1.815,.336],[1,0],.621,.135,blanco)
    if(detalle){
      for(let j=0;j<5;j++)paño(m,x,1.628-j*.123,.328,j%2?.394:.567,.032,azul)
      paño(m,s*l*.552,1.142,.316,.242,.077,azul)
      paño(m,s*l*.552,1.142,.317,.077,.242,azul)
    }
  }
  m.box(0,2.513,.349,escaparate+.249,.188,.55,azul,M.metal)
  m.box(0,2.409,.48,escaparate,.024,.062,0xf2fbff,M.lamp)
  m.box(0,2.522,.641,.427,.209,.037,oscuro,M.metal)
  letters(m,'7',[0,2.522,.673],[1,0],.111,.163,blanco)
  if(real){
    for(const s of [-1,1])m.box(s*2.83,alto+.533,.05,.083,1.562,.114,oscuro,M.metal)
    m.box(0,alto+1.126,.074,7.828,1.707,.178,azul,M.metal)
    for(const s of [-1,1])cruz(m,s*3.247,alto+1.13,.185)
    for(let i=-5;i<=5;i++){
      const x=i*w/11
      m.tube([x,alto,.165],[x,alto+.407,.714],.031,.037,oscuro,M.metal,6)
      m.box(x,alto+.435,.754,.535,.073,.192,oscuro,M.metal)
      m.box(x,alto+.395,.741,.486,.023,.163,0xffebb2,M.lamp)
    }
  }else cruz(m,-w*.186,2.895,.316)
  const y=real?alto+1.405:3.077
  letters(m,'FARMACIA',[0,y,.264],[1,0],real?5.136:3.735,real?.794:.42,verde,null,M.backlit)
  letters(m,'500 VIVIENDAS',[0,y-(real?.739:.341),.264],[1,0],real?4.575:3.367,real?.433:.237,blanco)
}

function fachada(m,b,city,detalle){
  const real=!!city.survey
  return volumen(m,b,city,0xf1dfc2,({i,w,base,wall})=>{
    wall()
    if(i===(real?3:1))m.at(pose(0,base,0),()=>botica(m,Math.min(w-.184,29.784),detalle,real))
    if(real)return
    for(let j=0;j<Math.floor((b.height-3.52)/3);j++){
      const y=4.986+j*3
      for(let x=2.073;x<w-1.49;x+=3.214){
        paño(m,x-w/2,y,.077,1.449,1.702,blanco)
        paño(m,x-w/2,y,.093,1.318,1.591,0x38414d,M.window)
        if(detalle)m.box(x-w/2,y+.417,.11,1.36,.62,.053,0xe2dbce,M.shutter)
      }
    }
  })
}

export function farmaciaQuinientas(city){
  const real=!!city.survey
  const [x,z]=real?[1408.6,761.9]:[1298.174,793.673]
  const b=city.blocks.cell(x,z).find(t=>Math.hypot(t.cx-x,t.cz-z)<.12 && !t.modelo && !t.minHeight)
  if(!b || contorno(b).length!==4)return
  const calle='Plaza del Niño Jesús'
  const ficha=real?b.facades?.get(3)?.find(t=>t.kind==='pharmacy'):
    alta(city,b,1,.067,frente(contorno(b),1).w-.067,'pharmacy','500 Viviendas','7',null,calle)
  if(!ficha)return
  Object.assign(ficha,{street:calle,number:'7',title:'500 Viviendas',aliases:'Farmacia Quinientas Viviendas Darrícal'})
  const f=frente(contorno(b),real?3:1)
  for(const u of real?[-10.39,0,10.39]:[0]){
    const p=offset([f.x,f.z],u,.96,f.yaw)
    city.fixture(p,city.land.base(...p)+2.327,1.232)
  }
  b.modelo=fachada
}
