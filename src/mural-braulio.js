import { letters } from './lettering.js'
import { contorno, paño } from './levante-arquitectura.js'
import { along, distance, pose } from './math.js'
import { M } from './mesh.js'
import { lateralesPaso, tramosCerrados } from './pasajes.js'

const sombra=0x392d29,ocre=0x835e49,cal=0xf5e6ca,piedra=0xc39f80

// El motivo del llamador es una pequeña ilustración plana en la propia
// tapia. Cada capa se separa sólo unos milímetros de la anterior.
function llamador(m,x,y,detalle){
  const n=detalle?16:8
  function mancha(u,h,capa,rx,ry,c,angulo=0){
    const z=.035+capa*.004,a=Math.cos(angulo),b=Math.sin(angulo)
    const p=j=>{
      const t=2*Math.PI*j/n,r=rx*Math.cos(t),v=ry*Math.sin(t)
      return [x+u+r*a-v*b,y+h+r*b+v*a,z]
    }
    for(let i=0;i<n;i++)m.tri([x+u,y+h,z],p(i),p(i+1),c,M.plaster,[0,0,1])
  }
  mancha(0,-.04,0,1.133,1.247,sombra)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const h=.77-i*.355,u=s*(.888-i*.022)
      mancha(u,h,1,.247,.433,ocre,s*.43)
      if(detalle)mancha(u-s*.108,h+.098,2,.074,.341,piedra,s*.43)
    }
    mancha(s*.61,.696,3,.418,.372,sombra)
    mancha(s*.629,.699,4,.34,.267,piedra)
  }
  mancha(0,.134,5,.782,.897,0xab876f)
  for(const s of [-1,1]){
    mancha(s*.361,.339,6,.303,.213,sombra,s*.413)
    mancha(s*.319,.594,7,.137,.407,cal,-s*1.12)
    mancha(s*.391,.351,7,.101,.112,0xad8064)
    if(detalle){
      mancha(s*.382,.354,8,.052,.086,0x211c1a)
      mancha(s*.382-.034,.386,9,.036,.034,cal)
    }
    mancha(s*.298,-.173,7,.341,.233,piedra,s*.356)
    if(detalle)mancha(s*.316,-.105,8,.207,.079,cal,s*.361)
    mancha(s*.207,-.379,8,.194,.082,sombra,s*.434)
  }
  mancha(0,.027,9,.207,.145,sombra)
  mancha(-.03,.076,10,.118,.053,0xac9082)
  mancha(0,-.758,9,.345,.406,piedra)
  mancha(0,-.751,10,.257,.311,sombra)
  if(detalle)mancha(-.202,-.517,11,.041,.105,cal,-.608)
}

function catedral(m,x,y,detalle){
  for(const [u,w,h] of [[-.392,1.039,2.351],[.513,.929,1.493],[.456,.41,1.935]]){
    paño(m,x+u,y+h/2,.016,w,h,ocre)
    paño(m,x+u,y+h,.021,w+.064,.103,piedra)
    if(detalle)paño(m,x+u-w*.419,y+h/2,.026,w*.127,h,0x936853)
  }
  for(const u of [.292,.62,.44])paño(m,x+u,y+(u===.44?1.762:1.324),.026,.127,.211,sombra)
  for(const s of [-1,1]){
    paño(m,x-.392+s*.372,y+1.231,.029,.127,2.566,0xaf805e)
    m.tri([x-.392+s*.372-.091,y+2.49,.029],[x-.392+s*.372+.091,y+2.49,.029],
      [x-.392+s*.372,y+2.808,.029],ocre,M.plaster)
  }
  if(detalle){
    const rotulo='CATEDRAL DE ALMERÍA'
    for(let i=0;i<rotulo.length;i++)letters(m,rotulo[i],[x-.553,y+2.232-i*.102,.036],[1,0],.109,.092,cal)
  }
}

function tapia(m,b,city,detalle){
  const p=contorno(b),y=city.land.base(b.cx,b.cz),h=b.height
  const cerrar=(a,f)=>{
    const v=y+h
    m.quad([a[0],y-.6,a[1]],[f[0],y-.6,f[1]],[f[0],v,f[1]],[a[0],v,a[1]],0xd7bda3,M.plaster)
    m.tube([a[0],v,a[1]],[f[0],v,f[1]],.112,.112,cal,M.ashlar,4)
  }
  p.forEach((a,i)=>{
    const f=p[(i+1)%p.length],d=distance(a,f)
    for(const [l,r] of tramosCerrados(b,a,f))cerrar(along(a,f,l/d),along(a,f,r/d))
  })
  lateralesPaso(b,(a,f)=>{
    cerrar(a,f)
    const w=distance(a,f)
    if(w<10)return
    m.at(pose(a[0],y,a[1],Math.atan2(f[1]-a[1],f[0]-a[0])),()=>{
      const v=.133
      paño(m,w/2,v,.014,w,.584,0x8e7664)
      catedral(m,1.239,v+.23,detalle)
      llamador(m,3.951,v+1.446,detalle)
      // Tres bandas color tierra y una cenefa de hierro en la parte alta.
      for(const [i,c] of [cal,ocre,sombra].entries()){
        const x=5.291+i*.899,u=4.343+i*.372
        m.quad([x,v,.022],[x+.454+i*.32,v,.022],[u+.25,h-.085,.022],[u,h-.085,.022],c,M.plaster)
      }
      if(detalle)for(let k=0;k<23;k++){
        const x=5.186+k*.31
        for(const s of [-1,1])
          m.tube([x,h+.363,0],[x+s*.153,h+.05,0],.022,.018,sombra,M.metal,4)
      }
    })
  })
  return true
}

export function muralBraulio(city){
  const b=city.blocks.cell(-200.19,318.415).find(b=>Math.hypot(b.cx+200.19,b.cz-318.415)<.083 &&
    !b.modelo && !b.modelled && b.passages?.length===2 && contorno(b).length===13)
  if(b)Object.assign(b,{height:3.481,levels:1,modelo:tapia})
}
