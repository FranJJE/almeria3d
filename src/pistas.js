import { smooth } from './math.js'
import { cadence } from './marcha.js'
import { racePose } from './cronometro.js'
import { courtPoint, pickup, solo } from './baloncesto.js'
import { stepAthlete } from './paso-pista.js'

function player(style,size=1,headScale=1){
  return {style,size,headScale,sport:true,speech:0}
}

function squad(){
  return [12,10,11,13].map(style=>({...player(style),squad:true}))
}

// Una misma escena por partida. Los datos del corredor y de los balones
// se calculan a partir del reloj de simulación, nunca al mover la cámara.
export class Sports{
  constructor(sim){
    this.actors=[]
    this.balls=[]
    const {city}=sim
    if(!city.survey && city.map.source!=='local')return
    const {adela,track,pickup:court}=city
    if(adela){
      this.shooter=player(14,.777,1.192)
      this.smallBall={radius:.108}
    }
    if(track){
      const runner=this.runner=player(15,.598,1.36)
      const speed=2.65/runner.size
      runner.speed=2.65
      runner.gait=1
      runner.motion={speed,run:smooth(2.139,4.84,speed),locks:[]}
    }
    if(court){
      this.team=squad()
      this.team[0].entry={p:courtPoint(court,3.68,0),line:'¡Veo fosforito!',voice:'fosforito',duration:1.02}
      this.ball={radius:.12}
    }
    // Al viajar a mitad de un tiro, el origen del balón y los apoyos
    // de los jugadores se conservan por separado en cada cancha.
    if(city.pistaPuche)this.puche={team:squad(),ball:{radius:.12}}
  }
  match(court,{team,ball},sim){
    pickup(court,team,ball,sim.time,sim)
    this.actors.push(...team)
    this.balls.push(ball)
  }
  update(sim,p=sim.player){
    const {city,time}=sim
    const {adela,track,pickup:court}=city
    this.actors.length=this.balls.length=0
    const near=c=>(p.x-c.x)**2+(p.z-c.z)**2<170**2
    if(this.shooter && near(adela)){
      solo(adela,this.shooter,this.smallBall,time,sim)
      this.actors.push(this.shooter)
      this.balls.push(this.smallBall)
    }
    if(this.runner){
      const a=this.runner,d=356+time*a.speed
      // Se mide la calle uno a 30 cm del bordillo, igual que en la prueba
      // cronometrada. La zancada continúa al cruzar la meta.
      Object.assign(a,racePose(track,400,d))
      a.meters=d%400
      a.gait=1;a.motion.speed=a.speed/a.size
      a.phase=d/a.size*cadence(a.motion.speed)
      if(near(a) && (sim.training?.track!==track || sim.training.meters!==400)){
        stepAthlete(sim,a)
        this.actors.push(a)
      }
    }
    if(this.team && near(court))this.match(court,this,sim)
    if(this.puche && near(city.pistaPuche))this.match(city.pistaPuche,this.puche,sim)
  }
}
