import { rampaCable } from './cable-plan.js'
import { letters } from './lettering.js'
import { mix, pose } from './math.js'
import { M, UP } from './mesh.js'
import { walkLevel } from './suelo.js'

const rojo=0x913e35,negro=0x393834,crema=0xe6d7bd,arenisca=0xc9ac8a

// Bastidor de cinco metros. Las dos hojas se pliegan hacia el parque y
// dejan el paso entre montantes. El paño fijo da a Sierra Alhamilla.
function cancela(m,{p,theta}){
  m.at(pose(...p(3.043,0),theta),()=>{
    for(const s of [-1,1]){
      const z=s*1.963+.223
      m.box(0,1.311,z,.181,2.638,.122,rojo,M.metal)
      m.box(-1.027,1.267,z,1.984,2.304,.073,negro,M.metal)
      m.quad([-2,.19,z-.052*s],[-.057,.19,z-.052*s],[-.057,2.353,z-.052*s],[-2,2.353,z-.052*s],
        rojo,M.rail,[0,0,2.996,1])
      for(const h of [.178,1.094,2.349])m.box(-1.036,h,z,2.016,.098,.141,rojo,M.metal)
      for(const x of [-.186,-1.991])m.box(x,1.258,z,.069,2.333,.147,rojo,M.metal)
      m.box(-1.815,1.117,z-s*.094,.136,.433,.056,0xc0ad85,M.metal)
    }
    m.box(0,1.229,-2.142,.133,2.458,.821,rojo,M.metal)
    m.box(-.086,1.299,-2.141,.053,1.281,.691,crema,M.metal)
    for(const [i,t] of ['PUERTO','DE ALMERÍA'].entries())
      letters(m,t,[-.121,1.684-.139*i,-2.14],[0,1],.602,.148,0x354e60)
    for(let i=0;i<6;i++)m.box(-.122,1.322-i*.085,-2.146,.035,.017,.527,negro,M.metal)
    m.box(0,2.647,-.113,.216,.436,4.984,rojo,M.metal)
    m.box(0,2.882,-.113,.284,.056,5.003,negro,M.metal)
    letters(m,'CABLE INGLÉS',[-.118,2.638,.198],[0,1],3.428,.538,0xfff5dc)
  })
}

function pretil(city,m,{theta,at,w},r,y,s){
  const u=s*(w-.144),inicio=city.survey || s<0?0:-2.95,n=Math.ceil((r+inicio)/2.877)
  for(let j=0;j<n;j++){
    const a=mix(inicio,-r,j/n),b=mix(inicio,-r,(j+1)/n),ya=y(a),yb=y(b)
    const p=(d,h,v)=>at(d,y(d)+h,u+s*v)
    const pared=(v,h,k,c,mat=M.ashlar)=>{
      m.quad(p(a,h,v),p(b,h,v),p(b,k,v),p(a,k,v),c,mat,[0,0,(a-b)/3.2,(k-h)/3.2])
    }
    pared(.211,-5.43,.864,crema)
    pared(-.147,-.131,.864,crema)
    for(const v of [-.189,.246])pared(v,.853,.994,arenisca,M.plaster)
    m.quad(p(a,.992,-.188),p(b,.992,-.188),p(b,.992,.247),p(a,.992,.247),crema,M.marble,[0,0,2.87,.412],UP)
    m.tube(p(a,.856,-.262),p(b,.856,-.262),.038,.038,rojo,M.metal,6,false)
    m.tube(p(a,.856,-.257),p(a,.856,-.114),.022,.022,rojo,M.metal,4,false)
    // La última pieza del lado norte deja libre el giro de la senda.
    // Se prueba el interior de cada tramo para que el anterior no lo
    // descarte por tocar su arista común.
    const pie=city.survey && j===n-1 && s>0?b+.647:b
    const [x,,z]=at((a+pie)*.5,0,u)
    if(city.survey?city.site(x,z,a-pie-.037,.296,theta,0):!city.net.surface(x,z,.136))
      city.solid(x,z,a-pie,.384,theta,Math.max(ya,yb)-city.land.base(x,z)+1)
    if(j===0 || j===n-1){
      const d=j?b:a
      m.at(pose(...p(d,.533,0),theta),()=>{
        m.box(0,-.217,0,.427,1.486,.491,crema,M.ashlar)
        m.box(0,.542,0,.503,.113,.568,arenisca,M.marble)
      })
    }
  }
}

// El estribo cierra el terraplén por encima de la acera de Ronda. A
// nivel de la rampa deja sitio para detenerse en la puerta o volver
// al parque. Sobre el tablero se sigue andando de un extremo al otro.
function estribo(city,m,{p,theta,w}){
  const [x,y,z]=p(.893,0),h=y-city.land.base(x,z)+.521
  const [u,,v]=p(.467,0)
  city.addStep(u,v,.952,w*2,theta,y)
  city.solid(x,z,.394,2*w,theta,h-.984)
  m.at(pose(x,y,z,theta),()=>{
    m.box(-.449,-h/2-.186,0,.967,h-.372,2*w-.346,crema,M.ashlar)
    m.box(-.413,-.558,0,1.151,.256,2*w+.104,arenisca,M.ashlar)
    m.box(-.413,-.385,0,1.234,.091,2*w+.112,crema,M.marble)
  })
}

export function entradaCable(city,m,t){
  const {p,w,theta,at}=t
  cancela(m,t)
  const r=city.survey?rampaCable:7.5
  const [x,,z]=p(-r,0),[u,,v]=p(-r/2,0),y0=walkLevel(city,x,z),y1=p(0,0)[1]
  const y=d=>mix(y0,y1,1+d/r)
  // Una misma pendiente para la rampa dibujada, el peatón al volver
  // del mirador y el último tramo de GPS que llega desde la estación.
  city.addStep(u,v,r+.04,w*2,theta,y0,a=>(y1-y0)*(.5+a/r))
  if(city.survey)estribo(city,m,t)
  const q=(d,t,h=0)=>at(d,y(d)+h,t)
  m.quad(q(-r,w),q(0,w),q(0,-w),q(-r,-w),0xd7bca0,M.iroko,[0,3,r,3+2*w],UP)
  for(const s of [-1,1]){
    const v=s*.834
    m.quad(q(-r,v+.076,.012),q(0,v+.076,.012),q(0,v-.076,.012),q(-r,v-.076,.012),0x6b5244,M.metal)
    pretil(city,m,t,r,y,s)
  }
}
