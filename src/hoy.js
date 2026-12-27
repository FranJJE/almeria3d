import { rotuloDia } from './agenda.js'
import { columnas, distintivos, misiones } from './misiones.js'
import { focusNav } from './pad-menu.js'
import { icon } from './map.js'

const el=nombre=>document.getElementById('today'+nombre)
const numero=i=>String(i+1).padStart(2,'0')
const filas=Math.ceil(misiones.length/columnas)
function foto(nodo,id){
  const i=misiones.findIndex(m=>m.id===id)
  nodo.style.backgroundSize=columnas*100+'% '+filas*100+'%'
  nodo.style.backgroundPosition=100*(i%columnas)/(columnas-1)+'% '+100*Math.floor(i/columnas)/(filas-1)+'%'
}

function pista(d){
  const {activa,paso,sim}=d
  if(!activa)return 'Empieza allí o sigue el GPS desde donde estás. Tienes hasta medianoche, hora de Almería.'
  if(d.accion)return paso.tipo==='foto'?'Encuadra la vista y guarda la foto. También puedes usar K.':paso.texto
  if(paso.tipo==='cafe')return 'Busca la silla marcada. Quédate hasta '+(paso.lugar.seat.cafe.churro?'dar el primer bocado.':'dar el primer sorbo.')
  if(paso.tipo==='aparcar')return 'Sigue el GPS y baja de tu coche a menos de 24 m del destino.'
  if(paso.tipo==='orilla')return 'Sigue recto hacia el mar desde el toldo de El Palmeral.'
  if(paso.tipo==='despensa')return 'Sigue de frente. Pasada la escalera, busca el segundo ramal, a la izquierda.'
  if(paso.tipo==='arrancar' && sim.roomState?.running)return 'Al volver a entrar, el tren está en marcha. Páralo y vuelve a arrancarlo.'
  if(paso.tipo==='noria')return 'Quédate en la cabina hasta ver el recinto desde arriba.'
  if(paso.tipo==='telon')return 'Entra y avanza unas filas por la alfombra del pasillo central.'
  if(paso.tipo==='pedido')return 'Usa la balanza del puesto. Pon una pera y una mandarina en el plato y entrega el pedido.'
  if(paso.tipo==='navegar')return 'Vuelve a embarcar si has bajado de la faluca. El piloto te puede llevar hasta el final.'
  if(paso.tipo==='meta')return 'Entra en el circuito e intenta seguir a Canela hasta la meta. Los fallos no restan.'
  if(paso.tipo==='prismaticos')return 'Sube los dos tramos de la escalera y rodea la cabina de la grúa.'
  return paso.lugar.hint
}

function premio(agenda){
  const n=agenda.dias.size
  const titulo=distintivos.find(([meta])=>n===meta)
  if(titulo)return '¡Nuevo distintivo! '+titulo[1]+' · '+n+' días completados'
  const proximo=distintivos.find(([meta])=>n<meta)
  return (n===1?'1 día completado':n+' días completados')+
    (proximo?' · A los '+proximo[0]+' días ganarás «'+proximo[1]+'».':' · ¡Todos los distintivos son tuyos!')
}

export class Hoy {
  constructor(diaria,acciones){
    this.d=diaria
    this.acciones=acciones
    el('Close').onclick=()=>this.volver()
    el('Book').onclick=()=>this.album()
    el('Later').onclick=()=>{
      diaria.aplazar()
      acciones.cerrar('')
    }
  }
  get estado(){
    const d=this.d
    return d.agenda.completa?'Completada':d.activa?'Paso '+(d.indice+1)+' de '+d.mision.pasos.length:
      d.hoy.paso || d.hoy.salida?'Pendiente':d.mision.min+' min'
  }
  enMapa(){
    const boton=document.createElement('button')
    boton.className='openToday'
    boton.dataset.padColumn='plan'
    boton.innerHTML=icon('today',21)+'<span><b>Hoy en Almería</b><small></small></span>'+icon('right',17)
    boton.querySelector('small').textContent=this.d.mision.titulo+(this.d.agenda.completa?' ✓':'')
    boton.onclick=this.acciones.abrir
    return boton
  }
  // Al entrar solo aparece una invitación breve. El objetivo se mantiene
  // a la vista únicamente cuando se ha aceptado la misión.
  aviso(motivo){
    const d=this.d,chip=el('Chip'),fin=d.agenda.completa
    el('Progress').textContent=this.estado
    this.acciones.interaccion(d.accion)
    clearTimeout(this.temporizador)
    const mostrar=d.activa || ['bienvenida','fin','dia'].includes(motivo)
    chip.hidden=!mostrar
    el('Medal').hidden=!mostrar || !fin
    if(!mostrar)return
    chip.classList.toggle('earned',fin)
    chip.querySelector('small').textContent=fin?'¡Misión cumplida!':d.activa?'Hoy · '+this.estado:'Hoy en Almería · '+this.estado
    chip.querySelector('b').textContent=fin?'Ver postal · '+d.mision.postal:
      d.activa?d.accion||d.espera||d.paso.texto:d.mision.titulo
    if(!d.activa)this.temporizador=setTimeout(()=>{chip.hidden=el('Medal').hidden=true},fin?16000:11500)
  }
  abrir(origen){
    this.origen=origen
    this.aviso()
    this.ficha()
  }
  volver(){
    if(this.postal)this.album(this.postal)
    else if(!el('Album').hidden)this.ficha()
    else this.acciones.cerrar(this.origen)
  }
  enfocar(boton,titulo=el('Name')){
    el('Pages').scrollTop=0
    if(document.body.classList.contains('padInput'))document.body.classList.add('padNav')
    const nodo=focusNav() && boton?boton:titulo
    nodo.focus({preventScroll:true})
    if(el('Grid').contains(nodo) || el('Answers').contains(nodo))nodo.scrollIntoView({block:'nearest'})
  }
  iniciar(ir){
    if(this.d.iniciar(ir))this.acciones.jugar()
    else this.avisoError('No se puede llegar ahora. Prueba a ir por tu cuenta.')
  }
  avisoError(texto){
    el('Warning').textContent=texto
    el('Warning').hidden=!texto
  }
  ficha(postal=null){
    this.postal=postal
    const d=this.d,{agenda,activa}=d,m=postal||d.mision
    const ganada=!!postal || agenda.completa
    const disponible=ganada || d.preparar()
    const responder=activa && !postal && d.accion && d.paso.tipo==='elegir'
    const pasos=el('Steps'),principal=el('Main'),aqui=el('Here')
    el('Card').hidden=el('Book').hidden=false
    el('Album').hidden=true
    el('Date').textContent=postal?'Postal '+numero(misiones.indexOf(m)):rotuloDia(d.hoy.dia)
    el('Book').lastElementChild.textContent='Postales · '+agenda.postales.size+'/'+misiones.length
    foto(el('Image'),m.id)
    el('Card').classList.toggle('earned',ganada)
    el('Caption').textContent=m.postal
    el('Meta').textContent=postal?m.barrio:ganada?'Misión cumplida · '+m.barrio:m.barrio+' · '+m.min+' min'
    const repetida=ganada && [...agenda.dias].some(([dia,id])=>id===m.id && dia<d.hoy.dia)
    el('Name').textContent=postal?m.postal:repetida?'¡Otro día completado!':ganada?'¡Postal conseguida!':m.titulo
    el('Story').textContent=ganada?m.dato:m.historia
    el('Hint').textContent=postal?'Misión · '+m.titulo:ganada?premio(agenda):disponible?pista(d):
      'Este plano no tiene todos los lugares de la misión. Puedes jugarla con el mapa incluido en Cartografía.'
    el('Later').hidden=!activa || ganada
    el('Challenge').hidden=!responder
    el('Hint').hidden=!!responder
    pasos.hidden=ganada || !!responder
    pasos.replaceChildren()
    if(!pasos.hidden)for(const [i,p] of m.pasos.entries()){
      const li=document.createElement('li'),marca=document.createElement('span')
      const hecho=i<d.indice
      if(hecho){
        marca.innerHTML=icon('check',16)
        marca.setAttribute('aria-label','Completado')
        li.className='done'
      }else marca.textContent=i+1
      if(activa && i===d.indice)li.setAttribute('aria-current','step')
      li.append(marca,p.texto)
      pasos.append(li)
    }
    this.avisoError(agenda.sinGuardar?'El navegador no permite guardar las misiones. El progreso durará solo esta sesión.':'')
    aqui.hidden=ganada || !disponible || !!responder
    principal.textContent=postal?'Volver a hoy':ganada?'Seguir jugando':!disponible?'Volver':responder?'Volver al juego':
      activa?d.accion||'Continuar misión':d.hoy.paso || d.hoy.salida?'Retomar misión':'Empezar misión'
    aqui.textContent=activa?'Ir al paso':'Ir por mi cuenta'
    aqui.onclick=()=>this.iniciar(activa)
    principal.onclick=()=>{
      if(postal)this.ficha()
      else if(ganada || responder)this.acciones.cerrar('')
      else if(!disponible)this.volver()
      else if(d.accion)this.acciones.actuar()
      else this.iniciar(!activa)
    }
    if(responder)this.pregunta(d.paso)
    this.enfocar(responder?el('Answers').firstElementChild:principal)
  }
  pregunta(paso){
    el('Question').textContent=paso.pregunta
    el('Clue').textContent=''
    el('Answers').replaceChildren(...paso.opciones.map((texto,i)=>{
      const boton=document.createElement('button')
      boton.textContent=texto
      boton.onclick=()=>{
        if(!this.d.resolver(i)){
          el('Clue').textContent=paso.pista+' Prueba otra vez.'
          return
        }
        if(this.d.agenda.completa)this.ficha()
        else this.acciones.jugar()
      }
      return boton
    }))
  }
  album(ultima=null){
    const {postales,dias}=this.d.agenda
    this.postal=null
    el('Album').hidden=false
    el('Card').hidden=el('Book').hidden=el('Here').hidden=true
    el('Date').textContent='Mi álbum'
    el('Count').textContent=postales.size+' de '+misiones.length+' postales'
    el('Days').textContent=dias.size===1?'1 día completado':dias.size+' días completados'
    el('Intro').textContent=(postales.size?'Toca una postal para volver a leerla. ':'Cada misión te regala una postal. ')+
      'Los días se suman aunque no sean seguidos.'
    el('Main').textContent='Volver a hoy'
    el('Main').onclick=()=>this.ficha()
    el('Badges').replaceChildren(...distintivos.map(([meta,nombre])=>{
      const li=document.createElement('li')
      li.classList.toggle('earned',dias.size>=meta)
      li.innerHTML='<strong>'+(dias.size>=meta?icon('check',14):'')+meta+' días</strong>'
      li.append(nombre)
      return li
    }))
    let foco
    const ultimaFecha=new Map()
    for(const [dia,id] of dias)ultimaFecha.set(id,Math.max(dia,ultimaFecha.get(id)??-Infinity))
    const fecha=m=>ultimaFecha.get(m.id)??-Infinity
    const orden=misiones.slice().sort((a,b)=>fecha(b)-fecha(a))
    el('Grid').replaceChildren(...orden.map(m=>{
      const obtenida=postales.has(m.id)
      const tarjeta=document.createElement(obtenida?'button':'div')
      if(obtenida){
        tarjeta.innerHTML='<span class="postcardArt"></span>'
        foto(tarjeta.firstElementChild,m.id)
        tarjeta.append(m.postal)
        tarjeta.onclick=()=>this.ficha(m)
        if(!foco || m===ultima)foco=tarjeta
      }else{
        tarjeta.innerHTML=icon('postcard',25)+numero(misiones.indexOf(m))
        tarjeta.setAttribute('aria-hidden','true')
      }
      return tarjeta
    }))
    this.enfocar(foco||el('Main'),el('Count'))
  }
}
