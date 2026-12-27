import { pose } from './math.js'
import { M } from './mesh.js'
import { localBeach } from './carmen-plan.js'
import { contorno, paño, parcela, volumen } from './levante-arquitectura.js'
import { bajosTorres, zocalo } from './zapillo-heladerias.js'

// Costa del Sol, 50. Alrededor del octógono central, el salón de una
// planta sirve de terraza a la siguiente. La escalera ocupa las dos
// caras de atrás, con la misma orientación en las once alturas.
const ejes=[[-166.084,-23.359],[-144.478,-23.306],[-122.846,-23.277]]
const cal=0xffefcd,crema=0xeed6aa,aluminio=0xf5f2e7,tierra=0xb48c70,vidrio=0x455b67
const giro=Math.PI/4,apotema=6.162,semi=apotema*Math.tan(giro/2),lado=semi*Math.SQRT2
const paso=3.1

function ventana(m,w,h,detalle,k){
  const color=k%3?vidrio:0x66747c
  const persiana=k%9<3?1.483:k%4===0?.81:.236
  paño(m,0,1.514,.038,w,1.68,aluminio,M.metal)
  paño(m,0,1.522,.057,w-.149,1.516,color,M.window)
  if(!detalle)return
  paño(m,0,1.524,.083,.073,1.556,aluminio,M.metal)
  paño(m,0,h-.828-persiana*.5,.094,w-.136,persiana,0xf2eee6,M.shutter)
  paño(m,0,.649,.073,w+.067,.112,cal,M.marble)
}

function mirador(m,s,h,detalle,k){
  paño(m,0,h*.5,0,lado,h,tierra,M.buffBrick,[0,0,lado/4,h/3.36])
  paño(m,0,.155,.018,lado,.31,crema)
  paño(m,0,h-.2,.019,lado,.4,cal)
  paño(m,s*(lado*.5-.165),h*.5,.021,.33,h,crema)
  paño(m,-s*(lado*.5-.058),h*.5,.022,.116,h,cal)
  ventana(m,lado*.681,h,detalle,k)
}

function balcon(m,h,detalle,k){
  paño(m,0,h*.5,0,semi*2,h,0x89684f,M.buffBrick,[0,0,1.34,.9])
  if(detalle){
    paño(m,0,1.378,.014,4.267,2.426,aluminio)
    paño(m,0,1.364,.027,4.062,2.228,vidrio,M.window)
    for(const s of [-1,0,1])paño(m,s*1.014,1.368,.052,.059,2.28,aluminio,M.metal)
  }
  m.tri([-semi,.023,0],[0,.023,semi],[semi,.023,0],0xc48e66,M.tile)
  m.tri([-semi,h,0],[semi,h,0],[0,h,semi],crema,M.plaster)
  for(const s of [-1,1])m.at(pose(s*semi*.5,0,semi*.5,-s*giro),()=>{
    paño(m,0,.148,.019,lado,.296,cal)
    paño(m,0,h-.126,.018,lado,.252,crema)
    if(!detalle)return
    if(k%11===0){
      paño(m,0,h*.5,.015,lado,h-.463,aluminio,M.veranda,[0,.25,.5,.5])
      return
    }
    // El motor no requiere ordenar paneles transparentes. Los cantos
    // del vidrio y los perfiles dejan ver las correderas del fondo.
    paño(m,0,.371,.008,lado,.141,0x8db0b5,M.glass)
    paño(m,0,1.116,.01,lado,.071,aluminio,M.metal)
    for(const i of [-1,0,1])
      paño(m,i*(lado*.5-.029),.71,.016,.045,.821,aluminio,M.metal)
  })
}

function planta(m,y,x,z,n,torre,detalle,local=false){
  const y0=y+n*paso
  for(let i=0;i<8;i++){
    const a=giro*(i+.5),angulo=a+.662
    const u=x-apotema*Math.sin(angulo),v=z+apotema*Math.cos(angulo)
    m.at(pose(u,y0,v,angulo),()=>{
      // Cubrir el octógono también en los dos sectores de la escalera.
      if(n===11)m.tri([-semi,paso,0],[semi,paso,0],[0,paso,-apotema],0xc5997e,M.rooftop)
      if(i===3 || i===4){
        if(local){
          paño(m,0,paso*.5,0,semi*2,paso,tierra,M.buffBrick)
          paño(m,0,.13,.017,semi*2,.26,crema)
          ventana(m,1.353,paso,detalle,n)
        }
        return
      }
      const k=torre*41+n*13+i
      if((i+n)%2){
        for(const s of [-1,1])m.at(pose(s*semi*.5,0,semi*.5,-s*giro),()=>{
          mirador(m,s,paso,detalle,k+s)
        })
        if(n===1)m.tri([-semi,0,0],[semi,0,0],[0,0,semi],crema,M.plaster)
        if(n===11)m.tri([-semi,paso,0],[0,paso,semi],[semi,paso,0],cal,M.plaster)
      }else balcon(m,paso,detalle,k)
    })
  }
  return true
}

function escalera(m,b,c,detalle){
  return volumen(m,b,c,tierra,({w,low,wall,i})=>{
    if(i===0 || i===1 || i===contorno(b).length-1){
      wall(-w/2,w/2,paso*12,b.height)
      return
    }
    wall(-w/2,w/2,low,b.height,tierra,M.buffBrick)
    paño(m,-w*.5+.108,(b.height+low)*.5,.018,.216,b.height-low,crema)
    for(let j=1;j<=13;j++){
      const y=j*paso
      paño(m,0,y-.139,.023,w,.278,cal)
      if(j===13 || !detalle || w<1.764 || Math.abs(w-3.013)<.06)continue
      paño(m,0,y+1.567,.021,.98,1.423,aluminio)
      paño(m,0,y+1.567,.039,.86,1.301,vidrio,M.window)
    }
  })
}

// En el plano local una calle diagonal atraviesa la posición de las
// torres. Se usan los tres solares juntos a poniente de esa calle. Se
// conservan las huellas, la vía y los pasos entre edificios del plano.
function torresLocales(city){
  const bases=[[1318.04,1567.16],[1333.11,1579.64],[1348.88,1591.26]]
    .map(([x,z])=>parcela(city,x,z,''))
  if(bases.some(b=>!b || contorno(b).length!==4))return
  for(const [i,b] of bases.entries()){
    b.height=paso*12
    b.modelo=(m,b,c,detalle)=>{
      const y=c.land.base(b.cx,b.cz)
      zocalo(m,b,c,detalle,i)
      for(let j=1;j<=11;j++)planta(m,y,b.cx,b.cz,j,i,detalle,true)
      return true
    }
  }
  return true
}

export function tresTorres(city){
  if(!city.survey)return torresLocales(city)
  const b=city.blocks.cell(1365,1598).find(b=>!b.minHeight && !b.modelo && !b.modelled &&
    Math.hypot(b.cx-1365.3,b.cz-1597.96)<.31 && Math.abs(b.height-paso)<.01)
  if(!b || contorno(b).length!==30)return
  const cuerpos=[...city.blocks.scan(b.x0,b.z0,b.x1,b.z1)].filter(t=>
    t.minHeight && !t.modelo && !t.modelled && !t.facades && !t.passages)
  const y=city.land.base(b.cx,b.cz)
  // Las 33 piezas del plano comparten apoyo aunque sus centros salten
  // a izquierda y derecha. Exigir las once plantas antes de sustituirlas.
  const torres=ejes.map(([u,v])=>{
    const [x,z]=localBeach(u,v),pisos=[]
    for(const t of cuerpos){
      const n=Math.round(t.minHeight/paso)
      if(Math.hypot(x-t.cx,z-t.cz)<1.07 && Math.abs(t.minHeight-n*paso)<.01 &&
          Math.abs(t.height-(n+1)*paso)<.01 && n>=1 && n<=11)pisos[n-1]=t
    }
    const [ex,ez]=localBeach(u-.32,v-7.02)
    const caja=cuerpos.find(t=>Math.hypot(t.cx-ex,t.cz-ez)<.44 &&
      Math.abs(t.minHeight-paso)<.01 && Math.abs(t.height-13*paso)<.01)
    return {x,z,pisos,caja}
  })
  if(torres.some(t=>!t.caja || t.pisos.filter(Boolean).length!==11))return
  // Las cajas de escalera llegan al casetón sobre la última planta.
  // El zócalo de los comercios es también su cota de referencia.
  b.plinth=true
  for(const [i,{x,z,pisos,caja}] of torres.entries()){
    for(const [j,t] of pisos.entries())t.modelo=(m,b,c,detalle)=>planta(m,y,x,z,j+1,i,detalle)
    caja.datum=[b.cx,b.cz]
    caja.levels=Math.round((caja.height-caja.minHeight)/paso)
    caja.modelo=escalera
  }
  bajosTorres(city,b)
  return true
}
