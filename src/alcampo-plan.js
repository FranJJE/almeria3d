// La tienda 109 ocupa cinco vanos contiguos de la planta baja. En la
// tienda se mira hacia -Z, perpendicular al paseo de la galería.
export const vano=9.874,extremo=79.042,frente=-11.286
export const primero=4,vanos=5,semiancho=vanos*vano/2,fondo=39.68
export const centro=extremo-(primero+vanos/2)*vano,entrada=-vano
export const tienda=(x,z)=>[frente+z,centro-x]
const vista=(x,z,a,pitch)=>[...tienda(x,z),a-Math.PI/2,pitch]
export const vistasAlcampo={
  Hipermercado:vista(entrada-.21,2.116,0,-.133),
  Frescos:vista(entrada,-12.56,-.633,.062),
  Cajas:vista(-4.258,-5.601,2.259,.059)
}

// Las coordenadas, la anchura y el fondo de cada mueble sirven también
// para calcular el alcance de la mano y situar los puntos del minimapa.
export const productos=[
  {nombre:'tomates',centimos:150,x:entrada-2.73,z:-14.17,w:3.26,d:3.64},
  {nombre:'aceite',centimos:390,x:entrada+2.72,z:-22.11,w:3.06,d:3.02},
  {nombre:'pan',centimos:90,x:entrada,z:-34.75,w:8.42,d:1.65}
]
export const cajas=Array.from({length:9},(_,i)=>({numero:i+1,x:-3.12+i*3.073,z:-3.48,w:1.16,d:4.59}))
export const euros=n=>(n/100).toFixed(2).replace('.',',')
export const total=euros(productos.reduce((sum,p)=>sum+p.centimos,0))
export const duracionCobro=2.4
const cerca=(x,z,p)=>Math.hypot(Math.max(0,Math.abs(x-p.x)-p.w/2),Math.max(0,Math.abs(z-p.z)-p.d/2))

function puesto(u,v,altura){
  if(altura>.5 || u>frente+5.25 || Math.abs(v-centro)>semiancho)return
  const x=centro-v,z=u-frente
  if(z> -3 && Math.abs(x-entrada)<4.59)return 'entrada'
  if(z> -8){
    // En un pasillo estrecho se puede alcanzar la caja de cada lado.
    // Elegir siempre la más próxima al jugador.
    const caja=cajas.reduce((a,b)=>Math.abs(x-a.x)<Math.abs(x-b.x)?a:b)
    if(cerca(x,z,caja)<1.49)return caja
  }
  // Entre dos muebles se consulta la lista. Así, al fallar por poco
  // un artículo, el botón de interacción no saca al jugador de la sala.
  return productos.find(p=>cerca(x,z,p)<1.72) || (z<0?'entrada':undefined)
}
function lista(s){
  if(s.caja)return 'Tique en caja '+s.caja.numero+' · Total '+total+' €'
  const faltan=productos.filter(p=>!s.cesta.includes(p)).map(p=>p.nombre)
  if(!faltan.length)return 'Cesta completa · Pasa por caja'
  const ultimo=faltan.pop()
  return 'Busca '+(faltan.length?faltan.join(', ')+' y ':'')+ultimo
}

// Una cesta por visita. El cobro avanza con el tiempo de la simulación.
// Las cámaras solo consultan la posición de los artículos y del tique.
export const compra={
  actionIcon:'basket',
  start(){return {cesta:[],caja:null,tiempo:0}},
  advanceMotion(s,dt){
    if(s.caja){
      s.tiempo+=dt
      if(s.tiempo>=duracionCobro-1e-8)s.tiempo=duracionCobro
    }
  },
  action(s,u,v,h){
    const p=puesto(u,v,h)
    if(!p)return
    if(s.caja)return s.tiempo>=duracionCobro && p===s.caja?'Recoger tique':'Ver total · Caja '+s.caja.numero
    if(p.nombre)return (s.cesta.includes(p)?'Devolver ':'Coger ')+p.nombre+' · '+euros(p.centimos)+' €'
    if(p.numero && s.cesta.length===productos.length)return 'Pagar '+total+' € · Caja '+p.numero
    return 'Ver lista de la compra'
  },
  operate(s,{walker}){
    const p=puesto(...this.local(walker.x,walker.z),this.deck)
    if(!p)return
    if(s.caja===p && s.tiempo>=duracionCobro){
      s.cesta=[]
      s.caja=null
      s.tiempo=0
      return 'Tique de Alcampo · '+productos.length+' artículos · '+total+' €'
    }
    if(s.caja || p==='entrada')return lista(s)
    if(p.numero){
      if(s.cesta.length<productos.length)return lista(s)
      s.caja=p
      s.tiempo=0
      return 'Compra pagada · Recoge tu tique'
    }
    // Las cámaras y las partidas reanudadas mantienen su propia lista.
    s.cesta=s.cesta.includes(p)?s.cesta.filter(t=>t!==p):[...s.cesta,p]
    return s.cesta.length+'/'+productos.length+' · '+lista(s)
  }
}

export function planoAlcampo(g,h,s){
  if(h>.5 || !s)return
  const punto=({x,z},color)=>{
    g.beginPath()
    g.arc(...tienda(x,z),1.04,0,Math.PI*2)
    g.fillStyle=color
    g.fill()
    g.lineWidth=.27
    g.strokeStyle='#13222f'
    g.stroke()
  }
  if(s.caja)punto(s.caja,'#62f9bd')
  else if(s.cesta.length===productos.length)for(const p of cajas)punto(p,'#62f9bd')
  else for(const p of productos)if(!s.cesta.includes(p))punto(p,'#ffca4b')
}
