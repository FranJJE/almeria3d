import { barraca, premios } from './barracas-feria.js'
import { infantil } from './infantil-feria.js'
import { offset } from './math.js'

// Calle Ciudad Jardín, junto al tiovivo existente. En el plano local
// el paso de Galán de Noche corta en diagonal al sur de estas parcelas.
const patos=0,globos=1,tombola=2,castillo=3,camas=4,coches=5
const jardin=[
  [2888,[[275,camas]]],
  [2885,[[335,coches],[349,patos],[359.72,tombola]]],
  [2911.72,[[276,patos],[287,globos],[298,tombola],[313.5,coches],[329,patos],[345,camas],[363.56,castillo]]]
]

// Entre el Paseo de Almería y Zapillo. Los huecos respetan los dos
// accesos desde Árbol del Paraíso, los transformadores y los pasos
// entre las barracas. Las filas miran hacia el interior de la manzana.
const zapillo=[
  [2885,[[375,globos],[425.5,tombola],[452,castillo],[472,camas],[493,coches],[507,globos],
    [534,patos],[551,coches],[572,castillo],[588,globos],[604,tombola]]],
  [2911.72,[[389.45,patos],[427.71,globos],[441,patos],[457,coches],[484.32,patos],
    [498,tombola],[511,globos],[535,camas],[551,patos],[564,tombola],[580,camas],
    [599,coches],[615,globos]]]
]

export function* parcelasFeria(city,add,solid){
  if(!city.survey && city.map.source!=='local')return
  const filas=city.survey?[...jardin,...zapillo]:jardin
  for(const [x,parcelas] of filas){
    const angulo=x<2898?-Math.PI/2:Math.PI/2
    for(const [z,tipo] of parcelas){
      const juego=tipo<castillo
      const w=juego?9.07:14.683,d=juego?5.191:10.725
      if(!solid(x,z,w,d,angulo,juego?5.8:tipo===coches?5.47:8.32))continue
      const y=city.land.platform(x,z,w/2+.033,d/2+.032,angulo,1.874)
      if(juego){
        add(barraca,x,z,angulo,tipo,264,0,y)
        add(premios,x,z,angulo,tipo,52,0,y)
      }else add(infantil,x,z,angulo,tipo-castillo,329,0,y)
      const frente=offset([x,z],0,d/2+.58,angulo)
      city.fixture(frente,y+(juego?3.262:4.238),juego?.579:.739)
      yield
    }
  }
}
