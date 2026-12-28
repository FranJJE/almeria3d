import { maceta, paño, volumen } from './levante-arquitectura.js'
import { letters } from './lettering.js'
import { fincasCentro } from './locales-centro.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const miel=0xe3b98d,arena=0xeecc9f,marfil=0xfff2d8,gris=0xa59486,metal=0x5c5148,vidrio=0x485c68
const toldos=[0x516b56,0xaa5945,0xcc8856,0x709a93]

export function huecoCubillas(m,x,y,w,k,detalle,bajo,cerco=marfil){
  ventana(m,x,y,.048,w,1.389,cerco,vidrio,detalle)
  if(!detalle)return
  const p=.112+(k%7)*.189
  paño(m,x,y+.618-p/2,.154,w-.104,p,k%7?marfil:gris,M.shutter,[0,0,w,p])
  if(bajo){
    paño(m,x,y,.193,w,1.394,metal,M.rail,[0,0,w*.691,1.335])
    for(const dy of [-.516,0,.517])paño(m,x,y+dy,.206,w,.032,metal,M.metal)
  }
  if(k%11===5 && !bajo){
    m.box(x,y-1.081,.226,.831,.547,.434,marfil,M.metal)
    paño(m,x-.072,y-1.08,.451,.596,.448,gris,M.rejilla,[0,0,9,5])
  }
}

// Los balcones ocupan los chaflanes cortos que flanquean cada entrante
// de la planta en cruz. El peto sigue las tres caras del vuelo.
function terraza(m,w,y,k,detalle){
  const l=w/2,d=1.168
  const p=(s,h=0)=>[s*(l+.772),y+h,.004]
  const q=(s,h=0)=>[s*l,y+h,d]
  ventana(m,0,y+1.179,.053,w-.164,2.218,marfil,vidrio,detalle)
  m.quad(p(-1),q(-1),q(1),p(1),gris,M.tile)
  m.quad(p(-1,-.114),p(1,-.114),q(1,-.114),q(-1,-.114),arena)
  m.box(0,y+.397,d,w+.036,1.036,.163,arena,M.buffBrick)
  m.box(0,y-.078,d,w+.031,.117,.164,marfil,M.marble)
  for(const s of [-1,1]){
    const a=s<0?p:q,b=s<0?q:p
    m.quad(a(s,-.114),b(s,-.114),b(s,.913),a(s,.913),miel,M.buffBrick,[0,0,.46,.337])
    if(detalle){
      m.tube(p(s,.971),q(s,.971),.044,.044,marfil,M.metal,5)
      m.box(s*(l-.088),y+1.052,d,.062,.371,.095,metal,M.metal)
    }
  }
  if(!detalle)return
  m.box(0,y+.969,d,w+.108,.073,.136,marfil,M.metal)
  m.box(0,y+1.198,d,w,.041,.067,metal,M.metal)
  if(k%3===0)maceta(m,l*.591,y+.041,.819,.329)
  if(k%4===1){
    const tono=toldos[Math.floor(k/4)%4]
    m.at(pose(0,y+2.557,.623,0,.329),()=>{
      for(let j=0;j<10;j++)m.box((j-4.5)*w/10,0,0,w/10,.057,1.413,j%2?tono:marfil,M.cloth)
      m.box(0,-.076,.705,w,.191,.043,tono,M.cloth)
    })
  }
}

// Portales con dos paños de ladrillo, letras metálicas y marquesina.
// En las fachadas largas, los huecos forman parejas entre las pilastras.
export function portalCubillas(m,y,numero,w,detalle){
  const luz=Math.min(3.423,w-.784)
  paño(m,0,y+1.251,.039,luz+.471,2.871,metal,M.ashlar)
  cristalera(m,0,y,luz,2.526,metal,vidrio,detalle)
  m.box(0,y+2.746,.427,luz+.812,.193,1.089,arena,M.marble)
  m.box(0,y+2.631,.523,.772,.049,.186,0xffdb94,M.lamp)
  if(detalle){
    paño(m,luz/2+.102,y+1.406,.113,.154,.483,gris,M.metal)
    m.box(0,y+2.771,.988,.657,.371,.086,metal,M.metal)
    letters(m,String(numero),[0,y+2.757,1.044],[1,0],.517,.261,marfil)
  }
}

function torre(m,b,city,detalle){
  const {primero,portal,numero,local}=b.cubillas
  const top=b.height,n=4,h=(top-.464)/n
  volumen(m,b,city,miel,({i,w,base,wall,low})=>{
    const cara=(i-primero+24)%6
    const plano=local || !cara,chaflan=!local && (cara===1 || cara===5)
    wall(-w/2,w/2,low,top,miel,M.buffBrick)
    if(!chaflan){
      paño(m,0,base+.213,.025,w,.896,gris,M.ashlar,[0,0,w/2.5,.369])
      m.box(0,top-.084,.063,w+.012,.174,.197,arena,M.marble)
    }
    const l=w/2
    for(let j=0;j<n;j++){
      const y=j?h*j:base,k=i+7*j+numero
      if(chaflan){
        if(!j)huecoCubillas(m,0,y+1.568,1.364,k,detalle,true)
        else terraza(m,w,y,k,detalle)
      }else if(plano){
        const puerta=i===portal && !j
        if(puerta)portalCubillas(m,base,numero,w,detalle)
        const d=w/4
        for(let q=0;q<4;q++){
          const x=(q-1.5)*d
          if(local && Math.abs(x)>d && j && i===portal){
            m.at(pose(x,0,0,0),()=>terraza(m,d-.682,y,k+q,detalle))
            continue
          }
          for(const s of [-1,1]){
            const u=x+d*s*.219
            if(puerta && Math.abs(u)<2.978)continue
            huecoCubillas(m,u,y+1.658,Math.min(d*.363,1.423),k+3*q+s,detalle,!j)
          }
        }
        m.box(0,y+h-.19,.063,w,.184,.174,arena,M.buffBrick)
      }else if(i===portal && !j)portalCubillas(m,base,numero,w,detalle)
      else if(cara===3 && j){
        ventana(m,0,y+1.511,.044,w-.614,1.723,marfil,vidrio,detalle,5)
        m.box(0,y+.423,.316,w-.217,.959,.437,arena,M.buffBrick)
        if(detalle)paño(m,0,y+1.024,.514,w-.214,.277,marfil,M.rail,[0,0,4,.677])
      }else for(const s of [-1,1])huecoCubillas(m,s*w*.222,y+1.629,1.562,k+s,detalle,!j)
    }
    if(!plano || !detalle)return
    for(const s of [-1,1])for(const x of [l-.196,l*.501])
      m.box(s*x,top/2,.069,.364,top,.171,arena,M.plaster)
    m.box(0,top+.036,-.104,w-.383,.159,.59,marfil,M.marble)
  },top,0xbc775c)
  const y=city.land.base(b.cx,b.cz)+top
  m.at(pose(b.cx,y,b.cz,local?-.267:-.142),()=>{
    m.box(0,.921,0,6.261,1.889,5.239,arena,M.buffBrick)
    m.box(0,1.862,0,6.519,.211,5.562,marfil)
    for(const s of [-1,1])m.box(s*4.316,.437,-2.324,1.164,.962,1.573,arena)
  })
  return true
}

export function torresCubillas(city){
  const casa=fincasCentro(city)
  const bloques=city.survey?[
    [1151.63,-34.54,4,22,13],[1220.93,-19.7,0,0,4],[1214.84,-69.79,4,4,6]
  ]:[[1203.1,-34.35,0,3,13],[1238.06,-24.93,0,3,4],[1231.64,-42.16,0,3,6]]
  for(const [x,z,primero,portal,numero] of bloques){
    const b=casa(x,z)
    if(!b || b.points.length!==(city.survey?24:4) || b.facades || b.minHeight)continue
    b.cubillas={primero,portal,numero,local:!city.survey}
    b.height=12.982
    b.rise=0
    b.modelo=torre
  }
}
