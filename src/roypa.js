import { churro } from './desayuno.js'
import { forecourt } from './forecourt.js'
import { toldo } from './huecos-tiendas.js'
import { maceta, paño, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { surface } from './suelo.js'
import { desayuno } from './terrazas-centro.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfffaeb,crema=0xeedbc0,azul=0x2d5371,negro=0x2a292e,acero=0xb9b3a5
const vidrio=0x475a61,verde=0x20463f,miel=0xd6ac60,fresa=0xa23a4c

function barra(m,w,detalle){
  const fondo=0x5b474c
  paño(m,0,1.308,.061,w,2.964,fondo,M.iroko)
  for(const s of [-1,1]){
    paño(m,s*w*.274,1.751,.098,w*.414,1.654,0x42353f,M.window)
    for(let i=0;i<2;i++){
      const y=1.279+i*.571
      m.box(s*w*.274,y,.198,w*.417,.062,.293,cal)
      if(!detalle)continue
      for(let j=0;j<6;j++){
        const x=s*w*.274+(j-2.5)*.341
        const c=i?j%2?verde:miel:cal
        m.post(x,y+.019,.222,i?.252:.124,i?.069:.095,c,M.porcelain,8)
        m.post(x,y+(i?.258:.137),.222,i?.127:.041,i?.033:.11,c,M.glass,7)
      }
    }
  }
  m.box(0,.307,.508,w-.082,1.568,.877,cal,M.porcelain)
  m.box(0,1.122,.527,w,.112,1.031,verde,M.marble)
  m.box(0,.917,.973,w-.058,.059,.074,acero,M.chrome)
  if(!detalle)return
  // Una bandeja de dos medias docenas y las fichas del antiguo recuento.
  m.box(-.526,1.191,.685,1.302,.041,.541,acero,M.chrome)
  for(let i=0;i<12;i++)
    m.at(pose(-1.046+(i%6)*.206,1.239+Math.floor(i/6)*.064,.682,1.413+i*.018),()=>churro(m))
  for(let i=0;i<4;i++)m.post(.565+i*.144,1.178,.804,.03+i*.021,.061,i%2?fresa:cal,M.porcelain,10)
  m.box(1.34,1.258,.669,.267,.146,.148,negro,M.metal)
  letters(m,'12',[1.34,1.264,.752],[1,0],.209,.115,cal)
}

function bajos(m,w,frente,lado,detalle){
  if(frente){
    cristalera(m,-w*.169,0,w*.575,2.685,negro,vidrio,detalle)
    cristalera(m,w*.302,0,w*.307,2.665,acero,vidrio,detalle)
    m.box(-w*.169,3.012,.148,w*.604,.671,.324,negro,M.metal)
    letters(m,'CAFETERÍA ROYPA',[-w*.169,3.034,.323],[1,0],w*.537,.452,cal,null,M.backlit)
    m.box(w*.302,2.827,.214,w*.337,.169,.48,cal)
    toldo(m,-w*.169,2.699,w*.593,1.131,crema,'CAFÉ Y CHURROS',verde)
    return
  }
  const x=w*.236
  m.at(pose(x,0,0,0),()=>barra(m,w*.435,detalle))
  m.box(x,2.954,.144,w*.494,.648,.309,negro,M.metal)
  letters(m,'ROYPA',[x,2.956,.318],[1,0],w*.321,.488,cal,null,M.backlit)
  m.box(x,2.632,.531,w*.466,.086,1.107,cal)
  m.box(x,2.567,.75,2.197,.06,.353,0xffddb5,M.lamp)
  cristalera(m,-x,0,w*.441,2.631,acero,vidrio,detalle)
  if(lado){
    m.box(-x,2.913,.179,w*.471,.554,.368,fresa,M.metal)
    letters(m,'POLLOS ZEUS',[-x,2.932,.371],[1,0],w*.426,.399,cal)
  }else toldo(m,-x,2.997,w*.455,1.546,crema,'ROYPA',negro)
}

// El bajo dobla hacia Santiago. El ritmo vertical de los paños de
// gres queda interrumpido en el centro por los balcones con toldo.
function edificio(m,b,city,detalle){
  const {frente,lado,bar}=b.roypa,h=(b.height-3.617)/4
  volumen(m,b,city,cal,({i,w,base,wall})=>{
    wall()
    if(w<6.2 || !b.roypa.lados.includes(i))return
    const cafeteria=bar && (i===frente || i===lado)
    if(cafeteria)m.at(pose(0,base,0,0),()=>bajos(m,w,i===frente,city.survey,detalle))
    else{
      for(const s of [-1,1])paño(m,s*w/4,base+1.233,.041,w*.459,2.896,acero,M.shutter)
    }
    const ancho=Math.min(5.58,w*.352)
    for(let j=0;j<4;j++){
      const y=3.537+j*h
      ventana(m,0,y+1.164,.036,ancho-.28,2.142,cal,vidrio,detalle,4)
      m.box(0,y-.061,.391,ancho,.164,.891,cal,M.marble)
      paño(m,0,y+.391,.814,ancho,.855,acero,M.rail,[0,0,ancho*.603,1])
      m.box(0,y+.881,.817,ancho,.064,.107,azul,M.metal)
      if(detalle && j!==2)toldo(m,0,y+2.656,ancho,1.046,azul)
      if(detalle && j===1)maceta(m,-ancho*.29,y+.014,.42,.222)
      for(const s of [-1,1]){
        const d=(w-ancho)/4
        for(let l=0;l<2;l++){
          const x=s*(ancho/2+d*(l+.5)),luz=Math.min(1.435,d-.191)
          if(luz<.518)continue
          if(!l)paño(m,x,y+h/2,.037,luz+.151,h,crema,M.tile)
          ventana(m,x,y+1.555,.071,luz,1.371,cal,vidrio,detalle)
          const u=(l+j+i)%3?.873:.194
          paño(m,x,y+2.183-u/2,.184,luz-.137,u,cal,M.shutter,[0,0,luz,u])
        }
      }
    }
  })
  return true
}

function terraza(site){
  const {m,p,city,y,h,patch,soffit,rect}=site
  patch(.15,0,5.749,7.387,0xdbc0a2,M.tile,.028,2.723)
  surface(site,[[-2.724,-3.69],[-2.724,3.69],[3.024,3.69],[3.024,-3.69]],.028)
  for(const s of [-1,1]){
    const seat=desayuno(site,0,1.537*s,0,0xe6cfb2)
    if(s<0)site.mesa=seat
    for(const x of [-1.588,2.547]){
      m.box(x,1.335,s*3.109,.121,3.186,.127,negro,M.metal)
      rect(x,s*3.109,.129,.135,2.898)
    }
    m.box(.474,2.907,s*3.109,4.466,.142,.133,acero,M.metal)
    m.box(.474,2.617,s*3.21,4.293,.526,.082,crema,M.cloth)
    m.at(pose(.474,2.617,s*3.251,s<0?Math.PI:0),()=>{
      letters(m,'ROYPA',[0,0,.009],[1,0],2.451,.366,verde)
    })
  }
  for(const x of [-1.588,2.547])m.box(x,2.934,0,.127,.123,6.432,acero,M.metal)
  for(let i=-5;i<=5;i++)m.box(.474,2.996,.591*i,4.33,.092,.591,i%2?cal:crema,M.cloth)
  m.box(.445,2.886,0,1.042,.149,.206,0xffdc98,M.lamp)
  city.fixture(p(.445,0),y+2.723,.794)
  soffit(.474,0,4.321,6.511,2.842)
  const u=2.743
  for(const s of [-1,1]){
    const v=s*2.027
    m.box(u,h(u,v)+.317,v,.481,.744,1.241,negro,M.metal)
    for(let j=-1;j<=1;j++)m.ellipsoid(u,h(u,v)+.764,v+j*.395,.306,.353,.296,0x4d713a,M.plaster,6,4)
    rect(u,v,.481,1.241,1.073)
  }
}

export function roypa(world){
  const {city}=world,real=city.survey,casa=fincasCentro(city)
  const b=real?casa(1318.64,27.7):casa(1300.46,20.61)
  if(!b || b.points.length!==(real?6:4))return
  const t=b.facades?.get(0)?.find(t=>t.title==='Roypa')
  const zeus=b.facades?.get(5)?.find(t=>t.title==='Pollos Zeus')
  if(real && (!t || !zeus))return
  if(t){
    t.number='111'
    t.aliases='Cafetería Roypa Padre Méndez desayuno churros'
  }
  Object.assign(b,{modelo:edificio,roypa:{bar:true,frente:real?0:3,lado:real?5:0,lados:real?[0,5]:[0,1,2,3]},height:16.247,rise:0})
  if(real)for(const [x,z,lados] of [[1313.83,11.11,[0,1,2]],[1337.04,29.42,[0,1,2]]]){
    const c=casa(x,z)
    if(c && !c.facades)Object.assign(c,{modelo:edificio,roypa:{lados},height:b.height,rise:0})
  }
  const eje=real?[1306.048,31.186,-.014]:[1314.491,22.64,Math.PI-.024]
  const {p,mesa}=forecourt(world,eje,terraza,11,214)
  return {p,mesa,t,zeus}
}
