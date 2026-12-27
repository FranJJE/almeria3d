import { along, distance, nearest, TAU } from './math.js'

// La pasarela del mapa incluido acaba en la isla. En el aproximado
// cruza el lago de este a oeste. Conservar ambos tableros y sus cotas.
export const templeteLocal=[3038.47,1762.81]
export const templeteReal=[3021.63,1659.76]
export const rotonda=[3019.87,1591.78]
export const accesoNorte=[[3026.98,1369.4],[3026.18,1375.13],[3025.69,1379.51],[3022.7,1400.93],
  [3022.65,1413.35],[3023.84,1416.26],[3025.57,1417.65],[3035.48,1422.64],[3032.7,1426.69],[3028.34,1432.22]]
export const paseoEste=[accesoNorte.at(-1),[3031.85,1434.31],[3040.01,1441.05],[3050.54,1454],
  [3057.95,1471.75],[3061.88,1488.39],[3063.64,1511.54],[3061.72,1526.74],[3057.87,1540.41],
  [3053.65,1548.01],[3049.44,1553.17],[3044.07,1556.79],[3036.27,1559.17],[3027.8,1559.74],[3014.32,1559.32]]
export const paseoNorte=[accesoNorte.at(-1),[3020.17,1427.36],[3007.31,1424.06],[2996.83,1424.29],
  [2986.14,1425.89],[2977.59,1430.72],[2970.8,1443.03],[2970.07,1446.63],[2970.42,1453.97],
  [2972.68,1461],[2974.42,1463.72],[2987.04,1475.74],[2992.53,1488.82]]
export const paseoOeste=[paseoNorte.at(-1),[2994.51,1498.03],[2993.81,1504.16],[2982.12,1519.09],
  [2978.17,1531.21],[2978.86,1542.39],[2981.06,1546.39],[2985.09,1550.65],[2990.86,1554.28],
  [3000.52,1557.11],[3010,1556]]
export const islote=[[3020.36,1480.46],[3016.48,1481.67],[3006.24,1484.875],paseoNorte.at(-1)]
export const parras=[[3002.56,1725.12],[3000.77,1792.52],[3000.69,1795.43],[2999.33,1827.84],[2996.96,1855.81]]
export const parrasLocal=[[3021,1720],[2959,1757]]
export const parqueLocal=[[3014,1979],[2990,1858],[2959,1757],[3021,1720],[3052,1712],[3054.58,1693]]
export const desdeTemplete=[[3030.343,1674.853],[3028.38,1670.41],[3029.96,1663.83],[3029.76,1656.38],
  [3024.78,1650.28],[3019.64,1643.31],[3020.71,1620.09],[3020.04,1610.39],[3019.87,1607.89],
  [3026.06,1595.01],[3019.65,1577.64],paseoOeste.at(-1)]
export const accesoLocal=[[3054.58,1693],[3052,1712],[3036.85,1732.48],[3036.61,1747.12],
  [3046.92,1753.43],[3050.03,1764.04],[3052.81,1770.79],[3047.183,1777.903]]
export const merendero=[[2959.67,1495.15],[2953.15,1495.01],[2925.34,1493.2],[2920.84,1479.63],[2919.94,1452.24]]
export const cactus=[[3026.06,1595.01],[3031.55,1596.65],[3033.26,1596.46],[3076.92,1588.35],
  [3081.52,1595.17],[3086.55,1605.93]]
export const cactusLocal=[[3052,1712],[3086.55,1715.17],[3086.55,1727.93]]
export const merenderoLocal=[[3000.019,1640],[2965,1640],[2959.08,1603.2],[2970.94,1603.24]]
export const camino=(city,name)=>city.map.roads.find(r=>r.name===name)?.points
export const orillaLocal=Array.from({length:64},(_,i)=>{
  const t=TAU*i/64
  return [3058+57.981*Math.cos(t),1640+51.74*Math.sin(t)]
})
export const vanos=l=>Math.max(2,Math.round((l-8)/4.48))
// En tercera persona la cámara queda entre dos vigas, fuera del follaje.
export function sombra(a,b){
  const l=distance(a,b),n=vanos(l)
  return along(a,b,(4+(Math.round(n/2)+.5)*(l-8)/n-3.48)/l)
}

// Reservar sólo las isletas, alcorques y paseos que se plantan a mano.
// Los árboles del perímetro y los de las pistas se mantienen.
export function trazadoAndarax(local,x,z){
  if(x<2881 || x>3130 || z<1366 || z>1858)return false
  if(local){
    if(distance([x,z],templeteLocal)<23.56)return true
    if(Math.abs(Math.hypot((x-3058)/58,(z-1640)/52)-1)<.125)return true
    if(x>2944 && x<2994 && z>1566 && z<1623 || x>3073 && x<3103 && z>1711 && z<1749)return true
    return [parrasLocal,accesoLocal,cactusLocal,merenderoLocal].some(r=>r.some((b,i)=>i && nearest(x,z,r[i-1],b).d<5.7))
  }
  return x>2958 && x<3073 && z>1416 && z<1577 ||
    x>3008 && x<3039 && z>1366 && z<1426 ||
    x>2889 && x<2944 && z>1413 && z<1497 ||
    x>2994 && x<3042 && z>1571 && z<1648 ||
    x>3073 && x<3103 && z>1589 && z<1627 ||
    z>1723 && parras.some((b,i)=>i && nearest(x,z,parras[i-1],b).d<4.8)
}
