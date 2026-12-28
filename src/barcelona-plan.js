// Las dos cartografías conservan el chaflán orientado hacia la fuente.
// Las galerías al otro lado de la rotonda sólo figuran en la incluida.
export const estacionLangle=real=>real?[675.375,365.53,-.30199]:[682.22,345.971,-.423]
// Entre la calzada y las galerías hay un carril bici. El recorrido a pie
// comparte la acera interior con el enlace que llega desde el museo.
export const aceraGalerias=[[723.818,383.86],[712.39,385.11],[709.127,388.812],[707.144,393.84],
  [705.949,398.273],[703.489,403.193],[696.109,413.033],[694.51,424.09]]
export const aceraCano=[aceraGalerias.at(-1),[697.79,429.01],[698.61,429.83],[706.81,432.91],[713.47,432.858]]
export const vistasBarcelona={
  Langle:[27,'Antigua estación de autobuses',[660.354,380.69],[675.14,363.572],-.215],
  Mercadona:[27,'Bajo la marquesina',[681.621,364.823],[675.456,362.579],-.168],
  Galerias:[27,'Galerías de la plaza',[706.825,366.987],[687.239,406.123],-.187,true]
}

export function entradaBarcelona(real){
  const views={}
  for(const [key,[,description,p,face,pitch,survey]] of Object.entries(vistasBarcelona)){
    if(!real && survey)continue
    const [access,aim,tilt]=real?[p,face,pitch]:key==='Langle'?
      [[667.071,365.922],[681.41,344.224],-.203]:
      [[688.193,344.6],[682.047,343.09],-.168]
    views[key]={access,face:aim,pitch:tilt,description}
  }
  const punto=real?{p:[683.86,389.77],access:[711.411,373.445],face:[676,381.133],pitch:-.125,
    carAccess:[653.96,371.68],roadside:[675,364,-.107]}:
    {p:[693,373],access:[709,392],face:[682,344],pitch:-.111,carAccess:[702.078,353.93]}
  return {...punto,views}
}
