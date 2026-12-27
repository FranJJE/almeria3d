import { alaOlivencia, balconesHotel, esquinaHotel } from './purchena-arcos.js'
import { plazaPerezGarcia } from './purchena-universal.js'
import { regocijos } from './purchena-regocijos.js'
import { esquinaOptica } from './purchena-carmen.js'
import { salidaRomero } from './purchena-romero.js'
import { acerasPurchena } from './purchena-aceras.js'
import { lateralAlianza } from './cafes-paseo.js'
import { M } from './mesh.js'
import { paño, volumen } from './levante-arquitectura.js'
import { balconera, escaparates, vuelo } from './escaparates-centro.js'
import { letters } from './lettering.js'
export { tiendasPurchena } from './purchena-arcos.js'

const cal=0xfff1de,ocre=0xc6a881,piedra=0xe6d4be,hierro=0x333333

// La ficha de Amalia ya ha pasado al quiosco. Repartir primero la
// acera del antiguo Universal y después la de los dos miradores.
export function* ponientePurchena(world){
  const {city}=world,universal=plazaPerezGarcia(world)
  yield
  const norte=regocijos(city)
  yield
  const optica=esquinaOptica(city),romero=salidaRomero(city)
  yield
  if(universal && norte && optica && romero)acerasPurchena(world,romero,optica,norte.torre,norte.rull,universal)
}

// Desde la fuente se ven dos fachadas distintas. El hotel de Tenor
// Iribarne mantiene la balconada de la plaza, con el ático retranqueado.
export function ho(m,b,city,detalle,frente){
  const h=b.height,terraza=h-3.117
  return volumen(m,b,city,0xf5ebda,({wall,w,base,low,i})=>{
    wall()
    if(city.survey && i!==frente && !(b.name && i===1))return
    const n=Math.max(2,Math.round(w/3.934)),d=w/n
    paño(m,0,(low+4.137)*.5,.018,w,4.137-low,0xbf977c,M.marble)
    const filas=b.facades?.get(i),fin=filas?.at(-1)?.r
    const mirador=city.survey && i===frente && filas?.some(t=>t.title==='La Dulce Alianza')
    if(mirador)esquinaHotel(m,w,fin,base,terraza-7.642,detalle)
    else if(i===1 && w-fin>5.5 && b.facades.get(frente)?.some(t=>t.title==='La Dulce Alianza'))
      lateralAlianza(m,w,base,fin,detalle)
    else escaparates(m,w,()=>base,4.072,filas,b.seed,detalle)
    if(mirador){
      balconesHotel(m,w,terraza,detalle,true)
      m.box(0,terraza+1.521,-3.562,w*.869,3.073,3.846,0xe1b275,M.plaster)
      m.box(0,h-.065,-3.47,w*.869+.26,.202,4.324,cal,M.marble)
      letters(m,'HO',[w*.317,h-1.38,-1.621],[1,0],1.379,1.32,hierro)
      return
    }
    const paso=(terraza-4.23)/2
    for(let k=0;k<2;k++){
      const y=4.23+k*paso
      if(!k)vuelo(m,0,y,w-.389,.567,piedra,detalle)
      for(let j=0;j<n;j++){
        const x=d*(j-(n-1)*.5),ancho=Math.min(1.48,d*.455)
        balconera(m,x,y+.087,ancho,paso*.721,piedra,detalle,false)
        if(k)vuelo(m,x,y,ancho+.639,.406,piedra,detalle)
        if(detalle){
          const t=y+paso*.721+.187
          m.box(x,t,.165,.267,.317,.367,ocre,M.marble)
          for(const s of [-1,1])m.tube([x,t+.319,.219],[x+s*(ancho*.5+.225),t+.146,.219],
            .068,.063,ocre,M.marble,5,false)
        }
      }
    }
    for(const s of [-1,1])m.box(s*(w-.315)/2,(4.071+terraza)/2,.086,.306,terraza-4,.201,piedra,M.ashlar)
    for(const [dy,t,z] of [[-.519,.101,.179],[-.278,.207,.311],[-.051,.109,.578]])
      m.box(0,terraza+dy,z*.41,w+.131,t,z,piedra,M.marble)
    const ancho=w*.869
    m.box(0,terraza+1.516,-3.562,ancho,3.073,3.846,0xf1dfcb,M.plaster)
    m.box(0,h-.065,-3.47,ancho+.26,.202,4.324,cal,M.marble)
    for(let j=0;j<n-1;j++){
      const x=ancho*((j+.5)/(n-1)-.5)
      paño(m,x,terraza+.951,-1.621,ancho*.744/(n-1),1.697,0x354956,M.window)
    }
    paño(m,0,terraza+.463,-.171,w-.395,.974,hierro,M.rail,[0,0,w,1])
    if(i===frente && b.name)letters(m,'HO',[w*.39,3.942,.345],[1,0],1.266,.581,hierro)
  },terraza)
}

export function esquinaPurchena(city,b){
  if(!b || !city.survey)return
  const anexo=city.blocks.cell(-17,-141).find(a=>Math.hypot(a.cx+17.46,a.cz+141.21)<.2 &&
    !a.modelo && !a.modelled && !a.minHeight && !a.facades)
  if(!anexo)return
  anexo.height=b.height+city.land.base(b.cx,b.cz)-city.land.base(anexo.cx,anexo.cz)
  alaOlivencia(city,anexo)
}

// La curva entre el Paseo y Orberá es de piedra clara y ventanas altas
// de aluminio oscuro. Una visera negra corona el restaurante de la esquina.
export function aguaviva(m,b,city,detalle,frente){
  const h=b.height
  return volumen(m,b,city,0xe9ceb0,({wall,w,base,low,i})=>{
    wall()
    if(city.survey && (i===6 || i===7))return
    const curvo=w<3,n=curvo?1:Math.round(w/2.624),d=w/n
    paño(m,0,(low+4.352)/2,.022,w,4.352-low,0xbf9e7d,M.marble)
    if(curvo && i!==frente){
      paño(m,0,(low+3.911)/2,.049,w-.278,3.911-low,0x343633,M.window)
      m.box(0,3.814,.071,w-.269,.416,.171,hierro,M.metal)
    }else escaparates(m,w,()=>base,4.16,b.facades?.get(i),b.seed,detalle)
    m.box(0,4.241,.077,w+.083,.157,.334,0xead8b9,M.marble)
    if(w>1.17)for(let k=0;k<3;k++){
      const y=4.423+(h-4.681)*(k+.5)/3,alto=(h-4.681)*.239
      for(let j=0;j<n;j++){
        const x=d*(j-(n-1)/2),t=d*.517
        paño(m,x,y,.067,t+.15,alto+.179,0xb19877)
        paño(m,x,y,.089,t,alto,0x252b30,M.window)
        if(detalle){
          paño(m,x,y-alto*.23,.11,t,.078,hierro,M.metal)
          paño(m,x,y,.127,.046,alto,hierro,M.metal)
          paño(m,x-d/2,y,.041,.018,(h-4.681)/3,0xba9d76)
        }
      }
      if(detalle)for(let j=0;j<4;j++)paño(m,0,y+alto*(j-1.5)/3,.051,w,.017,0xceb185)
    }
    m.box(0,h-.123,.091,w+.264,.16,.424,cal,M.marble)
    m.box(0,h+.64,.019,w+.413,.239,1.219,0x272828,M.metal)
    for(let j=0;j<n;j++)m.box(d*(j-(n-1)/2),h+.265,.231,.109,.603,.107,hierro,M.metal)
  })
}
