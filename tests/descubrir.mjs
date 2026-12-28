import assert from 'node:assert/strict'
import { cajas,entrada,productos,tienda } from '../src/alcampo-plan.js'
import { conduct } from '../src/batuta.js'
import { phrase,playBars } from '../src/eco.js'
import { pulso } from '../src/entrenamiento.js'
import { siguiente } from '../src/escalada.js'
import { skateCue } from '../src/marcador-ocho.js'
import { feetFor,hop,nextRow } from '../src/rayuela.js'
import { playPiano } from '../src/teclado.js'
import { advance,follow } from './a-pie.mjs'

// Las pruebas de juegos usan sus controles y sus marcadores, también
// cuando el GPS se ocupa de un servicio y no debe volver a la salida.
export function jugarActividad(s,d){
  const tick=(t,keys)=>advance(s,t,keys)
  const hasta=(t,entrada)=>{
    for(let i=0;i<30*t && d.activa;i++)s.update(1/30,entrada())
  }
  const {room:r,car:c}=s
  const p=(u,v)=>r.point(u,v)
  switch(d.mision.id){
    case 'taxi':{
      const w=c.work
      assert.equal(s.goal,w.destination)
      // Cancelar sin llegar al destino no transporta al cliente.
      s.serviceAction();tick(4)
      assert.ok(!w.customer && !w.passengers && !d.indice)
      for(let i=0;i<2;i++){
        s.serviceAction();tick(3)
        assert.ok(w.customer && w.seated && s.goal===w.destination)
        // Se simula la llegada a la acera, no el intercambio.
        w.due=true
        s.serviceAction();tick(1)
        assert.equal(d.indice,i)
        tick(3)
        assert.equal(w.passengers,i+1)
      }
      // Devolver el taxi a la parada compartida por las demás pruebas.
      assert.ok(s.visit({p:d.paso.lugar.p},false))
      break
    }
    case 'linea11':{
      const w=c.work
      assert.ok(w.assist && c.line===11 && c.articulated)
      hasta(220,()=>{
        if(w.waiting && !w.exchange && !w.opened)s.serviceAction()
        return {forward:1}
      })
      assert.ok(w.assist && w.served===3 && d.agenda.completa)
      break
    }
    case 'piano':
      playPiano(s,'lesson');tick(3)
      assert.equal(s.roomState.tocadas.size,0)
      for(const n of [2,2,5,10]){
        playPiano(s,{piano:'manual',absolute:n});tick(.16)
        playPiano(s,{piano:'manual'})
        if(n!==10)assert.ok(d.activa)
      }
      break
    case 'ocho':
      hasta(40,()=>{
        if(skateCue(s.skate).includes('¡Salta!'))s.jump()
        return {}
      })
      assert.ok(s.skate?.points>0)
      break
    case 'xilofono':
      tick(4)
      playBars(s,'echo');tick(3)
      assert.equal(s.music.tocadas.size,0)
      playBars(s,'freePlay')
      for(const n of [1,6,6,7]){
        playBars(s,'bar'+n);tick(.2)
        if(n!==7)assert.ok(d.activa)
      }
      break
    case 'compra':{
      const ir=(x,z)=>follow(s,[p(...tienda(x,z))])
      for(const art of productos){
        ir(entrada,art.nombre==='pan'?art.z+1.79:art.z)
        assert.ok(s.roomAction.startsWith('Coger '+art.nombre))
        s.interact();tick(.1)
      }
      ir(entrada,-6.78)
      ir(cajas[0].x,-6.78)
      assert.ok(s.roomAction.startsWith('Pagar'))
      s.interact();tick(3)
      break
    }
    case 'recta':case 'vuelta':
      assert.ok(!d.indice && s.training && !s.goal)
      hasta(94,()=>({forward:1,run:true}))
      assert.ok(s.training?.finish)
      break
    case 'radio':
      s.interact();tick(.2)
      follow(s,[p(-.194,2.822),p(0,-2.36),p(...r.arrivals.RadioAlmeria)])
      s.interact();tick(.25)
      break
    case 'bici':
      // En el plano aproximado hay una plaza junto al aparcabicis.
      hasta(36,()=>({forward:1,right:!s.city.survey && s.distanceCycled>10?1:0}))
      assert.ok(s.distanceCycled>=100,'Metros en bici '+s.distanceCycled)
      break
    case 'rayuela':
      s.jump();tick(1)
      for(let i=0;i<10 && d.activa;i++){
        assert.ok(hop(s,feetFor(nextRow(s.rayuela))))
        tick(.8)
      }
      break
    case 'ensayo':conduct(s,'view');tick(.1);break
    case 'lavado':hasta(18,()=>({forward:1}));break
    case 'escalada':
      if(!s.roomState.practica)s.interact()
      hasta(6,()=>{
        const right=siguiente(s.roomState.practica).direccion
        return {right,forward:+!right}
      })
      break
    case 'eco':
      tick(4)
      playBars(s,'echo');tick(3)
      assert.ok(d.activa)
      for(const key of phrase(s.music)[1])playBars(s,'bar'+(key+1))
      tick(.8)
      break
    case 'vial':
      hasta(120,()=>({forward:1,brake:s.scooter.lane.practica.aviso}))
      break
    case 'pesas':
      if(!s.roomState.practica)s.interact()
      hasta(12,()=>{
        if(pulso(s.roomState.practica).listo)s.jump()
        return {}
      })
      break
    case 'batuta':
      for(let i=0;i<3;i++){conduct(s,'beat');tick(.625)}
      break
    case 'columpio':case 'barra':tick(14);break
    case 'molino':
      for(let i=0;i<160 && !s.roomAction;i++)s.update(1/30,{forward:1})
      assert.equal(s.roomAction,'Cerrar compuerta')
      s.interact();tick(.5)
      assert.equal(s.roomAction,'Abrir compuerta')
      s.interact();tick(.3)
      break
    case 'trenecito':
      assert.ok(s.passenger?.train && s.route)
      hasta(70,()=>({brake:true}))
      assert.equal(s.passenger.stop.i,1)
      break
    case 'museo':case 'palco':case 'depositos':case 'aljibes':
      assert.ok(d.accion && d.indice===1)
      return
    default:assert.fail('Falta el recorrido de '+d.mision.id)
  }
  assert.ok(d.agenda.completa,'Pendiente '+d.paso.texto)
}
