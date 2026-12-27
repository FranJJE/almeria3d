import { mix, offset, smooth } from './math.js'

// El eje U recorre el pie de la muralla hacia la calle Luna. El eje V
// baja desde los antiguos bancales hacia el paseo de las Gacelas.
export const ejeHoya=[-596.66,-220.01,.726]
const [x0,z0,a]=ejeHoya,c=Math.cos(a),s=Math.sin(a)
export const enHoya=(u,v)=>offset(ejeHoya,u,v,a)
export const enParque=([x,z])=>offset([0,0],x-x0,z-z0,-a)
export const aparcarHoya=[-441.81,-2.99]
export const altaHoya=[13.114,-104.476],partidorHoya=[59.226,-84.216]
export const bajaHoya=[140.83,-55.04]

// El paseo entre los cítricos y la lámina del partidor comparten un
// mismo rellano. Las rampas y los cortes de los muros coinciden.
export const paratas=[
  [-53.37,1.336,10.33,169.23,[17.685,91.14,155.48]],
  [-66.957,1.461,11.827,158.38,[17.685,91.14,149.827]],
  [-74.056,1.385,12.107,154.942,[17.685,91.14]],
  [partidorHoya[1],1.971,12.362,126.183,[17.685,34.61,91.14]],
  [-92.16,1.64,12.521,87.418,[13.417,34.61]],
  [-101.913,1.72,15.2,68.834,[34.61]]
]

export function huellaHoya(x,z){
  if(x< -601 || x> -370 || z< -322 || z> -72)return false
  const u=(x-x0)*c+(z-z0)*s,v=(z-z0)*c-(x-x0)*s
  return u>4.6 && u<205.44 && v>Math.max(-112,-125+.286*u) && v<6+u*.098
}

export const gradasHoya=i=>i<3?91.14:i<5?34.61:0
export const mediaEscalera=2.372

export function nivelHoya(x,z,h){
  const u=(x-x0)*c+(z-z0)*s,v=(z-z0)*c-(x-x0)*s
  const sur=.135*u+3.118
  if(u<8.692 || u>202.46 || v< -115.62 || v>sur)return h
  // En el límite con el camino se vuelve a la rasante del viario.
  // Al oeste el adarve y las torres mantienen sus cotas de apoyo.
  const margen=Math.min((u-8.692)/6.44,(202.46-u)/13.041,(sur-v)/10.83,(v+115.62)/12.171,
    (v+135.6-u*.369)/14.66)
  if(margen<=0)return h
  let y=27.27-u*.02148-.0113*(v+36.83)
  for(let i=0;i<paratas.length;i++){
    const [borde,salto,,fin,cruces]=paratas[i]
    if(v>borde+3.88 || u>fin+18.842)continue
    let d=99
    for(const centro of cruces)d=Math.min(d,Math.abs(u-centro))
    const r=mix(3.797,.81,smooth(1.62,3.813,d))
    const q=smooth(-r,r,borde-v)
    const t=Math.max(0,Math.min(1,.5+(borde-v)/(2*mediaEscalera)))
    const f=mix(t,q,smooth(1.46,2.374,Math.abs(u-gradasHoya(i))))
    y+=salto*f*(1-smooth(fin,fin+18.842,u))
  }
  // El balcón está sobre el antiguo dique. Desciende a la explanada
  // por los dos extremos y queda enrasado con el paseo de las paratas.
  const t=smooth(162.6,181.6,u)
  y=mix(y,27.383-.044*(v+10.46),t)
  return mix(h,y,smooth(0,1,margen))
}
