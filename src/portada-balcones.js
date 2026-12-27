import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { blanco, cal, cinta, crema, fila, hierro, madera, oro, sombra } from './portada-luces.js'

// Las tres puertas del centro comparten un balcón corrido en cada planta.
// Las otras seis llevan balcones cortos y ornamento distinto en cada piso.
const plantas=[4.923,8.678,12.407],huecos=[-11.57,-8.13,-4.737,0,4.737,8.13,11.57]
const ancho=x=>x?1.946:6.115
const concha=x=>x && Math.abs(x)!==8.13
const frente=[0,0,1],pasos=14

// Las curvas comparten los dos vértices del tramo anterior. El avance
// de u es continuo para que las hileras no se corten en cada dovela.
function tira(m,i,p,q,color=hierro,mat=M.metal,n=frente,u=0,v=0){
  const j=m.vertex(p,n,color,mat,u,1-v)
  m.vertex(q,n,color,mat,u,v)
  if(i){
    m.index(j-2,j,j+1)
    m.index(j-2,j+1,j-1)
  }
}

function mediaCorona(m,x,r,z,R,Z,color,mat=M.plaster){
  const largo=mat===M.bulbs?Math.round(Math.PI*(r+R)/.284):1
  for(let i=0;i<=pasos;i++){
    const a=i*Math.PI/pasos,c=-Math.cos(a),s=Math.sin(a)
    const lado=Math.sign(z-Z)
    const n=lado?[lado*c,lado*s,0]:frente
    tira(m,i,[x+r*c,16.66+r*s,z],[x+R*c,16.66+R*s,Z],color,mat,n,i*largo/pasos)
  }
}

function remate(m,x){
  // El alero gira sobre la concha. Se construye hasta la mitad del fondo
  // desde cada cara para que cubierta e intradós tengan volumen al pasar.
  const centro=m.vertex([x,16.66,1.332],frente,cal,M.plaster,.5,1)
  for(let i=0;i<=pasos;i++){
    const a=i*Math.PI/pasos,c=-Math.cos(a),s=Math.sin(a)
    const j=m.vertex([x+c*1.055,16.66+s*1.055,1.332],frente,cal,M.plaster,.5+.5*c,1-s)
    if(i)m.index(centro,j,j-1)
  }
  mediaCorona(m,x,1.055,1.748,1.45,1.748,crema)
  mediaCorona(m,x,1.45,1.748,1.45,0,crema)
  mediaCorona(m,x,1.055,1.332,1.055,1.748,0xeec582)
}

// Las bombillas quedan fuera de las hojas. El vidrio toma solo el halo
// de la trama, a v constante, para difundir la tira blanca del borde.
function vidrio(m,x,y){
  for(const i of [-1,0,1]){
    const u=x+i*.18
    tira(m,i+1,[u,y+.378,1.406],[u,y+2.411,1.406],0xa7cfe2,M.bulbs,frente,i?.698:.831,.5)
  }
}

function ventana(m,x,y){
  paño(m,x,y+1.27,1.382,1.136,2.54,madera)
  paño(m,x,y+1.395,1.394,1,2.123,blanco,M.lamp)
  for(const s of [-1,1])vidrio(m,x+s*.271,y)
  paño(m,x,y+1.967,1.417,1,.185,blanco,M.lamp)
  paño(m,x,y+1.398,1.428,.085,2.158,madera)
  paño(m,x,y+1.967,1.439,1.035,.098,madera)
}

export function balconadas(m){
  for(const [x,w] of [[0,6.6],[-8.15,4],[8.15,4],[-13.249,.502],[13.249,.502]]){
    m.box(x,16.78,.872,w,.24,1.744,crema,M.plaster)
    fila(m,x,16.834,1.766,w)
  }
  paño(m,0,10.566,1.366,6.217,12.19,crema)
  for(const x of huecos){
    const w=ancho(x)
    if(concha(x))remate(m,x)
    for(const y of plantas){
      if(x)paño(m,x,y+1.631,1.366,w,3.262,crema)
      for(const u of x?[x]:[-2.146,0,2.146])ventana(m,u,y)
      m.box(x,y-.162,1.55,w+.255,.324,.456,crema,M.plaster)
      fila(m,x,y-.077,1.8,w+.215)
      paño(m,x,y+.858,1.714,w+.046,.059,hierro,M.metal)
      for(const s of [-1,1])paño(m,x+s*w/2,y+.436,1.708,.053,.867,hierro,M.metal)
    }
  }
}

function peineta(m,x){
  for(const r of [1.124,1.388])mediaCorona(m,x,r-.052,1.768,r+.052,1.768,oro,M.bulbs)
  m.box(x,16.108,1.44,2.027,.239,.21,crema,M.plaster)
  fila(m,x,16.151,1.559,2.022)
  for(let i=-3;i<=3;i++){
    const a=i*.39
    const punto=(ang,r)=>[x+Math.sin(ang)*r,16.206+Math.cos(ang)*r,1.545]
    m.quad(punto(a,.035),punto(a+.186,.59),punto(a,.702),punto(a-.186,.59),0xe5b868,M.plaster)
    cinta(m,x+.122*Math.sin(a),16.206+.122*Math.cos(a),1.558,x+.628*Math.sin(a),16.206+.628*Math.cos(a),.093,oro,M.bulbs)
  }
}

function dinteles(m,x,y,piso){
  const w=ancho(x),t=y+2.544
  m.box(x,t+.084,1.428,w+.063,.168,.132,crema,M.plaster)
  fila(m,x,t+.079,1.508,w+.04)
  for(const u of x?[x]:[-2.146,0,2.146]){
    for(const s of [-1,1]){
      const a=u+s*.746
      fila(m,a-.14,y+1.27,1.405,.098,2.53)
      fila(m,a+.14,y+1.27,1.405,.098,2.53)
    }
  }
  if(piso===2){
    m.box(x,t+.717,1.49,w+.063,.434,.33,crema,M.plaster)
    m.box(x,t+.989,1.553,w+.292,.123,.456,crema,M.plaster)
    for(const h of [.566,.852])fila(m,x,t+h,1.67,w)
    fila(m,x,t+.994,1.794,w+.264)
  }else if(piso===1 && x){
    // La faja oblicua bajo los balcones del tercero se repite en los dos lados.
    cinta(m,x-.945,t+.625,1.471,x+.945,t+.282,.184,sombra,M.plaster)
    cinta(m,x-.945,t+.649,1.484,x+.945,t+.306,.158,crema,M.plaster)
    cinta(m,x-.945,t+.649,1.497,x+.945,t+.306,.099,oro,M.bulbs)
  }else{
    fila(m,x,t+.449,1.42,w)
    if(piso===1){
      m.box(0,t+.421,1.485,1.53,.506,.218,crema,M.plaster)
      for(const h of [.235,.529])fila(m,0,t+h,1.61,1.528)
    }
  }
}

function baranda(m,x,y){
  const w=ancho(x),n=x?4:6
  m.box(x,y-.378,1.426,w+.094,.139,.229,0xe6b771,M.plaster)
  fila(m,x,y-.39,1.554,w+.072)
  fila(m,x,y-.235,1.792,w+.205)
  paño(m,x,y+.726,1.705,w,.037,hierro,M.metal)
  paño(m,x,y+.075,1.705,w,.047,hierro,M.metal)
  fila(m,x,y+.827,1.731,w,.088)
  for(let i=1;i<n;i++)paño(m,x+(i/n-.5)*w,y+.437,1.71,.033,.856,hierro,M.metal)
  for(const s of [-1,1]){
    const u=x+s*w/2
    for(const h of [.066,.847]){
      m.quad([u,y+h,1.363],[u,y+h,1.717],[u,y+h+.044,1.717],[u,y+h+.044,1.363],hierro,M.metal)
    }
  }
}

export function molduras(m){
  for(const x of huecos){
    if(concha(x))peineta(m,x)
    plantas.forEach((y,piso)=>{
      dinteles(m,x,y,piso)
      baranda(m,x,y)
    })
  }
}

// En los balcones centrales, los rizos enfrentados dejan a la vista el
// cristal. Cada vuelta se recorre como una sola tira de hierro.
function voluta(m,x,y,s){
  for(let i=0;i<=15;i++){
    const t=i/15,a=t*8.74-.94,r=.266-.229*t
    const p=d=>[x+s*d*Math.cos(a),y+d*Math.sin(a),1.716]
    tira(m,i,p(r-.014),p(r+.014))
  }
}

// Parte inferior en forma de gota. La pareja de pletinas comparte el
// nudo de arriba, pero queda separada en el pie de la baranda.
const trazo=[[.183,.724],[0,.54],[.196,.244],[.185,.146],[.104,.088],[.063,.165]]
function gota(m,x,y,s){
  for(let i=0;i<trazo.length;i++){
    const [u,v]=trazo[i],[a,b]=trazo[Math.max(0,i-1)],[c,d]=trazo[Math.min(trazo.length-1,i+1)]
    const r=.0125/Math.hypot(c-a,d-b)
    const p=f=>[x+s*(u+f*(d-b)*r),y+v-f*(c-a)*r,1.715]
    tira(m,i,p(-1),p(1))
  }
}

function guirnalda(m,x,y){
  for(const d of [-.47,0,.47]){
    for(let i=0;i<=4;i++){
      const u=x+d+(i-2)*.117,v=y+2.976-.136*Math.sin(i*Math.PI/4)
      tira(m,i,[u,v-.028,1.405],[u,v+.028,1.405],sombra,M.plaster)
    }
  }
}

export function rejeria(m){
  for(const x of huecos)for(const y of plantas){
    if(x && y===plantas[0])guirnalda(m,x,y)
    for(const u of x?[x]:[-2.146,0,2.146])for(const s of [-1,1]){
      const a=u+s*.746,t=y+2.544
      m.box(a,t-.012,1.456,.321,.25,.195,0xecc17f,M.plaster)
      fila(m,a,t-.069,1.567,.311)
      m.tri([a-.142,t-.129,1.529],[a,t-.306,1.529],[a+.142,t-.129,1.529],sombra,M.plaster)
    }
    const n=x?4:6,d=ancho(x)/n
    for(let i=0;i<n;i++){
      const u=x+(i+.5-n*.5)*d
      for(const s of [-1,1]){
        if(x)gota(m,u,y,s)
        else{
          voluta(m,u+s*.257,y+.451,s)
          cinta(m,u+s*.416,y+.236,1.715,u+s*.195,y+.084,.027)
        }
      }
    }
  }
}
