import { dulces } from './comercios-norte-escaparates.js'
import { letters } from './lettering.js'
import { cuarterones, paño, reja, volumen } from './levante-arquitectura.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'

const crema=0xf5e2bd,piedra=0xefd6ad,miel=0xb98030,menta=0x075258
const salmon=0xd6987b,moldura=0xb47759,marfil=0xfff6df,caoba=0x562f28,gris=0x393e3d
const lados=[-1,1]

// La puerta del obrador, el escaparate y la entrada del público tienen
// toldos distintos. El del extremo gira en cuarto de círculo sobre el paso.
function toldo(m,x,w,capota,detalle){
  const n=capota?(detalle?9:4):1,fondo=capota?1.126:.63
  const p=(u,i)=>{
    const a=i/n*Math.PI/2
    return [x+u,3.257-(capota?.752:.24)*(1-Math.cos(a)),.141+fondo*Math.sin(a)]
  }
  for(let i=0;i<n;i++){
    const a=p(-w/2,i),b=p(w/2,i),c=p(w/2,i+1),d=p(-w/2,i+1)
    m.quad(a,d,c,b,menta,M.cloth)
    if(detalle)m.quad(b,c,d,a,0x13383e,M.cloth)
    for(const s of lados){
      const u=s*w/2
      m.tri(p(u,i),p(u,i+1),[x+u,p(0,n)[1]-.169,.141],menta,M.cloth)
    }
    if(capota && detalle)for(let k=-3;k<=3;k++)
      m.tube(p(k*w/6,i),p(k*w/6,i+1),.012,.012,marfil,M.cloth,4,false)
  }
  const [,y,z]=p(0,n),pasos=detalle?Math.max(4,Math.round(w/.46))*6:1
  const onda=i=>[x+(i/pasos-.5)*w,y-.188+.036*Math.cos(i*Math.PI/3),z]
  for(let i=0;i<pasos;i++){
    const a=onda(i),b=onda(i+1)
    m.quad(a,b,[b[0],y,z],[a[0],y,z],menta,M.cloth)
    if(detalle)m.tube(a,b,.012,.012,marfil,M.cloth,4,false)
  }
  if(capota)letters(m,'SANTA RITA',[x,y-.082,z+.012],[1,0],w*.68,.16,marfil)
}

function vitrina(m,x,w,detalle){
  paño(m,x,1.746,.079,w+.157,2.041,caoba,M.iroko)
  paño(m,x,1.746,.096,w,1.88,0x9d8b72,M.services,[.025,.505,.492,.743])
  m.box(x,.739,.117,w+.296,.087,.187,piedra,M.marble)
  if(!detalle)return
  m.at(pose(x,.498,.024),()=>dulces(m,w-.247,2.189,{title:'Santa Rita'}))
  paño(m,x,.39,.093,w*.72,.288,gris,M.rejilla,[0,0,13,3])
  for(const s of lados){
    m.box(x+s*w*.343,1.752,.219,.035,1.84,.069,miel,M.metal)
    for(let i=0;i<5;i++){
      const u=x+s*(w*.414+(i-2)*.072)
      m.tube([u,.851,.219],[u+.038*s,1.205+.09*Math.sin(i),.212],.063,.052,0xe3aa54,M.plaster,6)
    }
  }
}

function despacho(m,w,detalle,frontal,cota){
  const l=frontal?-4.47:-w/2,r=w/2,x=(l+r)/2
  paño(m,x,1.293,.028,r-l,4.74,crema)
  paño(m,x,-.348,.073,r-l,1.556,0xd1bb9c,M.ashlar)
  for(const h of [.637,1.41,2.188,2.967])paño(m,x,h,.062,r-l,.028,0xc3a77f)
  m.box(x,3.562,.125,r-l,.566,.294,crema,M.marble)
  m.box(x,3.873,.186,r-l+.047,.072,.428,marfil,M.marble)
  const c=frontal?1.872:x
  letters(m,frontal?'CONFITERÍA SANTA RITA':'PANADERÍA SANTA RITA',[c-(frontal?1.471:0),3.566,.284],[1,0],frontal?8.413:w-.77,.434,miel)
  if(frontal){
    letters(m,'DESDE 1931',[5.931,3.559,.285],[1,0],2.713,.315,miel)
    const entrada=5.948
    const pie=cota(entrada)
    paño(m,entrada,(2.724+pie)/2,.089,2.047,2.724-pie,caoba,M.iroko)
    for(const s of lados){
      const u=entrada+.473*s
      paño(m,u,1.623,.11,.876,1.915,0x92836d,M.services,[.573+s*.057,.506,.685+s*.057,.742])
      m.box(u-s*.317,1.144+pie,.173,.039,.423,.133,0xd2ab67,M.chrome)
      if(detalle)paño(m,u,(.674+pie)/2,.12,.756,.463-pie,0x754836,M.iroko)
    }
    m.box(entrada,pie-.008,.171,2.153,.242,.38,piedra,M.marble)
    const obrador=cota(-2.678)
    cuarterones(m,-2.678,obrador+.071,.091,2.14,2.645-obrador,caoba,detalle)
    vitrina(m,1.514,3.373,detalle)
    toldo(m,-2.678,3.223,false,detalle)
    toldo(m,1.514,4.676,false,detalle)
    toldo(m,entrada,3.652,true,detalle)
    if(detalle){
      m.box(r-1.42,4.259,.067,1.004,.509,.158,marfil,M.marble)
      for(const [k,s] of ['PLAZA','SANTA RITA'].entries())
        letters(m,s,[r-1.42,4.363-.211*k,.155],[1,0],k?.928:.528,.181,gris)
    }
  }else{
    for(const s of lados){
      const u=s*w*.293
      vitrina(m,u,w*.287,false)
      toldo(m,u,w*.345,false,detalle)
    }
    const pie=cota(0)
    cuarterones(m,0,pie+.067,.084,1.904,2.68-pie,caoba,detalle)
  }
  if(detalle)for(const s of lados)m.box(x+s*(r-l)*.29,3.227,.326,1.467,.047,.142,0xffdb94,M.lamp)
}

function miradores(m,w,alto,detalle,largos,ocre){
  const vuelo=largos?3.339:2.683,saliente=ocre?.314:.528
  const fondo=ocre?0xe4b76f:salmon,borde=ocre?0xffe6bc:moldura
  m.box(0,(alto+3.954)/2,saliente/2,vuelo,alto-3.954,saliente,fondo)
  for(const [j,x] of (largos?[-5.756,-3.427,0,3.427,5.756]:[-w*.325,0,w*.325]).entries()){
    const z=x?0:saliente,d=x?1.176:vuelo-.726
    for(let k=0;k<2;k++){
      const h=5.346+2.748*k
      paño(m,x,h,z+.018,d+.22,1.833,borde)
      paño(m,x,h,z+.042,d,1.651,0x465964,M.window)
      if(!detalle)continue
      m.box(x,h-.844,z+.089,d+.306,.096,.223,borde,M.marble)
      const bajada=(j*3+k*2)%5*.256+.196
      paño(m,x,h+.827-bajada/2,z+.056,d,bajada,ocre?0xf9eed6:0x9e6d58,M.shutter,[0,0,d,bajada])
      m.box(x,h,z+.061,.063,1.66,.044,caoba,M.iroko)
      if(ocre)reja(m,x,h-.512,z+.19,d+.245,.556,gris)
      if(x===0)for(const s of lados)
        m.box(s*(vuelo/2+.011),h,saliente/2,.032,1.588,saliente*.687,0x4e5053,M.window)
    }
  }
  if(!ocre)for(const s of lados){
    const u=s*(w/2-.353)
    m.box(u,(alto+3.811)/2,.094,.582,alto-3.811,.254,borde)
    if(detalle)for(let i=0;i<13;i++)paño(m,u,4.176+i*.437,.229,.563,.024,0x805342)
    m.box(u,alto+.073,.036,.573,.184,.441,borde,M.marble)
    if(detalle){
      m.post(u,alto+.149,0,.143,.149,borde,M.marble,7,.084)
      m.ellipsoid(u,alto+.398,0,.137,.184,.137,piedra,M.marble,7,4)
    }
  }
  for(const [h,a] of [[3.916,.148],[alto-.194,.166],[alto,.07]]){
    m.box(0,h,.055,w+.079,a,.335,borde,M.marble)
    m.box(0,h,saliente,vuelo+.253,a,.382,borde,M.marble)
  }
}

// Se mantiene la huella catastral del juego. En la manzana esquemática
// los tres frentes están seguidos y el patio se reduce al fondo del bloque.
export function confiteria(m,b,city,detalle){
  const y=city.land.base(b.cx,b.cz)
  return volumen(m,b,city,salmon,({i,w,x:eje,z,yaw,base,wall})=>{
    wall()
    const cara=b.rita.indexOf(i)
    if(cara<0)return
    miradores(m,w,b.height,detalle,cara===1,false)
    // Los dos portales no están a la misma altura en Santos Zárate.
    if(cara!==0)despacho(m,w,detalle,cara===1,u=>city.land.base(...offset([eje,z],u,.173,yaw))-y)
    if(cara===2)return
    const l=-w/2,r=cara===0?w/2:-4.47,x=(l+r)/2
    paño(m,x,(3.687+base)/2,.074,r-l,3.957-base,0x733c32,M.brick)
    paño(m,x,1.63,.092,r-l-.341,2.76,0x606262,M.showcase,[.52,.514,.986,.992])
    m.box(x,3.227,.135,r-l,.562,.25,0x992d35,M.metal)
    letters(m,cara===0?'INSTITUTO DE BELLEZA':'BELLEZA',[x,3.23,.271],[1,0],r-l-.4,.319,marfil)
  })
}

export function casaCafe(m,b,city,detalle){
  return volumen(m,b,city,0xe4b76f,({i,w,base,wall})=>{
    wall()
    if(i!==b.cafeRita)return
    miradores(m,w,b.height,detalle,false,true)
    const x=-1.396
    m.box(x,3.52,.105,4.641,.605,.277,crema,M.marble)
    letters(m,'CAFÉ',[x,3.543,.256],[1,0],2.547,.416,miel)
    paño(m,x,(2.8+base)/2,.023,4.597,3.571-base,menta)
    paño(m,x,(3.062+base)/2,.069,3.939,2.831-base,0xa4a09a,M.grocers,[.35,.007,.863,.244])
    for(const s of lados)m.box(x+s*.747,1.554+base/2,.086,.085,2.914-base,.091,menta,M.metal)
    toldo(m,x,4.493,false,detalle)
    cuarterones(m,2.386,base+.052,.041,1.517,2.724-base,0x214942,detalle)
  })
}
