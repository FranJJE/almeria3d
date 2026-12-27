import { nozzle } from './familias.js'
import { M, UP } from './mesh.js'
import { pose, unit } from './math.js'
import { bajadas, desembocadura, surtidoresPueblos } from './pueblos-velas.js'
import { miradorVelas } from './rosa-velas.js'
import { paving, ribbon, surface } from './suelo.js'

const piedra=0xbeb8aa,claro=0xe6dfc7,acero=0x46494b
const agua=0x71a4a2,espuma=0xc4dada

// La lámina de agua avanza hacia el puerto. Su borde y la caída comparten
// muestras a lo largo de la curva para que no se abran juntas en la presa.
function cascada({m,rng},ancho,arriba,abajo,inicio,fin,vuelo){
  // La lámina curva comparte las columnas de vértices. Unas cinco
  // muestras por metro bastan para la ondulación animada de la espuma.
  const n=Math.ceil(ancho*11),pasos=5,dx=2*ancho/n
  const tonos=[0x4e848d,0x709a9e,0x7dacae,0x90b4b6,0xb0cbcd,espuma]
  const punto=(x,t)=>[x,arriba+(abajo-arriba)*t*t,fin(x)+vuelo*t]
  for(let i=0;i<=n;i++){
    const x=i*dx-ancho,pendiente=(fin(x+.01)-fin(x-.01))*50
    for(let j=0;j<=pasos;j++){
      const t=j/pasos,salto=(arriba-abajo)*2*t
      const normal=unit([-salto*pendiente,vuelo,salto])
      const k=m.vertex(punto(x,t),normal,tonos[j],M.jet,x,1-t)
      if(!i || !j)continue
      const h=k-pasos-1
      m.index(h,k,k-1)
      m.index(h,k-1,h-1)
    }
  }
  for(let i=1;i<=n;i++){
    const x=i*dx-ancho,z=fin(x),l=x-dx,a=punto(l,0),b=punto(x,0)
    m.quad(a,b,[x,arriba,inicio(x)],[l,arriba,inicio(l)],agua,M.lake,[l*.37,0,x*.37,1],UP)
    m.quad([l,abajo-.071,fin(l)],[x,abajo-.071,z],b,a,agua,M.lake)
    if(i%8===1)for(let j=0;j<pasos;j++)
      m.tube(punto(l,j/pasos),punto(l,(j+1)/pasos),.016,.025,espuma,M.jet,5,false)
    if(i%2===0)m.ellipsoid(l,abajo+.026,fin(l)+vuelo,.243+rng()*.084,
      .039+rng()*.091,.172+rng()*.261,espuma,M.jet,6,3)
  }
}

function borde({m},ancho,h,f){
  for(let i=0;i<32;i++){
    const x=ancho*(i/16-1),u=x+ancho/16,z=f(x),v=f(u)
    const largo=Math.hypot(u-x,v-z)
    m.at(pose((x+u)/2,h,(z+v)/2,Math.atan2(v-z,u-x)),()=>{
      m.box(0,-.619,0,largo+.035,1.323,.254,piedra,M.marble)
      m.box(0,.086,0,largo+.038,.104,.321,claro,M.marble)
    })
  }
}

function barrera({m,h},v,ancho){
  for(let i=0;i<=12;i++){
    const x=ancho*(i/6-1),z=typeof v==='number'?v:v(x),y=h(x,z)
    m.post(x,y-.054,z,1.062,.047,acero,M.metal,6)
    if(!i)continue
    const u=x-ancho/6,t=typeof v==='number'?v:v(u)
    for(const dy of [.319,.676,.957])
      m.tube([u,h(u,t)+dy,t],[x,y+dy,z],.024,.024,acero,M.metal,5,false)
  }
}

function frente({m,h,rect},v,ancho,y){
  const base=h(0,v)-.948
  m.box(0,(y+base)/2,v,ancho*2,y-base,.242,piedra,M.marble)
  m.box(0,y+.064,v,ancho*2+.166,.128,.321,claro,M.marble)
  rect(0,v,ancho*2,.294,1.241)
}

function laterales({m,h},ancho,v,a,y){
  for(const s of [-1,1]){
    const x=s*ancho,z=(a+v)/2,base=Math.min(h(x,a),h(x,v))-.86
    m.box(x,(y+base)/2,z,.253,y-base,a-v,piedra,M.marble)
    m.box(x,y+.065,z,.337,.13,a-v+.093,claro,M.marble)
  }
}

export function cascadasVelas(site){
  const {m,p,city,y,h}=site
  const v=46.926,r=6.401,nivel=h(0,42)+.103
  const semicirculo=miradorVelas(site,v,r,nivel)
  const w=11.789,arco=x=>Math.sqrt(1-(x/13.27)**2)
  const entrada=x=>v+Math.sqrt(Math.max(0,(r-.226)**2-x*x)),uno=x=>49.823+8.075*arco(x)
  const dos=x=>54.582+9.638*arco(x),fin=()=>66.173
  const cabecera=nivel-.086,medio=h(0,56)+.198,bajo=h(0,64)+.226
  m.box(0,bajo-.749,56.491,w*2,1.024,19.474,piedra,M.marble)
  for(const s of [-1,1]){
    const u=s*(w+r)*.5
    m.box(u,cabecera-.509,v,w-r,1.478,.302,piedra,M.marble)
    m.box(u,cabecera+.26,v,w-r,.126,.343,claro,M.marble)
  }
  cascada(site,w,cabecera,medio,entrada,uno,.442)
  cascada(site,w,medio,bajo,uno,dos,.841)
  for(const s of [-1,1]){
    const x=s*w
    m.box(x,(cabecera+medio)/2,uno(x),.341,cabecera-medio+.23,.321,claro,M.marble)
    m.box(x,(medio+bajo)/2,dos(x),.341,medio-bajo+.23,.321,claro,M.marble)
  }
  const llenado=(a,b,cota)=>{
    for(let i=0;i<48;i++){
      const l=w*(i/24-1),r=l+w/24
      m.quad([l,cota,b(l)],[r,cota,b(r)],[r,cota,a(r)],[l,cota,a(l)],agua,M.lake,[l/3,0,r/3,1],UP)
    }
  }
  llenado(dos,fin,bajo)
  laterales(site,w,v,uno(w),cabecera)
  laterales(site,w,uno(w),dos(w),medio)
  laterales(site,w,dos(w),fin(),bajo)
  frente(site,fin(),w,bajo)
  city.solidShape([p(-w,v),...semicirculo,p(w,v),p(w,fin()),p(-w,fin())],1.467)
  barrera(site,66.426,w)
  // La acera entre ambos vasos vuelve a conectar los dos lados de la plaza.
  const final=x=>74.188+1.336*arco(x),curva=x=>69.103+1.613*arco(x)
  const cota=h(0,70)+.308
  llenado(curva,final,cota)
  borde(site,w,cota,curva)
  borde(site,w,cota,final)
  laterales(site,w,curva(w),final(w),cota)
  for(let i=-15;i<=15;i++){
    const u=i*.688,t=(curva(u)+final(u))*.5
    nozzle(m,u,cota+.028,t,2.184+.247*Math.cos(i*.227),139+i,y)
    if(i%5===0)city.fixture(p(u,t),y+cota+.126,.231)
  }
  barrera(site,x=>curva(x)-.042,w)
  const poligono=[]
  for(let i=0;i<=16;i++){
    const x=w*(i/8-1)
    poligono.push(p(x,curva(x)))
    poligono.unshift(p(x,final(x)))
  }
  city.solidShape(poligono,1.129)
  const [x,z]=p(0,73.121)
  ;(city.fuentesBarrio??=[]).push({x,z,index:139})
}

// Al otro lado de la avenida hay un estanque poco profundo que termina
// en la pasarela transversal. La acera norte y los laterales siguen libres.
function pasarela(site){
  const {m,h,rect,patch}=site
  const w=13.262,a=-19.755,b=-15.723,cota=h(0,-19.721)+.164
  frente(site,a,w,cota)
  laterales(site,w,a,b,cota)
  m.floor(0,cota,(a+b)*.5,2*w,b-a,agua,M.lake)
  frente(site,b,w,cota)
  rect(0,(a+b)*.5,w*2,b-a,.933)
  barrera(site,b+.269,w)
  patch(0,-12.864,w*2+.17,4.901,0xcfb198,M.iroko,.056,3.966)
  for(let i=-16;i<=16;i++){
    const u=i*.783
    ribbon(site,[[u,-15.273],[u,-10.447]],.026,acero,M.metal,.067)
  }
}

export function pueblos(site){
  const {m,h,rect,city,x,z,tree}=site
  const zona=[[-17.13,-22.738],[14.12,-22.738],[18.136,-17.692],[18.743,18.271],
    [14.228,28.27],[-19.972,28.27],[-20.467,-17.813]]
  const huecos=bajadas(site)
  paving(site,zona,0xe6c6ad,M.paving,.032,5.621,huecos,1.32)
  surface(site,zona,.032,huecos)
  pasarela(site)
  ribbon(site,[[-14,-10.342],[13.446,-10.342]],.212,claro,M.marble,.059)
  const alto=h(0,-9.736)+.334
  const w=8.371,a=-9.62,b=6.136
  frente(site,a,w,alto)
  laterales(site,w,a,b,alto)
  rect(0,(a+b)/2,w*2,b-a,1.877)
  m.floor(0,alto,(a+b)/2,w*2,b-a,agua,M.lake,[0,0,5,5])
  surtidoresPueblos(site,-1.263,alto)
  // La lámina se vierte desde el vaso de los surtidores al patio inferior
  // por un labio curvo. El tablero del paseo sigue a la cota superior.
  const bajo=desembocadura(site)
  const centro=-1.041,r=6.522,boca=x=>7.776+1.493*(1-(x/r)**2)
  m.at(pose(centro,0,0),()=>{
    cascada(site,r,alto,bajo,()=>b-.119,boca,.553)
    for(const s of [-1,1]){
      const ancho=w-r-s*centro,u=(r+ancho/2)*s
      m.box(u,alto-1.837,b+.836,ancho,3.639,1.891,piedra,M.ashlar)
      m.box(u,alto-.045,b+.842,ancho+.063,.173,1.937,claro,M.marble)
    }
  })
  rect(0,b+1.216,w*2,2.482,2.117)
  for(const s of [-1,1]){
    ribbon(site,[[s*9.243,5.472],[s*13.2,12.291],[s*13.2,25.681]],.278,claro,M.marble,.067)
  }
  for(const v of [-18.16,-8.359,-1.233,6.918,16.961,24.575]){
    const t=tree(15.731,v,'palm',8.944)
    if(t)t.alcorque=true
  }
  ;(city.fuentesBarrio??=[]).push({x,z,index:242})
}

// El trazado esquemático termina antes del cruce con el Parque. La pasarela
// separa aquí el salto de agua del propio vaso de los 103 pueblos.
export function cascadasLocales(site){
  const {p,city,h,m}=site,r=4.971,w=6.56
  const borde=miradorVelas(site,0,r,.049)
  const inicio=x=>Math.sqrt(Math.max(0,(r-.219)**2-x*x))
  const uno=x=>7.145+1.488*(1-(x/w)**2)
  const dos=x=>11.137+1.915*(1-(x/w)**2)
  const medio=h(0,11)+.429,bajo=h(0,14.391)+.199
  cascada(site,w,.021,medio,inicio,uno,.45)
  cascada(site,w,medio,bajo,uno,dos,.571)
  m.floor(0,bajo,12.681,w*2,3.686,agua,M.lake)
  for(const s of [-1,1])m.box(s*(w+r)/2,-.236,0,w-r,.928,.28,claro,M.marble)
  laterales(site,w,0,uno(w),.021)
  laterales(site,w,uno(w),dos(w),medio)
  laterales(site,w,dos(w),14.524,bajo)
  frente(site,14.524,w,bajo)
  city.solidShape([p(-w,0),...borde,p(w,0),p(w,14.524),p(-w,14.524)],1.26)
  barrera(site,14.643,w)
  const [x,z]=p(0,12.527)
  ;(city.fuentesBarrio??=[]).push({x,z,index:139})
}
