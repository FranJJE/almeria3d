import { forecourt } from './forecourt.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { plant } from './landscape.js'
import { letters } from './lettering.js'
import { nearest, offset, pose, random } from './math.js'
import { M } from './mesh.js'
import { pergola } from './plazas.js'
import { settleGarden, walkway } from './suelo.js'

// El anillo de bici pasa por el exterior. Se dibujan las hojas recogidas
// contra la valla para que la entrada siga abierta por los dos lados.
function puerta(city,m,x,z,yaw,lateralLibre=false){
  const y=city.land.base(x,z),verde=0x30604d,blanco=0xfff3d9
  m.at(pose(x,y,z,yaw),()=>{
    for(const s of [-1,1]){
      const v=3.391*s
      m.box(v,1.763,0,.225,4.264,.288,verde,M.metal)
      m.box(v,.275,0,.485,1.087,.482,0xd7d1bd,M.ashlar)
      m.box(v,3.8,0,.314,.334,.367,0xffe6bd,M.lamp)
      city.solid(...offset([x,z],v,0,yaw),.484,.491,yaw,3.913)
      // En las puertas laterales el carril toca un lado de la entrada.
      // El paño fijo de verja termina en el pilar de ese lado.
      if(lateralLibre && s>0)continue
      const u=5.543*s
      for(const h of [.153,2.025])m.box(u,h,0,4.128,.104,.128,verde,M.metal)
      for(let j=0;j<=16;j++)m.box(u+(j-8)*.254,.946,0,.047,2.278,.067,verde,M.metal)
      m.box(u+s*2.08,.896,0,.123,2.461,.099,verde,M.metal)
      city.solid(...offset([x,z],u,0,yaw),4.268,.104,yaw,2.128)
    }
    m.box(0,3.506,0,6.759,.873,.281,verde,M.metal)
    for(const s of [-1,1])letters(m,'PARQUE DE LAS FAMILIAS',[0,3.517,s*.151],[s,0],6.114,.536,blanco)
  })
}

function plaza(world,real){
  const base=real?[1695.385,995.545,-.14261]:[1717.262,972.32,.051]
  forecourt(world,base,site=>{
    const {y,city,p,h,patch,tree}=site
    const fondo=real?27.57:16.886,v=real?-4.352:-.384
    patch(0,v,32.311,fondo,0xd4cabe,M.paving,-.035)
    city.addStep(...p(0,v),32.31,fondo,site.a,y-.035,(u,w)=>h(u,v+w))
    for(const [x,z,n] of (real?[[-10.532,-3.969,2],[8.627,-14.218,3]]:[[-10.02,-4.515,2]])){
      pergola(site,x,z,0,n,3.345,2.844,0x684d3f)
      for(let i=0;i<n;i++)tree(x+(i-(n-1)/2)*3.345,z,'bench',.84,Math.PI)
    }
  },29,412)
}

function caminos(world,real){
  const base=[1700,1050,0]
  const ramales=real?[
    [5.08,[1663.27,1121.97],[1668.631,1114.51],[1677.47,1101.739],[1678.391,1079.44],[1678,1073]],
    [3.62,[1665,1064.25],[1662.614,1051.32],[1664.035,1028.15],[1674.16,1019.46],[1673.135,1013.34],[1677,1009.381],[1677.5,1004.838],[1694.66,1004.037],[1716.132,1001.28],[1736.61,1002.17]],
    [4.17,[1675.827,953.333],[1677.21,981.216],[1677,1009.381]],
    [4.24,[1736.61,1002.17],[1730.193,1007.293],[1725.465,1021.668],[1729,1031.13],[1732,1054.1],[1721.8,1060.789],[1719.3,1077.219],[1726.4,1092.692],[1745.063,1097.366],[1745.44,1115.7]],
    [8.44,[1665.423,1120.62],[1704.788,1115.2],[1745.44,1113.19],[1754.542,1110.146]],
    [3.18,[1686.272,1069.065],[1677,1065.6]],
    [3.72,[1708,1071],[1715.1,1071.9],[1721.6,1085.15],[1726.4,1092.692]],
    [4.82,[1728.6,1029.48],[1753.24,1028.33],[1762,1027.58]]
  ]:[
    [3.93,[1673,1088],[1688.889,1068.083],[1704.123,1065.225],[1708.967,1058.148],[1709.68,1050.27],[1713.992,1047.26],[1729.413,1046.369],[1742.56,1041.76],[1751,1048.867],[1775.084,1053.459],[1770.03,1090]],
    [3.25,[1688,1090],[1694,1112],[1732,1112],[1749.821,1121.14],[1764.93,1124.51],[1775.88,1112],[1770.03,1090]],
    [4.03,[1736,960],[1723,1090],[1723,1197]],
    [3.86,[1666,1114],[1672,1082]],
    [4.78,[1694,1112],[1708.25,1090],[1723,1090]],
    [3.92,[1672,1127],[1673,1124],[1675,1115],[1694,1112]]
  ]
  forecourt(world,base,site=>{
    for(const [i,[w,...via]] of ramales.entries()){
      const tramos=via.map(([x,z])=>[x-base[0],z-base[1]])
      walkway(site,tramos,w,i%3?0xe6d6ba:0xd9cfbd,M.paving,-.061+.003*i)
    }
  },166,483)
}

function arboleda(city,real,paseo,ramales){
  const r=random(4275824)
  // Los recorridos peatonales reservan suelo a ambos lados de su eje.
  // Se conservan los claros de las cuatro zonas de caucho y arena.
  const libres=real?[[1730,971,24],[1656,1007,16],[1742,1073,21],[1676,1064,12.7],[1695,995,17]]:
    [[1686,1044,21],[1691,1133,21],[1760,1029,16],[1763,1109,13],[1751,1138,14],[1717,972,17]]
  const rutas=[paseo.points,...ramales.map(t=>t.slice(1))]
  const grupos=real?[
    [1655,950,39,19,11],[1661,974,27,19,7],[1698,954,35,27,15],[1744,938,33,23,11],
    [1742,1021,27,52,16],[1716,1036,14,39,8],[1655,1046,41,23,11],[1644,1081,30,61,23],
    [1682,1092,23,31,9],[1731,1101,33,14,11],[1767,1068,14,56,11],[1756,968,11,45,9]
  ]:[
    [1667,997,32,34,11],[1699,1007,22,18,8],[1756,990,33,18,9],[1782,1061,18,45,15],
    [1740,1064,19,35,8],[1657,1061,14,41,9],[1666,1109,24,17,8],[1701,1175,41,34,12],
    [1771,1177,39,29,14],[1792,1112,18,33,12],[1739,1156,14,42,8]]
  for(const [cx,cz,w,d,n] of grupos)for(let i=0;i<n;i++){
    const x=cx+(r()-.5)*w,z=cz+(r()-.5)*d
    if(city.collision(x,z,3.61) || city.net.surface(x,z,2.21) || city.stepAt(x,z)!=null ||
      libres.some(([u,v,f])=>Math.hypot(u-x,v-z)<f) ||
      rutas.some(t=>t.some((q,i)=>i && nearest(x,z,t[i-1],q).d<3.413)))continue
    plant(city,x,z,i%5?'tree':'palm',5.965+r()*3.843)
  }
  for(const [x,z,a] of real?[[1668,1022,-.719],[1668,1051,1.49],[1685,1096,-1.481],[1739,1031,1.48],
    [1747,995,-1.82],[1720,990,-.34],[1647,990,.28],[1750,1106,.015]]:
    [[1676,1072,-.219],[1740,1052,.18],[1755,1056,-.052],[1783,1113,-1.423],
      [1726,1135,1.57],[1726,1155,1.57],[1676,1110,-.238],[1695,1006,.21]]){
    if(city.collision(x,z,1.38))continue
    plant(city,x,z,'bench',.853,a)
    plant(city,...offset([x,z],2.08,0,a),'lamp',4.541,a)
  }
}

export function* jardinesFamilias(world,real,paseo,ramales){
  const {city}=world,first=city.streetProps.length,m=new LandmarkMesh()
  const puertas=real?[
    [1655.953,1123.94,1.437],[1621.5,969,1.46,true],
    [1671.195,926.971,3.012],[1777.1,1028.62,-1.678,true]
  ]:[[1647,1090,1.571],[1802,1090,-1.571],[1735.6,963.7,3.241],[1723,1197,0]]
  for(const p of puertas)puerta(city,m,...p)
  world.attachLandmark(1702,1054,m,161,441,.19)
  yield
  caminos(world,real)
  yield
  plaza(world,real)
  arboleda(city,real,paseo,ramales)
  settleGarden(city,first)
  yield
}
