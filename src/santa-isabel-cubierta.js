import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { panel } from './viviendas.js'
import { tramo, fila } from './aljibe-bovedas.js'

const blanco=0xfaf9ee,azul=0x1f60a4,canto=0xe0ded8

function torre(m){
  // La caseta de bajada es curva hacia la avenida. La pequeña puerta
  // azul se abre en un cuerpo recto a la derecha del óculo.
  m.post(0,0,0,3.713,2.973,blanco,M.plaster,32)
  m.post(0,3.639,0,.131,3.025,canto,M.plaster,32)
  m.post(0,3.74,0,.149,2.998,blanco,M.plaster,32)
  m.post(0,3.89,0,.041,2.841,0xbfb8a9,M.granito,32)
  m.box(0,1.861,-1.26,5.898,3.722,3.581,blanco,M.plaster)
  m.box(0,3.788,-1.237,6.014,.229,3.7,blanco,M.plaster)
  m.box(0,3.911,-1.434,5.667,.041,2.964,0xbfb8a9,M.granito)
  m.at(pose(0,0,0,.405),()=>{
    m.tube([0,1.733,2.833],[0,1.733,3.005],.439,.439,azul,M.metal,22)
    m.tube([0,1.733,3.01],[0,1.733,3.031],.286,.266,0x162538,M.metal,22)
    m.box(0,.141,3.784,1.438,.28,2.142,blanco,M.plaster)
    m.box(0,.304,3.779,1.232,.057,1.842,azul,M.metal)
    m.tube([0,3.239,2.92],[0,4.039,3.801],.033,.035,0x777e81,M.metal,6)
    m.box(0,4.065,3.958,.139,.089,.42,0x959b99,M.metal)
    m.box(0,4.016,3.958,.123,.021,.394,0xffe6c6,M.lamp)
  })
  m.box(2.83,1.368,.254,2.141,2.735,4.773,blanco,M.plaster)
  panel(m,3.056,.059,2.644,1.017,2.211,0x132d4d,M.metal)
  panel(m,3.056,.086,2.651,.948,2.11,azul,M.metal)
  m.box(3.056,.056,2.849,1.203,.107,.52,0xcac9c6,M.granito)
}

export function cubierta(site,plano){
  const {m,rng,city}=site
  const {alto,ancho,profundidad}=plano
  const real=city.survey
  const centro=real?profundidad/2+.253:profundidad/2-5.174
  if(!real){
    m.box(0,alto*.5-.972,0,ancho,alto+1.944,profundidad,blanco,M.plaster)
    city.solid(site.x,site.z,ancho,profundidad,site.a,alto)
  }
  m.at(pose(0,alto,real?-profundidad/2:0),()=>{
    const k=real?tramo:(ancho-1.397)/12,t=real?fila:(profundidad-1.319)/8
    for(const s of [-1,1]){
      m.box(0,.092,s*(profundidad/2-.224),ancho-.181,.198,.42,azul,M.metal)
      m.box(s*(ancho/2-.217),.092,0,.413,.198,profundidad-.373,azul,M.metal)
    }
    for(let i=0;i<12;i++)for(let j=0;j<8;j++){
      const u=(i-5.5)*k,v=(j-3.5)*t
      if(Math.abs(u)<3.22 && v>centro-3.59)continue
      const radio=Math.min(t*.411,1.33)
      m.tube([u,-.019,v],[u,.218,v],radio,.362,tint(blanco,.916+rng()*.084),M.plaster,10,false)
      m.post(u,.184,v,.212,.161,blanco,M.plaster,8)
      m.post(u,.39,v,.011,.115,0x6a6860,M.metal,8)
    }
    if(!real)return
    for(const x of [-21.288,-10.483,-4.238,5.227,12.148,19.519])for(const s of [-1,1]){
      const z=s*(profundidad/2+.299)
      m.box(x,.008,z,1.58,.173,1.44,blanco,M.plaster)
      m.box(x,.111,z,1.337,.057,1.255,azul,M.metal)
    }
    for(const s of [-1,1]){
      for(let i=0;i<18;i++)m.post(-24.44+2.877*i,0,s*profundidad/2,1.475,.035,0x737e85,M.metal,5)
      const z=s*profundidad/2
      m.quad([-24.48,.21,z],[24.48,.21,z],[24.48,1.442,z],[-24.48,1.442,z],
        0x879299,M.rejilla,[0,0,8.16,.205])
    }
  })
  if(real){
    const cubierta=alto+.043
    m.at(pose(-.827,cubierta,.253),()=>torre(m))
    // La franja delantera queda a la cota de la cubierta del vaso,
    // varios escalones por encima de la acera de Santa Isabel.
    m.polygon([[-29.944,-32.05],[25.061,-32.05],[26.684,17.501],[-29.944,7.854]],alto-.017,0x9a8b7b,M.dirt)
    m.polygon([[-5.673,0],[4.769,0],[17.375,15.92],[-4.992,12.232]],alto+.003,0xd4cabb,M.plaster)
    m.box(11.53,alto+1.217,12.354,3.091,2.423,2.783,blanco,M.plaster)
    m.box(11.53,alto+2.469,12.354,3.292,.136,3.009,0xc1aa91,M.granito)
  }else{
    m.at(pose(0,alto,centro),()=>torre(m))
  }
}
