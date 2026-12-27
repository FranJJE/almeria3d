import { misiones } from './misiones.js'

export const claveAgenda='almeria.hoy.v1'
const jornada=86400000
const estreno=Date.UTC(2026,11,28)/jornada
const calendario=new Intl.DateTimeFormat('es-ES',{
  timeZone:'Europe/Madrid',year:'numeric',month:'numeric',day:'numeric'
})

// Se cuentan fechas de calendario, no intervalos desde que se abrió el
// juego. También hay una sola misión en los días de 23 o 25 horas.
export function diaAlmeria(ahora=Date.now()){
  const fecha={}
  for(const {type,value} of calendario.formatToParts(ahora))fecha[type]=value
  return Date.UTC(+fecha.year,fecha.month-1,+fecha.day)/jornada
}

export function misionDelDia(dia){
  const n=misiones.length
  return misiones[((dia-estreno)%n+n)%n]
}

export function rotuloDia(dia){
  return new Date(dia*jornada).toLocaleDateString('es-ES',{timeZone:'UTC',day:'numeric',month:'long'})
}

const catalogo=new Map(misiones.map(m=>[m.id,m]))
const valida=({dia,id,paso,color}={},hoy)=>dia===hoy && id===misionDelDia(dia).id &&
  Number.isInteger(paso) && paso>=0 && paso<catalogo.get(id).pasos.length &&
  (color==null || Number.isInteger(color) && color>=0 && color<=2)

// El álbum de postales y el paso de hoy son comunes a las dos cartografías.
// No se toca la posición de la partida ni el álbum de retratos.
export class Agenda {
  constructor(dia=diaAlmeria(),store){
    this.store=store
    this.dias=new Map()
    this.postales=new Set()
    this.cambiar(dia)
  }
  cambiar(dia){
    this.hoy={dia,id:misionDelDia(dia).id,paso:0,activa:false,salida:false}
    this.leer()
  }
  get completa(){return this.dias.has(this.hoy.dia)}
  leer(){
    let datos
    try{datos=JSON.parse((this.store||globalThis.localStorage).getItem(claveAgenda))}catch{return}
    if(Array.isArray(datos?.dias))for(const par of datos.dias){
      if(!Array.isArray(par))continue
      const [dia,id]=par
      if(!Number.isInteger(dia) || Math.abs(dia)>1e8 || !catalogo.has(id) || this.dias.has(dia))continue
      this.dias.set(dia,id)
      this.postales.add(id)
    }
    const p=datos?.hoy
    if(p && valida(p,this.hoy.dia) && (p.paso>this.hoy.paso || p.paso===this.hoy.paso && !this.sinGuardar)){
      this.hoy={dia:p.dia,id:p.id,paso:p.paso,activa:p.activa===true,salida:p.salida===true,color:p.color}
    }
    if(this.completa)this.hoy.activa=false
  }
  guardar(cambios,fin=false){
    // Otra pestaña puede haber ganado la postal o avanzado entretanto.
    const antes=this.hoy
    this.leer()
    const {dia,id}=this.hoy
    if(this.completa)return
    if(fin){
      this.dias.set(dia,id)
      this.postales.add(id)
      this.hoy.activa=false
    }else if(this.hoy.paso===antes.paso)this.hoy={...this.hoy,...cambios}
    try{
      const data={dias:[...this.dias],hoy:this.hoy}
      ;(this.store||globalThis.localStorage).setItem(claveAgenda,JSON.stringify(data))
      this.sinGuardar=false
    }catch{this.sinGuardar=true}
  }
}
