import { distance } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { vistaBarrio } from './vistas-barrio.js'

const avenida='Avenida del Mediterráneo'

// Los dos planos tienen glorietas e isletas distintas. En el incluido
// se baja por el lado del ferial hasta el paso previo a la calle Jaul.
function porElFerial({leg}){
  leg('Parque de las Familias',[1637.21,1126.733],[1629.331,1125.7])
  leg(avenida,[1629.172,1135.614],[1644.71,1251.65],[1647.5,1268.77],[1650.09,1286.61],[1665.02,1400.43])
  leg('Paso de peatones',[1655.55,1401.57],[1642.79,1402.66],[1637.45,1403.75],[1633.39,1404.28])
  leg('Calle Jaul',[1627.273,1411.47],[1622,1417.56],[1618.568,1427.035],[1618.251,1434.853],[1619.463,1443.835])
  leg('Avenida Alhambra',[1623.74,1453.272],[1629.143,1459.182],[1634.667,1464.599],[1640.045,1468.265])
  leg(avenida,[1644.817,1493.323],[1644.036,1498.271],[1645.679,1509.02],[1648.82,1523.52],[1650.3,1536.84],
    [1650.67,1537.58],[1651.966,1555.773],[1652.706,1559.103],[1653.446,1568.353])
  leg('Calle de la Curva',[1656.093,1582.155],[1656.093,1583.265],[1657.122,1597.86])
  leg('Calle Hermano Rufino',[1648.98,1608.2],[1642.164,1615.57],[1624.069,1632.381],[1617.34,1641.09])
}

function porVillaricos({leg}){
  leg('Parque de las Familias',[1723,1197],[1700.02,1227.235],[1691.14,1236.115],[1656.698,1256.995],[1653.368,1260.325])
  leg(avenida,[1654.737,1264.318],[1619.08,1269.728],[1618.77,1271.527],[1622.84,1285.587],[1622.47,1298.537],[1622.84,1303.717])
  leg('Calle Bilbao',[1623.8,1305.26],[1624.91,1319.32],[1626,1323.158],[1626.37,1325.748],[1629.33,1336.478],
    [1629.33,1350.538],[1630.44,1355.718],[1631.18,1368.298])
  leg('Calle Palmera del Zapillo',[1633.44,1384.761],[1634.62,1389.523],[1637.21,1395.813],[1637.96,1402.268],
    [1637.96,1404.118],[1638.688,1406.865],[1637.578,1410.935],[1637.208,1411.305],[1628.328,1412.415])
  leg('Calle Jaul',[1622.581,1421.68],[1619.57,1430.578],[1618.55,1440.889],[1621.299,1446.913])
  leg('Avenida Alhambra',[1627.226,1456.613],[1633.923,1460.814],[1637.98,1461.48],[1638.72,1462.22],[1641.31,1466.29])
  leg(avenida,[1643.07,1480.82],[1645.551,1507.348],[1647.307,1521.715],[1651.785,1558.421],[1651.785,1562.491],[1651.031,1573.71])
  leg('Calle Villaricos',[1632.118,1573.682],[1629.113,1582.943],[1625.707,1614.61],[1624.912,1642.569],[1614.4,1662])
}

export function familiasMar(city,entrada){
  const litoral=city.litoral?.walk
  if(!litoral)return
  const access=city.survey?[1655.953,1123.94]:[1723,1185.59]
  const ruta=walkingPath(access)
  if(city.survey)porElFerial(ruta)
  else porVillaricos(ruta)
  // Reutilizar la senda hasta el paseo marítimo. Así las dos excursiones
  // comparten los pasos de Cabo de Gata y la plaza de las Madres.
  const {points,edges,leg}=ruta
  const i=litoral.points.findIndex(q=>distance(q,points.at(-1))<.1)
  const rampa=litoral.points.findIndex(q=>city.litoral.coast.points.includes(q))
  if(i<0 || rampa<=i)return
  for(let j=i;j<rampa;j++)leg(litoral.edges[j].road.name,litoral.points[j+1])
  const parkWalk={points,edges,activity:'FamiliasMar',from:'Parque de las Familias',to:'Playa de El Palmeral',hour:17.2,
    hint:'Baja por la avenida del Mediterráneo, rodea la glorieta y cruza por la plaza de las Madres hasta el mar',
    aliases:'El Zapillo paseo marítimo Cabo de Gata mar antiguo ferial'}
  const salida={key:'SalidaFamilias',description:'Parque de las Familias · Salida al mar',access,
    face:points[1],pitch:-.075,parkWalk,carAccess:entrada.carAccess,continueOnFoot:true}
  const mar={key:'PlayaFamilias',description:'El Palmeral desde el Parque de las Familias',access:points.at(-1),
    face:city.survey?[1507,1790]:[1517,1808],pitch:.023,parkWalk,continueOnFoot:true}
  connectStreet(city,salida)
  connectStreet(city,mar,...litoral.points.slice(rampa-2,rampa))
  vistaBarrio(city,'Cortijo Grande',salida)
  vistaBarrio(city,'El Zapillo',mar)
}
