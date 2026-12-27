import { M } from './mesh.js'
import { letters } from './lettering.js'

const rojo=0xd82234,verde=0x168258,blanco=0xfffcf6

// La inicial de la torre vuelve a aparecer sobre los arcos de entrada.
// Cada trazo queda a una profundidad distinta sobre la chapa.
export function inicialAlcampo(m,x,y,z,h){
  const p=(u,v,d)=>[x+h*u,y+h*v,z+h*d]
  for(const s of [-1,1]){
    const puntos=[p(s*.5,-.5,0),p(s*.203,-.5,0),p(0,.134,0),p(0,.5,0),p(s*.158,.5,0)]
    if(s<0)puntos.reverse()
    m.quad(puntos[0],puntos[1],puntos[2],puntos[3],rojo,M.metal,[0,0,1,1],[0,0,1])
    m.tri(puntos[0],puntos[3],puntos[4],rojo,M.metal,[0,0,1])
  }
  const cola=(u,v)=>p(u,v,.018)
  m.quad(cola(-.54,-.076),cola(.08,-.198),cola(.118,-.09),cola(-.59,.061),verde,M.metal)
  m.quad(cola(-.55,-.181),cola(.05,-.229),cola(.109,-.13),cola(-.51,-.079),verde,M.metal)
  for(const u of [.079,.143])m.box(...p(u,-.319,.024),.033*h,.308*h,.014*h,verde,M.metal)
  for(const [d,c,k] of [[.041,blanco,1.08],[.058,rojo,1]]){
    m.tri(p(-.23*k,-.106,d),p(.247*k,-.21*k,d),p(.259*k,.256*k,d),c,M.plaster)
    m.ellipsoid(...p(.205,.033,d),.217*h*k,.222*h*k,.016*h,c,M.plaster,12,5)
  }
  m.tri(p(.367,.042,.08),p(.526,.082,.08),p(.361,.165,.08),verde,M.metal)
  m.ellipsoid(...p(.292,.11,.08),.043*h,.047*h,.01*h,blanco,M.plaster,8,4)
  m.ellipsoid(...p(.294,.11,.09),.024*h,.027*h,.01*h,0x243b30,M.plaster,8,4)
}

export function nombreAlcampo(m,x,y,z,w){
  inicialAlcampo(m,x-w*.397,y,z,w*.204)
  letters(m,'LCAMPO',[x+w*.1,y-.013*w,z],[1,0],w*.746,w*.279,rojo,null,M.backlit)
}

export function directorioAlcampo(m,x,y,z,w){
  m.box(x,y,z,w,.466*w,.095,blanco,M.metal)
  nombreAlcampo(m,x,y+.066*w,z+.056,w*.892)
  m.box(x,y-.149*w,z+.051,w-.051,.148*w,.019,verde,M.metal)
  letters(m,'109 · PLANTA BAJA',[x,y-.149*w,z+.074],[1,0],w*.891,w*.108,blanco,null,M.backlit)
}
