import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'

const acero=0x6a7374,cal=0xf5ebd6,bronce=0x806950,carbon=0x333d41,miel=0xffddb2
const grava=0xad9373,ocre=0xc99365,roca=0xd4b088

function cartel(m,x,y,z,giro,titulo,linea,w=2.456){
  m.at(pose(x,y,z,giro),()=>{
    m.box(0,0,0,w,.654,.084,carbon,M.metal)
    paño(m,0,.022,.053,w*.954,.014,0xd3a66f)
    letters(m,titulo,[0,.171,.067],[1,0],w-.22,.241,cal)
    letters(m,linea,[0,-.139,.067],[1,0],w-.236,.179,miel)
  })
}

// Pasamanos sin plano opaco entre los montantes. Permiten seguir el
// perfil de los restos al girar la cámara, incluso a la altura de la cintura.
function baranda(m,x,z,f,g){
  const n=Math.ceil(Math.hypot(f-x,g-z)/1.44)
  for(let i=0;i<=n;i++){
    const u=x+(f-x)*i/n,v=z+(g-z)*i/n
    m.box(u,.417,v,.043,1.108,.049,acero,M.chrome)
    m.box(u,.096,v,.072,.118,.089,acero,M.metal)
  }
  for(const [t,r] of [[.101,.021],[.898,.022],[1.012,.037]])
    m.tube([x,t,z],[f,t,g],r,r,acero,M.chrome,6)
  m.tube([x,-.095,z],[f,-.095,g],.027,.027,miel,M.light,5)
}

function pasarela(m,u,v,w,d){
  m.box(u,-.151,v,w,.292,d,carbon,M.metal)
  m.box(u,-.057,v,w-.042,.118,d-.041,0xc3b9ab,M.marble)
  const n=Math.ceil(d/1.316)
  for(let i=0;i<n;i++)m.box(u,.009,v+d*((i+.5)/n-.5),w-.054,.013,.028,acero,M.metal)
}

// Dos arranques cuadrangulares protegen la puerta. Sólo se levantan
// por encima del foso algunos lienzos con su núcleo de mampostería.
function muralla(m,rng,inicio,fin){
  const largo=fin-inicio,eje=-(inicio+fin)/2
  for(const lado of [-1,1]){
    const x=-.444+lado*2.628
    const ancho=2.723
    m.box(x,-.682,eje,ancho,.707,largo-.207,grava,M.stone)
    for(const signo of [-1,1]){
      m.box(x,-.46,eje+signo*(largo/2-.353),ancho+.233,.622,.466,roca,M.ashlar)
      m.box(x+signo*(ancho/2-.139),-.387,eje,.317,.824,largo-.43,roca,M.stone)
    }
    const n=Math.ceil(largo/.728)
    for(let i=0;i<n;i++){
      const z=eje+largo*((i+.5)/n-.5)
      const t=i/n,h=lado<0?.347+2.715*Math.max(0,1.1-1.534*Math.abs(t-.34)):.312+.889*t
      const u=x+lado*.327
      m.box(u,h/2-.198,z,1.036,h+.456,largo/n+.023,roca,M.stone)
      // El borde irregular se resuelve en hiladas cortas. Los dos
      // tonos de mortero dejan distinguir el paramento del relleno.
      const k=Math.ceil(h/.314)
      for(let j=0;j<k;j++){
        const w=.732+rng()*.289,v=z+(j%2?.1:-.091)
        m.box(u-lado*(.492+rng()*.102),(j+.5)*h/k-.081,v,.267,h/k-.039,w*largo/n,tint(roca,.811+rng()*.271),M.ashlar)
      }
      m.ellipsoid(u,h+.025,z,.378,.122+rng()*.183,.288,tint(roca,.84+rng()*.284),M.stone,6,3)
      for(let j=0;j<3;j++)
        m.ellipsoid(x+(rng()-.5)*1.86,-.21,z+(rng()-.5)*.51,.166,.164,.182,roca,M.stone,5,3)
    }
  }
}

// Seis balsas en dos filas en la sala norte. La cara interior es de
// mortero rojizo y el suelo queda bajo la cota de la pasarela.
function balsas(m,rng,inicio,fin){
  const x=-4.543,w=5.667,d=fin-inicio
  m.box(x+w/2,-.922,-(inicio+fin)/2,w,.179,d,0xc19d80,M.stone)
  for(let i=0;i<4;i++)m.box(x+w*i/3,-.531,-(inicio+fin)/2,.179,.697,d+.115,roca,M.stone)
  for(let i=0;i<=2;i++)m.box(x+w/2,-.531,-inicio-i*d/2,w,.695,.179,roca,M.stone)
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const u=x+w*(i+.5)/3,v=-inicio-d*(j+.5)/2
    m.box(u,-.821,v,w/3-.16,.091,d/2-.153,tint(ocre,.84+.24*rng()),M.ashlar)
    for(const lado of [-1,1]){
      m.box(u+lado*(w/6-.11),-.563,v,.064,.488,d/2-.198,ocre,M.stone)
      m.box(u,-.573,v+lado*(d/4-.112),w/3-.201,.463,.074,ocre,M.stone)
    }
    for(let k=0;k<4;k++){
      const t=u+(rng()-.5)*1.488
      m.ellipsoid(t,-.175,v+d/4,.173,.049+.047*rng(),.108,roca,M.stone,6,3)
    }
  }
}

function techo(m,largo){
  m.box(-.448,4.629,-largo/2,9.956,.281,largo,cal,M.paving)
  for(const d of [-1,1]){
    const x=-.444+d*2.337
    m.box(x,4.328,-largo/2,.081,.082,largo,carbon,M.metal)
    const n=Math.ceil(largo/3.123)
    for(let i=0;i<n;i++){
      const z=-largo*((i+.5)/n)
      m.box(x,4.408,z,.032,.176,.039,acero,M.metal)
      m.post(x,4.086,z,.224,.098,carbon,M.metal,8)
      m.post(x,4.071,z,.033,.081,0xffefcf,M.light,8)
    }
  }
}

function vestibulo(m,inicio){
  m.box(0,-.16,-inicio/2,10.224,.32,inicio,0xccc6b8,M.marble)
  cartel(m,2.573,2.206,-inicio+.139,0,'PUERTA DE ALMERÍA','MURALLA Y SALAZONES',2.596)
  cartel(m,-3.324,2.119,-inicio+.114,0,'AL-MARIYYA','FRENTE DEL MAR · SIGLO X',2.91)
  // Esquema de la línea de costa y las torres. Sin material audiovisual.
  m.box(-3.281,1.118,-inicio+.105,2.944,1.207,.08,0x376779,M.plaster)
  for(let i=0;i<7;i++){
    const x=-4.51+i*.411
    m.box(x,1.246,-inicio+.174,.416,.511,.054,0xc69c67,M.ashlar)
    if(i!==3)m.box(x,1.041,-inicio+.219,.25,.264,.063,cal,M.marble)
  }
  for(const d of [-1,1]){
    m.box(-3.281+d*.244,.947,-inicio+.264,.135,.438,.098,miel,M.marble)
    const x=-.444+d*1.418
    m.box(x,1.969,-inicio,.222,5.044,.247,acero,M.metal)
  }
  for(const [u,w] of [[-3.549,3.519],[2.935,3.569]])
    m.box(u,1.166,-inicio-.053,w,3.052,.199,0x8c8271,M.plaster)
}

export function salaPuerta(site,nivel,inicio,paso,largo,eje){
  const {m,y,city,p,rng}=site
  m.at(pose(0,nivel-y,0),()=>{
    techo(m,largo)
    m.box(-.369,-1.207,-largo/2,9.784,.372,largo,grava,M.stone)
    m.box(-.667,1.763,-largo,8.739,5.623,.179,0x998e7c,M.ashlar)
    for(const [x,v,d] of [[-4.954,-largo/2,largo],[3.528,-(largo+inicio)/2,largo-inicio],[4.963,-inicio/2,inicio]]){
      m.box(x,1.731,v,.164,5.599,d+.135,0x9c978e,M.plaster)
      m.box(x,3.349,v,.202,1.352,d+.135,0x526167,M.glass)
      for(let i=0;i<d;i+=1.02)m.box(x,3.349,v+d/2-i,.265,1.368,.042,acero,M.metal)
    }
    m.box(4.187,3.606,-inicio,1.474,1.824,.189,acero,M.plaster)
    if(city.survey){
      // Pantallas cortas donde la esquina del terreno cruza el trasdós.
      m.box(-4.661,1.728,-18.663,.551,5.673,2.1,0x897f74,M.ashlar)
      m.box(-3.549,1.728,-19.545,2.356,5.673,.435,0x897f74,M.ashlar)
      m.box(3.116,1.728,-10.738,.778,5.673,2.379,0x897f74,M.ashlar)
      m.box(3.221,1.728,-17.54,.524,5.662,1.073,0x897f74,M.ashlar)
    }
    // Cerrar el revés del lienzo dejando el hueco de la salida.
    for(const [a,b] of [[-5.127,eje-.921],[eje+.921,5.141]])
      m.box((a+b)/2,1.933,-.232,b-a,5.192,.101,0x938776,M.plaster)
    m.box(eje,3.714,-.213,1.936,1.998,.116,0x938776,M.plaster)
    vestibulo(m,inicio)
    pasarela(m,-.444,-(inicio+paso)/2,2.138,paso-inicio)
    pasarela(m,-.717,-paso,8.143,1.847)
    pasarela(m,2.385,-(paso+largo)/2,1.972,largo-paso)
    for(const d of [-1,1]){
      const x=-.444+d*1.021
      baranda(m,x,-inicio,x,-paso+.944)
      baranda(m,x,-paso+.944,d<0?-4.72:3.276,-paso+.944)
    }
    baranda(m,-4.72,-paso-.886,1.456,-paso-.886)
    baranda(m,1.456,-paso-.886,1.456,-largo+.081)
    muralla(m,rng,inicio+.163,paso-.927)
    balsas(m,rng,paso+1.141,largo-.214)
    cartel(m,-.981,1.996,-largo+.122,0,'FACTORÍA DE SALAZONES','SIGLOS I A IV · SEIS BALSAS',3.423)
    cartel(m,2.746,2.085,-paso+1.229,Math.PI,'PUERTA DE LA MURALLA','AL-MARIYYA · SIGLO X',1.928)
  })
  for(const z of [-1.654,-paso,-largo+1.841])city.fixture(p(-.04,z),nivel+4.032,1.214)
}
