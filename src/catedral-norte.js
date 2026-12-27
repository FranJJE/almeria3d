import { masonry } from './architecture.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { arcoPiedra, arena, bronce, caliza, clara, medioPunto } from './catedral-piedra.js'
import { portadaMayor } from './catedral-portada.js'

const sillar=0xfff9f1

function ventana(m,x){
  medioPunto(m,x,12.482,.059,1.023,1.976,bronce,M.window)
  for(const s of [-1,1]){
    medioPunto(m,x+s*.458,12.583,.082,.418,1.864,0x405562,M.glass)
    m.box(x+s*1.123,13.43,.148,.182,2.027,.294,arena,M.marble)
    arcoPiedra(m,x+s*.458,14.451,.071,.419,.065,.038,caliza)
  }
  m.box(x,13.481,.101,.092,2.05,.133,arena,M.marble)
  m.box(x,12.4,.109,2.651,.132,.426,caliza,M.marble)
  for(const [r,d] of [[1.018,.233],[1.191,.175],[1.339,.266]])arcoPiedra(m,x,14.43,.031,r,.149,d,caliza)
}

function contrafuerte(m,x,ang){
  m.at(pose(x,0,-14.92,Math.PI+ang),()=>{
    for(const [y,h,w,d] of [[-1.11,4.598,2.463,2.711],[3.484,9.103,2.33,2.231],[12.528,3.28,1.811,1.769]]){
      masonry(m,0,y,d/2-.391,w,h,d,y<0?0xc7b99f:sillar,M.ashlar,4.62)
    }
    for(const [y,w,d] of [[3.478,2.527,2.735],[12.622,2.388,2.389],[15.771,1.986,1.836]])
      m.box(0,y,d/2-.353,w,.183,d,arena,M.marble)
    for(let i=0;i<2;i++){
      const y=12.716+i*3.153,x=1.179-.184*i,z=1.949-.417*i
      for(const s of [-1,1])m.quad([s*x,y,z],[s*x,y,-.211],[s*(x-.315),y+1.031,-.211],
        [s*(x-.315),y+1.031,z-.698],arena,M.ashlar,undefined,[s,0,0])
      m.quad([-x,y,z],[x,y,z],[x-.315,y+1.031,z-.698],[-x+.315,y+1.031,z-.698],caliza,M.ashlar)
      m.box(0,y+1.029,(z-.943)/2,2*x-.628,.085,z-.433,arena,M.marble)
    }
  })
}

// Perfil continuo de la muralla. Las dos pilastras que flanquean el
// retablo forman parte de la portada y tienen su propia coronación.
export function lienzoNorte(m,bloque,eje,real){
  const altura=19.071
  const alas=real?[-18.433,-10.984,-3.715,26.321]:[-20.17,-12.9,12.9,20.17]
  for(const u of alas){
    const ang=real && u>0?.301:0
    contrafuerte(m,u,ang)
    bloque(u,-15.88,2.44,2.711,16.94,ang)
  }
  const izq=real?-25.227:-23.715,der=real?28.641:26.31
  m.at(pose(0,0,-14.92,Math.PI),()=>{
    const x=-(izq+der)/2,w=der-izq
    paño(m,x,1.06,.029,w,4.692,0xccc1a9,M.ashlar,[0,0,w/4.49,1.067])
    m.box(x,3.462,.061,w,.188,.25,arena,M.marble)
    for(const u of real?[-14.72,0,20.435]:[-16.51,-9.312,9.312,16.51])ventana(m,-u)
    for(const [a,d] of [[-.433,.196],[-.206,.318],[-.013,.418]])m.box(x,altura+a,.054,w,.186,d,caliza,M.marble)
    for(let i=0;i<92;i++){
      const u=x+w*((i+.5)/92-.5)
      if(Math.abs(u+eje)>6.77)m.box(u,altura-.614,.099,.272,.314,.286,arena,M.marble)
    }
    m.at(pose(-eje,0,0),()=>portadaMayor(m))
  })
  bloque(eje,-15.404,9.109,1.011,20.041)
  for(const s of [-1,1]){
    bloque(eje+s*5.59,-15.965,2.071,2.527,20.521)
    bloque(eje+s*3.397,-15.75,2.198,1.778,10.692)
  }
}
