import { M, UP } from './mesh.js'
import { clamp, distance, mix, offset, pose } from './math.js'
import { surface } from './suelo.js'
import { plant } from './landscape.js'
import { andén, baliza, estacion, gavion, hierro, tramo, travertino } from './cerro-gaviones.js'

// Debajo de los seis giros, los dos ejes de la trama antigua y los
// pasos de El Pósito no tienen la misma orientación que el monumento.
export const origen=[-362.71,-183.26],giro=-.5058381688
export const jardin=(u,v)=>offset(origen,u,v,giro)

export function pasamanos(s,u,z,v,y,h){
  const n=Math.ceil((v-z)/1.978),{m,city,p,a}=s
  city.solid(...p(u,(v+z)/2),.081,v-z,a,.968)
  m.tube([u,y+.966,z],[u,h+.966,v],.031,.031,hierro,M.metal,6)
  for(let i=0;i<=n;i++){
    const t=i/n
    m.box(u,mix(y,h,t)+.422,mix(z,v,t),.041,1.094,.043,hierro,M.metal,false)
  }
}

// Dos paños adyacentes comparten los extremos de la bisectriz. Así
// quedan macizos el quiebro del pavimento y sus muros laterales.
function andénEsquina(s,desde,hasta,y){
  const {m}=s
  const [A,B]=desde,C=[A[0],hasta],D=[B[0],hasta]
  const q=([x,z])=>[x,y,z]
  m.quad(q(C),q(D),q(B),q(A),travertino,M.tile,[0,0,(B[0]-A[0])/3,Math.abs(hasta-A[1])/3],UP)
  surface({...s,h:()=>y},[A,B,D,C],0)
}

function peldaños(s,a,b,l,r,opciones){
  const {m,city,y,p}=s
  const d=distance(a,b),top=a[2],bottom=b[2]
  const {luz,muros=true,gris=false,red=false,eje=false}=opciones
  const {pasos,nombre,primero,ultimo}=opciones
  const inicio=Math.max(Math.abs(l),primero||0)+.132,fin=d-Math.max(Math.abs(opciones.remate),ultimo||0)-.132
  const L=[[-r,-l],[r,l]],R=[[-r,d-opciones.remate],[r,d+opciones.remate]]
  const color=gris?0xb2bfd2:0xc89989
  const pared=(A,B,h,t=h)=>{
    if(!muros || distance(A,B)<.024)return
    gavion(s,A,B,h,t,{red:!!red,color,d:gris?.392:.473,alto:gris?3.877:3.116})
  }
  // Hundir sólo el ancho pisable. Cada descanso de esquina queda plano
  // y el perfil continúa hasta la primera y última ronda de huellas.
  const largo=Math.max(.15,fin-inicio)
  if(!opciones.sinRebaje)city.land.cajaEscalera(...p(0,d/2),r*2,d,s.a,
    v=>y+mix(top,bottom,clamp((d/2+v-inicio)/largo,0,1))-
      .446*(opciones.calle?clamp((d/2-v)/1.383,.109,1):1))
  andénEsquina(s,L,inicio,top)
  andénEsquina(s,R,fin,bottom)
  city.addStep(...p(0,inicio),r*2,.011,s.a,y+top)
  city.addStep(...p(0,fin),r*2,.011,s.a,y+bottom)
  const n=pasos?Math.ceil(pasos/(gris?5:7)):1
  for(let j=0;j<n;j++){
    const v=mix(inicio,fin,j/n),z=mix(inicio,fin,(j+1)/n)
    const alto=mix(top,bottom,j/n),bajo=mix(top,bottom,(j+1)/n)
    const corte=j+1<n && z-v>2?.534:0
    if(pasos){
      tramo(s,0,v,z-corte,r,alto,bajo,Math.round(pasos*(j+1)/n)-Math.round(pasos*j/n),{rebajar:false})
      if(corte)andén(s,-r,r,z-corte,z,bajo)
    }else{
      const k=Math.ceil((z-v)/2.813)
      for(let i=0;i<k;i++){
        const w=mix(v,z,i/k),t=mix(v,z,(i+1)/k),h=mix(alto,bajo,i/k),g=mix(alto,bajo,(i+1)/k)
        m.quad([-r,g,t],[r,g,t],[r,h,w],[-r,h,w],travertino,M.tile,[-r/3,w/3,r/3,t/3],UP)
      }
      city.addStep(...p(0,(v+z)/2),r*2,z-v+.008,s.a,y+alto,(x,b)=>clamp(.5+b/(z-v),0,1)*(bajo-alto))
    }
    for(const signo of [-1,1]){
      const x=r*signo,i=signo<0?0:1
      const A=j===0?[...L[i]]:[x,v],B=j===n-1?[...R[i]]:[x,z]
      if(opciones.entrada && A[1]<opciones.entrada)A[1]=opciones.entrada
      if(opciones.salida && B[1]>d-opciones.salida)B[1]=d-opciones.salida
      if(A[1]>=B[1])continue
      const k=pasos?.595:.682
      pared(A,B,k+alto,k+(pasos?alto:bajo))
    }
    if(luz){
      const signo=j%2?-1:1
      baliza(s,signo*(r-.384),z-.142,bajo,signo*Math.PI/2)
    }
    if(eje && z-v>2.171)pasamanos(s,.634,v+.14,z-corte-.14,alto,bajo)
  }
  if(nombre)estacion(s,-.311,inicio-.638,top,nombre)
}

export function sendero(site,r,puntos,opciones={}){
  const extremos=puntos.slice(1).map((b,i)=>{
    const a=puntos[i]
    return Math.atan2(a[0]-b[0],b[1]-a[1])
  })
  const {m,cerca}=site
  let l=0
  for(let i=0;i<extremos.length;i++){
    const A=puntos[i],B=puntos[i+1],angulo=extremos[i],mat=pose(A[0],0,A[1],angulo)
    const remate=i+1<extremos.length?r*Math.tan((extremos[i+1]-angulo)/2):0
    const s={...site,a:site.a+angulo,p:(x,z)=>site.p(...offset(A,x,z,angulo))}
    m.at(mat,()=>cerca.at(mat,()=>peldaños(s,A,B,l,r,{...opciones,remate,...A[3]})))
    l=-remate
  }
}

// Cotas en metros sobre el datum del mapa. El último descanso de la
// escalera revirada y el primero de esta bajada son una única superficie.
export function bajada(s,arranque){
  sendero(s,1.552,[
    [16.68,-41.28,arranque-.012,{pasos:26,primero:2.025,nombre:'XI'}],
    [25.8,-27.22,60.87,{pasos:12,nombre:'X',primero:1.074}],
    [25.52,-16.511,58.693,{pasos:11,eje:true}],
    [25.32,-5.412,56.775,{pasos:9,salida:1.75,ultimo:1.71}],
    [25.17,2.94,55.185,{pasos:12,entrada:1.75,primero:2.111,nombre:'IX'}],
    [24.85,16.85,53.113,{pasos:12}],
    [25.27,32.61,51.124,{pasos:7,nombre:'VIII',primero:1.28,salida:1.68,ultimo:1.32}],
    [28.93,37.84,49.92]
  ],{red:true,luz:true})
  sendero(s,1.188,[
    [2.77,-.172,56.94],[5.63,-.36,56.94],[5.68,2.53,56.94],[24.03,2.94,55.18]
  ],{luz:true})
  const fin=[35.989,1.483]
  sendero(s,1.347,[
    [26.432,2.77,55.171,{pasos:7,primero:1.027,ultimo:1.639,salida:1.75,calle:true}],
    [...fin,s.city.land.base(...s.p(...fin))+.083]
  ],{luz:true})
}

// El muro de los escalones que dan a El Pósito es gris, más estrecho
// y con cambios de nivel más frecuentes que los de la plaza superior.
export function posito(s){
  sendero(s,1.133,[
    [28.93,37.84,49.91,{nombre:'VII',primero:1.49,entrada:2.046}],
    [37.93,31.9,49.73,{pasos:3}],
    [39.65,34.17,49.175,{pasos:31,nombre:'VI',primero:1.34}],
    [29.01,57.68,43.68,{pasos:3}],
    [26.77,60.25,43.088,{pasos:4,muros:false}],
    [29.17,62.01,42.376]
  ],{luz:true})
  sendero(s,1.239,[
    [2.66,63.49,47.334,{pasos:24,nombre:'V',primero:1.388}],[23.64,63.71,43.116,{salida:2.03}],[26.77,60.25,43.089]
  ],{luz:true})
  const salida=31.693
  const terreno=s.city.land.base(...s.p(salida,59.648))
  sendero(s,1.029,[
    [29.17,62.01,42.367],[salida,59.648,terreno+.033]
  ],{muros:false,sinRebaje:true})
  sendero(s,1.098,[
    [29.17,62.01,42.348,{pasos:17,nombre:'IV',primero:1.22,entrada:1.16}],
    [20.129,74.035,39.449,{pasos:15,nombre:'III',primero:1.123}],
    [13.211,83.23,36.809,{pasos:14}],
    [8.19,89.89,34.343,{pasos:17,nombre:'II',primero:1.201}],
    [11.22,99.05,31.261,{pasos:14,eje:true,nombre:'I',primero:1.15,ultimo:1.782,salida:1.743,calle:true}],
    [2.79,102.122,28.882]
  ],{luz:true,red:true,gris:true})
  const pie=[5.252,104.175]
  sendero(s,1.116,[[2.85,102.1,28.864,{pasos:3}],[...pie,s.city.land.base(...s.p(...pie))+.058]],
    {muros:false,sinRebaje:true})
  const muro={d:.507,alto:3.47,red:true,color:0xb2bfd2}
  gavion(s,[1.36,101.825],[-4.25,102.983],31.062,30.177,muro)
  gavion(s,[1.36,101.825],[3.854,100.817],31.062,30.807,muro)
  plant(s.city,...s.p(-2.358,104.858),'tree',4.34)
}
