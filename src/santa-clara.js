import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { sheet } from './precinct.js'

const sillar=0xe2c69e,piedra=0xc4a280,crema=0xf5dfbd,reja=0x433932,caliza=0xebdcc5

function linterna(m){
  // Tambor ochavado de la iglesia, visible por detrás de la galería baja.
  m.post(0,11.803,0,4.066,5.481,sillar,M.ashlar,8)
  for(const s of [.147,.372])m.post(0,15.479+s,0,.153,5.793,crema,M.marble,8)
  for(let i=0;i<8;i++)m.at(pose(0,0,0,(i+.5)*TAU/8),()=>{
    sheet(m,0,12.854,5.084,1.647,2.222,crema,M.marble)
    sheet(m,0,13.037,5.112,1.209,1.878,reja,M.window)
    m.box(0,15.103,5.154,1.92,.166,.329,piedra,M.marble)
    for(const s of [-1,1])m.box(s*1.865,13.832,4.999,.346,3.456,.359,crema,M.marble)
  })
  m.post(0,15.943,0,1.761,5.781,0xae6d45,M.rooftop,8,1.133)
  m.post(0,17.607,0,1.838,1.158,0x66544c,M.window,8)
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    m.post(Math.sin(a)*1.113,17.571,Math.cos(a)*1.113,1.859,.169,sillar,M.marble,5)
  }
  m.post(0,19.251,0,.219,1.36,crema,M.marble,8,1.441)
  m.ellipsoid(0,19.459,0,1.25,1.157,1.25,0xad7553,M.rooftop,8,6)
  m.post(0,20.411,0,1.495,.044,reja,M.metal,5)
  m.box(0,21.481,0,.648,.075,.093,reja,M.metal)
}

function portada(m,d,h){
  sheet(m,0,h-.3,.029,3.386,4.386,0x4c3227,M.iroko)
  for(let i=0;i<14;i++){
    const a=(r,j,v)=>[r*Math.cos(j*Math.PI/14),h+4.051+r*Math.sin(j*Math.PI/14),v]
    m.tri([0,h+4.04,.029],a(1.69,i,.029),a(1.69,i+1,.029),0x473026,M.iroko)
    m.quad(a(1.687,i,.186),a(1.687,i+1,.186),a(1.906,i+1,.186),a(1.906,i,.186),crema,M.marble)
    d.tube(a(1.99,i,.22),a(1.99,i+1,.22),.072,.072,piedra,M.marble,4,false)
  }
  for(const s of [-1,1]){
    for(const x of [2.163,2.719]){
      m.post(x*s,h+.247,.282,5.463,.207,sillar,M.marble,8,.176)
      m.box(x*s,h+.411,.319,.514,1.419,.752,piedra,M.marble)
      m.box(x*s,h+5.539,.326,.537,.387,.619,piedra,M.marble)
    }
    m.post(s*1.281,h+6.182,.156,2.735,.155,crema,M.marble,7)
    d.tube([s*2.617,h+6.135,.338],[s*1.4,h+6.913,.298],.188,.192,sillar,M.marble,7)
    d.box(s*1.277,h+9.152,.18,.688,.247,.398,piedra,M.marble)
  }
  sheet(m,0,h+6.421,.104,1.86,2.472,piedra,M.marble)
  for(const b of [5.781,6.026,9.117])m.box(0,h+b,.198,b>9?3.345:6.421,.247,.757,crema,M.marble)
  m.tri([-1.687,h+9.234,.163],[1.687,h+9.234,.163],[0,h+9.942,.163],sillar,M.marble)
}

export function santaClara({city,y},e,m,d){
  // La crujía del claustro deja el patio abierto entre Marín y la iglesia.
  const cuerpo=(u,v,w,t,h,c)=>{
    city.solid(...e.p(u,v),w,t,e.a,h+2.03)
    m.box(u,(h-4)/2,v,w,h+4,t,c,M.ashlar)
    m.box(u,h,v,w+.174,.189,t+.156,crema,M.marble)
  }
  cuerpo(19.92,-27.684,26.542,5.394,7.948,caliza)
  cuerpo(42.234,-17.968,17.992,27.255,11.439,sillar)
  cuerpo(49.952,-7.42,4.522,14.892,8.064,caliza)
  cuerpo(53.088,-15.473,3.737,9.369,8.205,caliza)
  cuerpo(55.045,-5.355,5.696,10.971,8.064,caliza)
  cuerpo(6.946,-14.618,.444,20.815,4.196,caliza)
  for(const u of [8.942,16.262,25.858]){
    m.box(6.661,1.135,-u,.273,6.237,.637,piedra,M.ashlar)
  }
  m.at(pose(42.192,0,-13.236,Math.PI/8),()=>linterna(m))
  const matriz=pose(42.286,0,-31.612,Math.PI)
  m.at(matriz,()=>d.at(matriz,()=>{
    portada(m,d,city.land.base(...e.p(42.286,-31.89))-y+.23)
    sheet(m,0,9.416,.052,1.688,1.57,reja,M.rail)
    m.tri([-8.967,11.445,.061],[8.967,11.445,.061],[0,12.363,.061],sillar,M.ashlar)
    for(const s of [-1,1])m.tube([s*8.974,11.417,.102],[0,12.426,.102],.147,.156,piedra,M.marble,4,false)
  }))
  for(let i=0;i<7;i++){
    const u=8.763+i*3.688
    for(const h of [1.32,4.678]){
      m.quad([u-.634,h,-30.419],[u+.634,h,-30.419],[u+.634,h+1.893,-30.419],
        [u-.634,h+1.893,-30.419],reja,M.rail,[0,0,1.45,1])
      m.box(u,h-.065,-30.457,1.593,.124,.198,piedra,M.marble)
    }
  }
}
