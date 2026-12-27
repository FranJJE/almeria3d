import { places } from './almeria.js'
import { footAccess } from './enlaces-pie.js'
import { connectStreet, walkingPath } from './paseos.js'

// La calle de llegada puede quedar enfrente de la fuente, mientras que
// al recorrer la ciudad a pie interesa entrar por un extremo del andén.
// Conservar ambas puertas. El tramo corto solo se toma si empieza al lado.
export function* accesosParque(city){
  const real=city.survey
  if(!real && city.map.source!=='local')return
  const acceso=(barrio,key,inicio,...pasos)=>{
    const vista=barrio?city.vistasBarrio.get(barrio)?.get(key):{...(city.entrances.get(key)||places[key])}
    if(!vista?.access)return
    if(!barrio)city.entrances.set(key,vista)
    if(key==='PlazaMarina')vista.carAccess=inicio
    const paso=walkingPath(inicio)
    paso.leg(vista.description||vista.name,...pasos,vista.access)
    const entrada=footAccess(city,barrio?{...vista,district:true}:vista)
    if(entrada)vista.streetWalk={...entrada,leadIn:paso}
    else {
      connectStreet(city,vista,inicio,...pasos)
      if(!vista.streetWalk)vista.streetWalk=paso
    }
    vista.continueOnFoot=true
  }
  const casco='Casco histórico',centro='Centro',plaza='Las Almadrabillas',puerto='Puerto de Almería'
  // La fuente de los Peces se mira desde fuera del anillo de circulación.
  // En el plano local el paseo de la Marina ocupa la acera de poniente.
  if(real){
    acceso(null,13,[-457.27,373.45],[-462,384.08])
    acceso(null,32,[-246.34,451.41],[-249.14,456.64])
    acceso('La Chanca','Chafarinas',[-824.76,268.7])
    acceso(casco,'Discobolo',[-523.12,348.15])
    acceso(casco,'Alameda',[-493.27,359.68],[-496.92,368.93],[-497.74,373.85])
    acceso(casco,'SanLuis',[-338.22,418.81])
    acceso(casco,'BustoNavarro',[-310.67,429.25],[-317.07,441.76])
    acceso(casco,'PlazaMarina',[-279.14,441.42],[-281.36,459.36])
    yield
    acceso(centro,'TempleteParque',[-155.09,514.32],[-173.16,537.22])
    acceso(centro,'Delfines',[-124.18,615.35],[-129.08,599.26],[-129.08,586.96],[-127.44,585.32],[-125.8,585.32],[-121.7,587.78])
    acceso(centro,'Remador',[-54.92,663.68],[-26.53,660.06],[-22.43,656.78],[-26.53,653.5],[-37.19,645.3])
    acceso(centro,'Jardinera',[13.2,679.91])
    yield
    acceso(null,16,[111.25,630.5],[108.87,631.97],[105.59,630.33])
    acceso('Oliveros','TomateVelas',[133.35,585.55])
    acceso(plaza,'MiradorVelas',[101.91,649.61],[98.13,647.93],[95.67,639.73],[89.93,636.45])
    acceso(plaza,'MonolitoPueblos',[71.46,676.95],[75.88,684.55],[73.42,688.65],[71.78,688.65])
    acceso(plaza,'CascadaVelas',[67.77,675.12],[83.08,665.71],[85.54,660.79],[82.26,659.15])
    acceso(plaza,'IndaloPueblos',[32.91,725.45],[27.03,716.26],[27.85,715.44])
    acceso(plaza,'Pueblos',[57.4,669.96],[51.47,671.22],[49.83,672.86],[48.19,676.14])
    acceso(puerto,'PuertaLevante',[-12.01,728.46])
    acceso(puerto,'AutoridadPortuaria',[-80.64,786.62])
  }else{
    acceso(null,13,[-461.43,384.8])
    acceso(null,32,[-294.76,463.47])
    acceso('La Chanca','Chafarinas',[-816.89,259.51])
    acceso(casco,'Discobolo',[-529.49,399.34])
    acceso(casco,'Alameda',[-509.01,408.36],[-501.81,394.13])
    acceso(casco,'BustoNavarro',[-312.89,454.92],[-319.38,470.6],[-319.38,471.42])
    acceso(casco,'PlazaMarina',[-294.76,463.47],[-295,476.5])
    yield
    acceso(centro,'TempleteParque',[-170.79,534.79])
    acceso(centro,'Delfines',[-130.24,624.21],[-140.15,603.04],[-138.51,601.4],[-136.87,601.4],[-132.77,603.86])
    acceso(centro,'Remador',[-61.05,672.47],[-47.43,663.83],[-47.43,662.19],[-48.25,661.37])
    acceso(centro,'Jardinera',[-17.71,702.89])
    yield
    acceso(null,16,[106.16,632.75],[102.12,632.1])
    acceso('Oliveros','TomateVelas',[124.87,580.76])
    acceso(plaza,'MiradorVelas',[64.62,635.01],[73.72,631.75],[77,633.39])
    acceso(plaza,'MonolitoPueblos',[61.02,648])
    acceso(plaza,'CascadaVelas',[61.32,646.91])
    acceso(plaza,'IndaloPueblos',[59.08,671.65])
    acceso(plaza,'Pueblos',[61.28,647.05])
    acceso(puerto,'PuertaLevante',[9.6,722.06])
    acceso(puerto,'AutoridadPortuaria',[-124.37,765.15])
  }
}
