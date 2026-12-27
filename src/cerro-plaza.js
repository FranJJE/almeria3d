import { M } from './mesh.js'
import { clamp, mix, pose, smooth } from './math.js'
import { paving, surface } from './suelo.js'
import { ambar, andén, baliza, estacion, gavion, hierro, luzDePaso, tramo, travertino } from './cerro-gaviones.js'

// La plaza de Ángela Fornovi remata en dos muros curvos. Los accesos
// laterales quedan abiertos al camino del cerro y a la senda. En el plano
// compacto hay que respetar además el cruce en diagonal hacia Jayrán.
export function plazaCerro(site,inicio,nivel){
  const {m,p,y,city,a}=site
  const real=city.survey,r=real?11.57:6.26,v0=real?32.8:12.58
  const calle=city.land.base(...(real?p(12.97,30.33):p(7.5,10.64)))+.078-y
  const frontal=v0+r
  function h(x,z){
    const t=smooth(inicio,v0,z)
    if(!real)return mix(nivel,calle,Math.max(t,smooth(4.683,6.09,Math.abs(x))))-.028*Math.max(0,z-v0)
    const centro=.513*(1-smooth(5.1,10.91,Math.abs(x)))
    return mix(nivel,calle+centro*(1-smooth(v0-1,frontal,z)),smooth(inicio,v0-2.67,z))
  }
  const perfil={...site,h,on:(x,z,d)=>[x,h(x,z)+d,z]}
  const corte=real?1.57:1.291
  const n=real?12:9,ang=Math.acos(corte/r)
  const curva=s=>Array.from({length:n+1},(_,i)=>[s*r*Math.cos(ang*i/n),v0+r*Math.sin(ang*i/n)])
  const camino=[[r,inicio],...curva(1),[corte,frontal],[-corte,frontal],...curva(-1).reverse(),[-r,inicio]]
  // El terreno anterior a las obras aflora en el centro de la explanada.
  // El pequeño desmonte acaba antes de la acera y de las salidas abiertas.
  if(real){
    const v=(inicio+v0+3)/2
    city.land.cajaEscalera(...p(0,v),18.6,v0+3-inicio,a,z=>y+h(10,v+z)-.37)
  }else{
    city.land.cajaEscalera(...p(-1.302,13.352),8.774,6.148,a,z=>y+h(0,z+13.352)-.312)
    city.land.solado(...p(0,14.22),12.512,8.726,a)
    const banco=city.objectAt(...p(-3.82,14.63),.18)
    if(banco?.type==='bench')banco.y=y+h(-3.82,14.63)
  }
  paving(perfil,camino,travertino,M.tile,0,3.376,[],1.337)
  surface(perfil,camino,0)
  for(const s of [-1,1]){
    const lado=curva(s)
    for(let i=1;i<=n;i++){
      const A=lado[i-1],B=lado[i]
      if(!real && s<0 && A[0]>-4.9)continue
      gavion(site,A,B,h(...A)+.651,h(...B)+.651,
        {d:.61,alto:real?5.42:1.507,rail:.381,red:true})
      if(i%3===2){
        const x=(A[0]+B[0])*.471,z=v0+((A[1]+B[1])*.5-v0)*.94
        baliza(site,x,z,h(x,z),s*(Math.PI/2+ang*(i-.5)/n))
      }
    }
    const x=s*r
    if(real){
      const A=[x,inicio],B=[x,v0],k=h(...B)
      // Murete hacia la Alcazaba. En la otra banda desemboca el coche.
      if(s<0)gavion(site,A,B,nivel+.681,k+.661,{alto:4.62,rail:.374,red:true})
      else m.quad([x,nivel-1.6,inicio],[x,k-1.6,v0],[x,k,v0],[x,nivel,inicio],0xe8c3a9,M.stone,[0,0,2,.61])
    }
  }
  estacion(site,0,inicio+.578,h(0,inicio+.578),'XV')
  return {cota:h(0,frontal),frontal,corte}
}

export function barandillaCentral(site,inicio,fin,nivel,r){
  const {city,m,p,y,a}=site
  const n=city.survey?4:1
  city.solid(...p(0,(inicio+fin)/2),.324,fin-inicio,a,1.015)
  for(let i=0;i<n;i++){
    const v=mix(inicio,fin,i/n)+.13,z=mix(inicio,fin,(i+1)/n)-.199
    const h=t=>nivel*(t-inicio)/(fin-inicio)
    for(const s of [-1,1]){
      const x=s*.127
      for(const k of [.674,1.055]){
        m.tube([x,h(v)+k,v],[x,h(z)+k,z],.032,.032,hierro,M.metal,8,false)
      }
      for(let j=0;j<=2;j++){
        const t=mix(v,z,j/2)
        m.box(x,h(t)+.542,t,.044,1.041,.051,hierro,M.metal,false)
        if(s<0){
          m.box(0,h(t)+.704,t,.296,.033,.036,hierro,M.metal)
          m.box(0,h(t)+.673,t,.239,.027,.037,ambar,M.lamp)
        }
      }
    }
    for(const t of [v,z])m.tube([-.127,h(t)+1.055,t],[.127,h(t)+1.055,t],.035,.035,hierro,M.metal,8)
    const q=(v+z)/2
    city.fixture(p(0,q),y+h(q)+.899,.39)
  }
  // Las luminarias miran hacia las huellas, sin puntos brillantes en
  // la línea de visión de quien sube desde la plaza.
  const first=m.n,[x,z]=p(0,0),ux=Math.cos(a),uz=Math.sin(a)
  tramo(site,0,inicio,fin,r,0,nivel,city.survey?34:7,{centro:true,rebajar:city.survey})
  luzDePaso(m,first,(u,h,v)=>{
    const dx=u-x,dz=v-z
    const luz=1-smooth(0,1.833,Math.abs(dx*ux+dz*uz))
    return luz*(.724+.257*Math.cos((dx*uz-dz*ux)*Math.PI))
  })
}

// En la ladera cada tiro desciende hacia el descansillo opuesto. La
// albardilla del muro exterior reproduce esa pendiente, formando la «Z»
// visible desde la plaza inferior. Las seis mesetas alojan los giros
// de la senda cartografiada, incluso en los tramos ligeramente oblicuos.
export function zigzag(site,{frontal,cota,corte}){
  const {m,p,y,a,city}=site
  const bordes=[48.13,50.84,53.647,55.901,58.773,61.135,64.68]
  const izq=-8.467,der=2.476,x0=-5.265,x1=-.562
  const ultima=65.61-y,n=bordes.length-1,desnivel=(cota-ultima)/n
  const muro=(A,B,h,k=h)=>gavion(site,A,B,h+.741,k+.741,
    {alto:5.22,d:.457,red:true,rail:.254})
  andén(site,-corte,corte,frontal,bordes[0],cota)
  for(const s of [-1,1])muro([s*corte,frontal-.17],[s*corte,bordes[0]],cota)
  muro([izq,bordes[0]],[-corte,bordes[0]],cota)
  muro([corte,bordes[0]],[der,bordes[0]],cota)
  const medio=(bordes[0]+bordes[n])/2
  city.land.cajaEscalera(...p((izq+der)/2,medio),der-izq,bordes[n]-bordes[0],a,
    z=>y+cota-1.992-(cota-ultima)*clamp((medio+z-bordes[0])/(bordes[n]-bordes[0]),0,1))
  for(let i=0;i<n;i++){
    const v=bordes[i],w=bordes[i+1],b=(v+w)/2,h=cota-i*desnivel,k=h-desnivel
    const signo=i%2?1:-1,l=signo<0?k:h,r=signo<0?h:k
    andén(site,izq,x0,v,w,l)
    andén(site,x1,der,v,w,r)
    const giro=-signo*Math.PI/2,mat=pose(0,0,b,giro)
    const f={...site,a:a+giro,p:(u,z)=>p(z*signo,b-u*signo)}
    m.at(mat,()=>tramo(f,0,signo<0?-x1:x0,signo<0?-x0:x1,(w-v)/2,h,k,9,{rebajar:false}))
    muro([izq,v],[izq,w],l)
    if(i<n-1)muro([der,v],[der,w],r)
    // Por el extremo bajo se gira. El extremo alto cierra el tiro
    // anterior contra el terraplén del siguiente.
    muro([x0,w],[x1,w],l,r)
    if(i===n-1 || signo>0)muro([izq,w],[x0,w],l)
    if(signo<0)muro([x1,w],[der,w],r)
    const u=signo<0?izq+.413:der-.413
    if(i<n-1)baliza(site,u,b,k,signo*Math.PI/2)
    if(i%2===0)estacion(site,izq+1.037,w,l,['XIV','XIII','XII'][i/2],Math.PI/2)
  }
  // El último muro retrocede para dejar salir por el centro de la última
  // meseta hacia el primer tramo recto y los parterres.
  muro([x1,bordes[n]],[.09,bordes[n]],ultima)
  return y+ultima
}
