import { M } from './mesh.js'
import { offset } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'

const crema=0xf5ebd2,granito=0x46534c,laton=0xd4aa6b,marco=0x43332a,madera=0x9b6240

export const lugar={
  real:[715.86,241.21,.49],local:[715.19,268.39,-.137],
  borde:[[-7.8,-2.523],[12.084,-2.523],[12.084,7.605],[-7.8,7.605]],
  reducido:[[-4.31,-3.62],[4.06,-3.62],[4.06,5.23],[-4.31,5.23]]
}

export function patioLocal(){
  return lugar.reducido.map(([x,z])=>offset(lugar.local,x,z,lugar.local[2]))
}

// En la galería hay locales en uso y otros con la persiana bajada.
// Arriba se ven los equipos de aire y la carpintería blanca del entresuelo.
export function bajosPatio(m,l,r,i,base,top,detalle){
  const d=r-l,c=(l+r)/2
  paño(m,c,(base+top)/2-.162,.013,d,top-base+.33,granito,M.granito,[0,0,d/2.2,1.31])
  if(d<1.216)return
  const n=Math.max(1,Math.round(d/4.318)),w=d/n-.217
  for(let j=0;j<n;j++){
    const u=l+(j+.5)*d/n,k=(i*3+j)%7,y=base+1.294
    const a=k===2 || k===5
    paño(m,u,y,.025,w,2.388,a?marco:0x9b754f,M.metal)
    if(a){
      paño(m,u,y,.039,w-.142,2.253,k===2?0xdec4a5:0xbcb8a9,M.shutter,[0,0,w/3,.97])
    }else{
      const t=k%4*.25
      paño(m,u,y,.041,w-.147,2.254,0xe5d6c1,M.showcase,[.247,t+.004,.753,t+.246])
    }
    if(!detalle)continue
    for(const s of [-1,1])m.box(u+s*w*.5,y,.074,.065,2.534,.125,marco,M.metal)
    m.box(u,y+1.295,.146,w+.072,.212,.301,i%2?granito:madera,i%2?M.granito:M.iroko)
    if(a || w<1.82)continue
    const puerta=u+w/2-.936
    m.box(puerta,y,.059,.059,2.264,.093,marco,M.metal)
    m.box(puerta+.154,y-.124,.135,.044,.596,.07,laton,M.chrome)
    m.box(u-.482,base+.186,.071,w-.921,.461,.141,granito,M.granito)
    m.box(u-.482,base+.419,.112,w-.916,.046,.179,laton,M.metal)
    if(w>3.74)m.box(u-.512,y,.057,.048,2.253,.079,marco,M.metal)
  }
}

export function pisoPatio(m,w,altura,detalle,local){
  const n=Math.max(1,Math.round(w/3.286)),d=w/n
  paño(m,0,4.413,.068,w,2.629,0x535b51,M.granito,[0,0,w/2.57,1.165])
  for(let j=0;j<n;j++){
    const x=(j+.5)*d-w/2
    paño(m,x,4.541,.08,d-.54,1.445,crema,M.metal)
    paño(m,x,4.543,.098,d-.696,1.262,j%3?0x648086:0xb1a78f,j%3?M.glass:M.shutter)
    if(!detalle)continue
    m.box(x,4.54,.127,.065,1.34,.073,crema,M.metal)
    if(j%2===0 && d>2.66){
      const u=x-d*.397
      m.box(u,4.147,.291,.834,.579,.443,0xdddbc7,M.metal)
      m.tube([u-.083,4.147,.516],[u-.083,4.147,.53],.233,.233,marco,M.metal,10)
      paño(m,u-.083,4.147,.542,.475,.475,crema,M.rejilla,[0,0,5,5])
    }
  }
  m.box(0,5.654,.093,w+.078,.121,.386,crema,M.marble)
  if(local){
    const pisos=Math.round((altura-5.7)/2.982)
    paño(m,0,(altura+5.7)/2,.023,w,altura-5.7,0xf2dab7,M.veranda,[0,0,n,pisos])
    for(let i=1;i<=pisos;i++)m.box(0,5.639+(altura-5.7)*i/pisos,.063,w,.125,.243,crema,M.plaster)
  }
}

// Las molduras circulares distinguen la salida de Gregorio Marañón.
export function aros(m,w,detalle){
  const n=Math.round(w/4.117)
  paño(m,0,4.61,.043,w,1.978,0xe8cdbb,M.marble,[0,0,n,1])
  for(let j=0;j<n;j++){
    const x=w*((j+.5)/n-.5)
    m.tube([x,4.635,.045],[x,4.635,.104],.856,.856,0xc0a897,M.ashlar,detalle?20:10)
    m.tube([x,4.635,.109],[x,4.635,.115],.792,.792,0xeed6c4,M.marble,detalle?20:10)
    if(detalle)m.box(x-w/(2*n),4.604,.057,.018,1.972,.048,0xc0a797,M.marble)
  }
}

// Juegos de madera y un ábaco en el frente infantil de Ronda.
export function juegosRonda(m,l,r,base,detalle){
  const x=(l+r)*.5,w=r-l-.156
  paño(m,x,base+1.351,.037,w,2.912,0x215177,M.metal)
  paño(m,x,base+1.247,.052,w-.246,2.217,0x618b9a,M.glass)
  const colores=[0xf1ba34,0xe86a50,0x479ec5,0x7bbf76]
  const paso=(w-.224)/4
  for(let i=1;i<4;i++)m.box(l+.19+i*paso,base+1.247,.074,.082,2.237,.118,crema,M.metal)
  m.box(x,base+2.644,.164,w+.059,.574,.345,0x25647e,M.metal)
  letters(m,'Chiquipark',[x,base+2.645,.351],[1,0],4.974,.514,0xffd26e,null,M.backlit)
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+s*paso*1.5
    m.box(u,base+.301,.132,paso-.07,.617,.235,0xdb9767,M.iroko)
    for(let i=0;i<3;i++){
      const v=base+.814+i*.394
      m.box(u,v,.133,paso-.063,.047,.048,laton,M.metal)
      for(let j=0;j<=4;j++){
        const a=u+s*(j*.267-.917+(j>i?.731:0))
        m.ellipsoid(a,v,.161,.112,.142,.133,colores[(i+j)%4],M.plaster,6,3)
      }
    }
  }
}
