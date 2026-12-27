// La Almedina del plano local sube hacia Almanzor por el lado este
// de la plaza. Desplazamos el conjunto lo justo para dejar la acera.
export const desfaseGaleno=3.2

// Los seis frentes recortan el adarve en el mismo orden en ambos planos.
// En el aproximado se acortan los fondos para encajar en la manzana.
export const frentesGaleno=[
  [-590.73,121.06],[-600.94,124.39],[-601.9,119.82],[-602.62,116.45],
  [-598.21,115.5],[-594.77,114.75],[-587.14,113.11]
]
const fondos=[
  [-589.43,129.58],[-599.12,132.19],[-608.94,134.84],[-611.32,121.97],
  [-612.06,118.49],[-613.61,110.11],[-603.77,108.13],[-599.4,107.02],
  [-596,106.34],[-588.46,104.64]
]

export function galenoLocal(data){
  const p=([x,z])=>[x-desfaseGaleno,z]
  const [a,b,c,d,e,f,g]=frentesGaleno
  const [h,i,j,k,l,m,n,o,q,r]=fondos
  for(const [index,parcela] of [
    [a,b,i,h],[b,c,k,j,i],[c,d,l,k],[l,d,e,o,n,m],[e,f,q,o],[f,g,r,q]
  ].entries()){
    const levels=index<3?1:2
    data.buildings.push({points:parcela.map(p),levels,height:levels*3.4+.41,type:'house'})
  }
  data.areas.push({kind:'plaza',points:frentesGaleno.map(p)})
}
