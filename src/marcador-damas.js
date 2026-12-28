import { come, coordenada } from './damas-reglas.js'
import { altoDamero, casillaTactil, cobertura } from './mesa-damas.js'

function mensaje(s){
  if(s.fin)return s.fin
  if(s.reiniciar>0)return 'Pulsa otra vez para empezar de cero'
  if(s.turno<0)return 'Juega el rival'
  if(s.vuelo)return 'Mueves las claras'
  if(s.avisoT>0)return s.aviso
  if(s.saltos)return 'Sigue capturando'
  const captura=come(s.lista[0]),n=s.lista[0].pasos.length
  if(s.origen>=0)return 'Desde '+coordenada(s.origen)+' · Elige destino'
  if(captura)return n>1?'Captura obligada · '+n+' saltos':'Captura obligada'
  return s.ultimo?'Tu turno':'Empiezas con las claras'
}

function pista(s,pad,touch){
  if(s.fin)return ''
  if(s.reiniciar>0)return 'La flecha de volver conserva la partida'
  if(s.turno<0 || s.vuelo)return 'Llegar al otro extremo corona la ficha'
  const c=coordenada(s.cursor).toUpperCase()
  if(pad)return c+'   ·   Cruceta para mover   ·   A para elegir'
  if(touch)return s.origen<0?'Toca una ficha con aro dorado':'Toca una casilla con aro dorado'
  return c+'   ·   Flechas para mover   ·   Espacio para elegir'
}

const texto=(el,t)=>{if(el.textContent!==t)el.textContent=t}

export class MarcadorDamas{
  constructor(root,act){
    this.root=root
    this.marcadores=root.querySelectorAll('.damasMarcador b')
    this.turno=root.querySelector('.damasTurno')
    this.tablero=root.querySelector('#casillasDamas')
    this.tablero.onclick=e=>{
      if(!e.detail)return act('damasElegir')
      const r=this.tablero.getBoundingClientRect()
      const casilla=casillaTactil((e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)
      if(casilla>=0)act({casilla})
    }
  }
  update(s,pad,touch){
    if(this.root.hidden===!!s)this.root.hidden=!s
    if(!s)return
    const lado=Math.round(innerHeight*altoDamero(innerWidth/innerHeight,innerHeight)*cobertura)+'px'
    if(this.tablero.style.width!==lado)this.tablero.style.width=lado
    const n=[0,0]
    for(const v of s.tablero)if(v)n[v>0?0:1]++
    for(let i=0;i<2;i++)texto(this.marcadores[i],String(n[i]))
    const aviso=mensaje(s),ayuda=pista(s,pad,touch)
    texto(this.turno.firstElementChild,aviso)
    texto(this.turno.children[1],ayuda)
    if(this.turno.lastElementChild.hidden===!!s.fin)this.turno.lastElementChild.hidden=!s.fin
    const descripcion='Tablero de damas · '+coordenada(s.cursor)+' · '+aviso
    if(this.tablero.getAttribute('aria-label')!==descripcion)this.tablero.setAttribute('aria-label',descripcion)
  }
}
