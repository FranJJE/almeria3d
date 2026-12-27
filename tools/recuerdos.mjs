// Lámina del álbum «Hoy en Almería». Se carga al abrirlo, fuera de las
// texturas 3D. Regenerar solo si cambian las capturas o el orden de las fichas.
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { columnas,misiones } from '../src/misiones.js'

const root=fileURLToPath(new URL('../',import.meta.url))
const w=480,h=270,capas=[]
for(const [i,{imagen}] of misiones.entries()){
  const input=await sharp(root+'docs/capturas/gal'+imagen+'.jpg').resize(w,h).png().toBuffer()
  capas.push({input,left:i%columnas*w,top:Math.floor(i/columnas)*h})
}
const info=await sharp({create:{width:w*columnas,height:h*Math.ceil(misiones.length/columnas),
  channels:3,background:'#142833'}}).composite(capas)
  .webp({quality:82,effort:5,smartSubsample:true}).toFile(root+'assets/recuerdos.webp')
console.log(misiones.length+' postales · '+Math.round(info.size/1024)+' KiB')
