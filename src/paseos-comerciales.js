import { offset } from './math.js'
import { connectStreet, walkingPath } from './paseos.js'
import { puertaSur, puertaPlaza } from './torre-marquesinas.js'

// El mismo extremo sirve para llegar desde Lugares, iniciar un paseo y
// reanudarlo al recuperar la partida. El coche se queda en el vial del centro.
function extremos(city,inicio,fin,paseo,datos){
  const {points,edges}=paseo
  inicio.parkWalk=fin.parkWalk={points,edges,...datos,from:inicio.description,to:fin.description}
  inicio.access=points[0]
  fin.access=points.at(-1)
  connectStreet(city,inicio)
  connectStreet(city,fin,...points.slice(0,-1))
}

export function paseoMediterraneo(city,p){
  const camino=walkingPath(p?p(86,116):[1561.16,-1432])
  const PalmerasSur={description:'Paseo de palmeras',pitch:-.142}
  const Cristaleras={description:'Entrada norte de Mediterráneo',pitch:-.173}
  if(p){
    camino.leg('Porche sur',p(86.14,108.79),p(82.896,104.662),p(81.782,98.61),p(78.8,81))
    camino.leg('Paseo de palmeras',p(78.8,27),p(78.8,-30))
    camino.leg('Puerta norte',p(80.37,-44.67))
    PalmerasSur.face=p(70.01,105)
    Cristaleras.face=p(80.37,-49.02)
  }else{
    camino.leg('Avenida del Mediterráneo',[1561.16,-1460],[1561.16,-1502],[1563.28,-1518.4])
    camino.leg('Puerta norte',[1561,-1523.32])
    PalmerasSur.face=[1557,-1504]
    Cristaleras.face=[1557.54,-1523.32]
  }
  extremos(city,PalmerasSur,Cristaleras,camino,{
    activity:'PaseoMediterraneo',hour:12.81,aliases:'Alcampo hipermercado paseo de palmeras',
    hint:'Sigue la fachada hasta las correderas de la puerta norte y entra en la galería'
  })
  return {PalmerasSur,Cristaleras}
}

export function paseoTorrecardenas(city,p){
  const camino=walkingPath(p?p(-37,46.6):[2644.7,-2447])
  const MarquesinaSur={description:p?'Puerta sur de Torrecárdenas':'Restaurantes de Torrecárdenas',pitch:-.221}
  const MarquesinaPlaza={description:p?'Plaza de las fuentes':'Cines de Torrecárdenas',pitch:-.183}
  if(p){
    const salida=(puerta,u,v)=>p(...offset(puerta,u,v,puerta[2]))
    const sur=(u,v)=>salida(puertaSur,u,v)
    const plaza=(u,v)=>salida(puertaPlaza,u,v)
    camino.leg('Puerta sur',sur(-2.61,39.65),sur(-1.85,27.23),sur(0,0))
    camino.leg('Primark',sur(0,-11),p(29.55,27.2),p(30.3,20.1))
    camino.leg('Galería de Torrecárdenas',p(32.65,0),p(36.8,-25),p(36.3,-42))
    // Rodear el descansillo para salir a la plaza a cota de calle.
    camino.leg('Puerta de la plaza',plaza(0,-12),plaza(0,0),plaza(4.75,16))
    camino.leg('Plaza de las fuentes',p(-1,-66.43),p(-12,-70))
    MarquesinaSur.face=p(-5,28)
    MarquesinaPlaza.face=p(-3.28,-51.82)
  }else{
    camino.leg('Explanada de Torrecárdenas',[2621,-2456],[2611.69,-2461.54])
    camino.leg('Marquesina de entrada',[2591.62,-2461.5],[2585,-2454.36])
    camino.leg('Cines',[2574,-2453.72],[2559,-2456])
    MarquesinaSur.face=[2608.47,-2475]
    MarquesinaPlaza.face=[2552,-2477]
  }
  extremos(city,MarquesinaSur,MarquesinaPlaza,camino,{
    activity:'PaseoTorrecardenas',hour:21.61,aliases:'marquesina claraboyas pantalla cine Primark tiendas',
    hint:p?'Cruza la galería y sal junto a la escalera para ver las fuentes iluminadas':
      'Pasa bajo las claraboyas y sigue la fachada hasta la pantalla de los cines'
  })
  return {MarquesinaSur,MarquesinaPlaza}
}
