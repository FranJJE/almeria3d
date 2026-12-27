import { letters } from './lettering.js'
import { mix, mul, pose, smooth, TAU } from './math.js'
import { M, Mesh, tint } from './mesh.js'

const carmin=0xac1830,laton=0xd99b54,sombra=0x291e27,arena=0xeba458
const boca=4.187,riel=-10.729,suelo=1.032
const apertura=(e,t)=>e?mix(e.inicio,e.fin,smooth(0,e.duracion,t-e.desde)):0

// Desde el pasillo central se puede abrir el telón y cambiar de opinión a
// mitad del movimiento. El reloj de la partida manda incluso con dos vistas.
export const funcionApolo={
  start:t=>({inicio:0,fin:0,desde:t,duracion:1}),
  action:(e,x,z,y)=>y<.07 && Math.abs(x)<.869 && z>-5.123 && z<2.86?
    (e.fin?'Cerrar el telón':'Abrir el telón'):null,
  operate(e,{time}){
    e.inicio=apertura(e,time)
    e.desde=time
    e.fin=1-e.fin
    e.duracion=Math.max(.086,2.573*Math.abs(e.fin-e.inicio))
    return e.fin?'La Chanca al atardecer · Teatro Apolo':'Se cierra el telón · Teatro Apolo'
  },
  frame:(t,e)=>apertura(e,t)
}

// Bastidores de madera escalonados como un recortable de La Chanca.
// La luz del puerto queda al fondo, detrás del cerro y las casas.
function decorado(m){
  const fondo=-14.716
  const plano=(x,y,z,w,h,c,mat=M.paint)=>m.box(x,y,fondo+z,w,h,.069,c,mat)
  const bandas=[0xf58552,0xfa855d,0xf5785b,0xe66a65,0xd36576,0xb35e81,0x865882,0x645486,0x43427c,0x363966,0x2d335e,0x252b58]
  for(let i=0;i<bandas.length;i++)plano(0,1.203+i*.461,.01,10.36,.466,bandas[i])
  m.tube([-2.115,4.14,fondo+.041],[-2.115,4.14,fondo+.095],.791,.791,0xffcf6e,M.light,48)
  for(const [x,y,t] of [[-1.66,4.31,.951],[-.834,4.567,.579],[2.012,4.648,1.231]])
    plano(x,y,.129,t,.024,0xffbe86)
  const monte=[[-4.893,1.912],[-3.724,2.405],[-2.149,2.641],[-1.42,3.187],
    [.972,3.331],[1.816,2.898],[2.478,2.964],[4.923,1.614]]
  const valle=monte.map(([x,y])=>[x,y,fondo+.486])
  for(let i=1;i<valle.length;i++){
    const a=valle[i-1],b=valle[i]
    m.quad([a[0],1,a[2]],[b[0],1,b[2]],b,a,0x764035,M.plaster)
  }
  for(const [x,y,w,h] of [[-1.274,2.943,.381,.834],[-.302,3.048,.218,.622],[.834,3.065,.449,.824],[1.574,2.586,.273,.581],[2.41,2.689,.248,.466]]){
    plano(x,y+h/2,.521,w,h,arena)
    for(let i=-1;i<=1;i++)plano(x+i*w*.397,y+h,.521,w*.188,.081,arena)
    plano(x+w*.356,y+h/2,.573,w*.282,h,0x9b5142)
    plano(x-.05,y+h*.68,.599,.031,.083,0x512c36)
  }
  plano(-.202,3.347,.456,2.476,.44,0xd58550)
  for(let i=0;i<27;i++)plano(-1.39+i*.093,3.598,.456,.049,.089,0xd58550)
  m.quad([.801,3.12,fondo+.354],[2.435,2.882,fondo+.354],[2.435,3.063,fondo+.354],[.801,3.582,fondo+.354],0xd3784a,M.plaster)
  for(let k=2;k>=0;k--){
    for(let i=-7;i<=7;i++){
      const x=i*.611+(k===1?.232:0),z=2.76-.693*k
      const base=1.012+.247*k,h=.316+.396*Math.abs(Math.cos(i*1.35+k))+.081*k
      const c=[0xffdfa6,0x41a4ae,0xe06631,0xecae4d,0xf9ebcc,0x5b80b0][(i+8+k*2)%6]
      m.box(x,base+h/2,fondo+z,.619,h,.216,c,M.plaster)
      plano(x,base+h,fondo+z+.09,.644,.043,0xffebc2)
      if((i+k)%2)plano(x-.16,base+.159,fondo+z+.124,.161,.348,0x543429)
      plano(x+.102,base+h*.592,fondo+z+.126,.159,.144,(i+k)%3?0x273b4d:0xffdf82,(i+k)%3?M.paint:M.light)
    }
  }
  for(const [x,z,h] of [[-3.154,3.124,1.814],[2.471,2.153,1.315],[3.047,2.989,2.327]]){
    m.post(x,1,fondo+z,h,.062,0x382336,M.iroko,7,.035)
    for(let i=0;i<9;i++){
      const a=i*TAU/9,d=h*(i%2?.247:.317),y=1+h
      const p=[x,y,fondo+z],b=[x+Math.cos(a)*d*.55,y+.36*d,fondo+z+Math.sin(a)*d*.55]
      m.tube(p,b,.021,.063,0x15353b,M.plaster,4)
      m.tube(b,[x+Math.cos(a)*d,y-(i%2?.492:.024)*d,fondo+z+Math.sin(a)*d],.069,.004,0x14303c,M.plaster,4)
    }
  }
}

function terciopelo(m,ancho,y,alto,n){
  const punto=(i,v,z=0)=>[ancho*i/n,y+v,.07*Math.cos(TAU*i/6)+z]
  for(let i=0;i<n;i++){
    const color=tint(carmin,.79+.19*Math.cos(TAU*(i+.5)/6))
    for(const [a,b,c,material] of [[0,.057,laton,M.iroko],[.057,alto,color,M.cloth]])
      m.quad(punto(i,a),punto(i+1,a),punto(i+1,b),punto(i,b),c,material)
  }
}

export function escenaApolo(m,r){
  decorado(m)
  r.block(0,-12.988,14,4.965)
  for(const s of [-1,1]){
    for(let k=0;k<2;k++){
      const z=riel+.631+k*1.722
      m.at(pose(s*5.433,suelo,z),()=>terciopelo(m,-s*1.463,.006,5.55,36))
      r.block(s*5.5,z,3.14,.278)
    }
    const tela=new Mesh()
    tela.at(pose(s===1?-boca-.057:0,0,0),()=>terciopelo(tela,boca+.057,.029,5.308,126))
    const [x,z]=r.point(boca*s,riel+s*.08)
    const transform=pose(x,r.y+suelo,z,r.yaw)
    r.mobiles??=[]
    r.mobiles.push({mesh:tela,motion(t,state,frame){
      const tramo=pose(0,0,0)
      tramo[0]=1-.878*frame
      return mul(transform,tramo)
    }})
  }
  m.at(pose(-boca,5.501,-7.249),()=>terciopelo(m,2*boca,0,1.085,234))
  letters(m,'APOLO',[0,6.943,-7.025],[1,0],1.876,.417,laton)
  for(let i=-4;i<=4;i++){
    m.box(i*.894,suelo+.068,-7.205,.461,.132,.178,sombra,M.metal)
    m.box(i*.894,suelo+.116,-7.218,.321,.047,.155,0xffdfa3,M.light)
  }
}
