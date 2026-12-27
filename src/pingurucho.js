import { M } from './mesh.js'
import { LandmarkMesh } from './landmark-mesh.js'
import { offset, pose, TAU } from './math.js'
import { letters } from './lettering.js'

const blanco=0xfff8ea,macael=0xf5ebdf,gris=0xcfbfae,bronce=0x594e39,letra=0x525055
const escalones=[[3.106,1.16,.183],[2.852,1.06,.385]]

// Los dos peldaños bajos son cuadrados con las esquinas redondeadas.
// La basa superior se ochava para recibir las tres coronas en cada chaflán.
function losa(m,y,h,r,radio,c,n=1){
  const puntos=[]
  for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
    const a=TAU*j/(4*n)
    puntos.push(offset([0,0],r-radio+radio*Math.cos(a),r-radio+radio*Math.sin(a),i*TAU/4))
  }
  m.polygon(puntos,y+h,c,M.marble)
  let [u,v]=puntos.at(-1)
  for(const [x,z] of puntos){
    m.quad([x,y,z],[u,y,v],[u,y+h,v],[x,y+h,z],c,M.marble)
    u=x;v=z
  }
}

function pedestal(m,d){
  let base=-.058
  for(const [radio,esquina,h] of escalones){
    losa(m,base,h-base-.032,radio-.029,esquina,base<0?gris:macael,6)
    losa(m,h-.032,.032,radio,esquina,blanco,6)
    base=h
  }
  for(const [y,h,r,c] of [
    [.385,.712,1.767,macael],[1.095,.079,1.771,blanco],[1.17,.515,1.511,macael],
    [1.681,.092,1.494,gris],[1.77,.188,1.419,macael],[1.95,.067,1.485,blanco],
    [2.011,2.32,1.361,macael],[4.327,.074,1.454,gris],[4.4,.65,1.415,macael],
    [5.046,.147,1.486,gris],[5.19,.176,1.525,blanco],[5.365,.179,1.403,macael]
  ])losa(m,y,h,r,r*(y<1.17?.093:.402),c)
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*1.766,z=t*1.766
    for(const [y,a,b,h] of [
      [.385,.608,.608,.708],[1.093,.631,.631,.061],[1.15,.428,.375,.089],
      [1.234,.375,.327,.259],[1.49,.332,.218,.153],
      [1.643,.245,.21,.174],[1.816,.214,.366,.133],[1.947,.335,.335,.222],
      [2.168,.39,.39,.062],[2.23,.172,.07,.155]
    ])m.post(x,y,z,h,a,y===2.168?blanco:macael,M.marble,12,b)
  }
  for(let i=0;i<4;i++){
    const a=i*TAU/4
    d.at(pose(0,0,0,a),()=>placa(d,i))
    d.at(pose(0,0,0,a+TAU/8),()=>{
      for(const h of [2.443,3.171,3.899]){
        let p=[0,h+.17,1.565]
        for(let j=1;j<=10;j++){
          const ang=j*TAU/10
          const q=[Math.sin(ang)*.152,h+Math.cos(ang)*.17,1.565]
          d.tube(p,q,.038,.038,j%2?gris:blanco,M.marble,4,false)
          p=q
        }
      }
    })
  }
}

function placa(d,i){
  d.box(0,3.19,1.392,1.348,1.932,.081,blanco,M.marble)
  for(const s of [-1,1]){
    d.box(0,3.19+s*.899,1.439,1.24,.029,.03,gris,M.marble)
    d.box(s*.61,3.19,1.439,.029,1.774,.03,gris,M.marble)
    for(const h of [2.416,3.168,3.25,3.96])d.box(.542*s,h,1.442,.035,.035,.021,bronce,M.metal)
    d.box(0,4.736+s*.155,1.427,1.702,.043,.037,gris,M.marble)
  }
  const texto=(txt,h,t=.121)=>letters(d,txt,[0,h,1.453],[1,0],.988,t,letra)
  // Extractos de las placas, con el medallón en la cara del Pósito.
  if(i===1){
    d.tube([0,3.337,1.431],[0,3.337,1.486],.31,.31,bronce,M.metal,20)
    texto('1824',2.815,.188)
  }else if(i===2){
    texto('LOS MÁRTIRES',3.784)
    texto('DE LA LIBERTAD',3.628)
    texto('LOS COLORAOS',3.352,.135)
    texto('ALMERÍA',2.964,.145)
    texto('POR LA LIBERTAD',2.789)
    texto('24 DE AGOSTO DE 1988',2.529,.103)
  }else{
    texto('LOS MÁRTIRES',3.812)
    texto('DE LA LIBERTAD',3.677)
    for(let j=0;j<12;j++)for(const s of [-1,1]){
      d.box(s*.244,3.541-j*.092,1.44,.317+.029*((j+2*s)%4),.024,.014,gris,M.marble)
    }
  }
}

function columna(m,d){
  const aro=(y,h,r,c=blanco,r2=r)=>m.post(0,y,0,h,r,c,M.marble,24,r2)
  aro(5.526,.681,.977,macael,.704)
  aro(6.184,.112,.817,gris)
  aro(6.285,.26,.715,macael,.552)
  aro(6.531,.113,.637)
  aro(6.632,1.324,.535,macael,.493)
  aro(7.948,.081,.57,gris)
  aro(8.025,2.104,.51,blanco,.478)
  aro(10.115,.497,.496,macael,.566)
  aro(10.604,3.967,.497,blanco,.407)
  aro(14.554,.097,.512,gris)
  aro(14.641,.928,.466,macael,.797)
  aro(15.56,.122,.885)
  aro(15.664,.351,.538,macael,.321)
  aro(16.009,.095,.412,gris)
  m.ellipsoid(0,16.414,0,.409,.408,.409,bronce,M.metal,12,8)
  for(let i=0;i<16;i++){
    const a=i*TAU/16,c=Math.cos(a),s=Math.sin(a)
    d.tube([.49*c,10.605,.49*s],[.403*c,14.569,.403*s],.037,.027,0xe3d3c4,M.marble,5,false)
    d.tube([.527*c,6.638,.527*s],[.494*c,7.953,.494*s],.062,.037,blanco,M.marble,5,false)
    d.tube([.455*c,14.681,.455*s],[.771*c,15.269,.771*s],.083,.13,blanco,M.marble,5)
    const t=i%3===0?.424:i%3===1?-.394:.015,r=.871*Math.cos(t)
    m.tube([.344*c,16.414+.34*t,.344*s],[r*c,16.414+.868*t,r*s],.053,0,bronce,M.metal,4,false)
  }
  m.post(0,16.724,0,.576,.06,bronce,M.metal,6,0)
  for(let i=0;i<8;i++){
    const a=i*TAU/8
    d.at(pose(0,0,0,a),()=>{
      d.ellipsoid(0,15.38,.824,.154,.156,.174,blanco,M.marble,8,4)
      d.ellipsoid(0,15.383,.947,.073,.075,.061,gris,M.marble,6,3)
      const guirnalda=(r,h,caida,radio,c,ancho)=>{
        let p=[-ancho,h,r]
        for(let j=1;j<=6;j++){
          const u=j/3-1,q=[u*ancho,h-caida*(1-u*u),r+.049*(1-u*u)]
          d.tube(p,q,radio,radio,c,c===bronce?M.metal:M.marble,5,false)
          p=q
        }
      }
      guirnalda(.55,10.621,.298,.05,bronce,.23)
      guirnalda(i%2?1.612:1.425,4.83,.252,.038,gris,i%2?.39:.788)
      // Ganchos de bronce entre festones. Se recortan en la silueta.
      if(i%2===0){
        const brazo=[[0,10.381,.496],[0,10.542,.724],[0,10.854,.689],[0,10.89,.811]]
        for(let j=1;j<brazo.length;j++)d.tube(brazo[j-1],brazo[j],.063,.059,bronce,M.metal,5)
        d.ellipsoid(0,10.861,.828,.088,.089,.092,bronce,M.metal,6,3)
      }
    })
  }
}

export function coloraos({city,world,y,mon,lados}){
  const m=new LandmarkMesh(),d=new LandmarkMesh(),a=lados[1].a
  const base=pose(mon[0],y+.034,mon[1],a)
  m.at(base,()=>d.at(base,()=>{
    pedestal(m,d)
    columna(m,d)
  }))
  city.solid(...mon,4.747,4.747,a,5.417)
  city.solid(...mon,1.345,1.345,a,17.334)
  for(const [r,t,h] of escalones){
    const borde=u=>Math.max(0,Math.abs(u)-r+t)
    city.addStep(...mon,2*r,2*r,a,y+.034+h,(u,v)=>borde(u)**2+borde(v)**2<=t*t?0:null)
  }
  for(const s of [-1,1])city.fixture(offset(mon,0,2.735*s,a),y+.596,.417)
  world.attachLandmark(...mon,m,19,841,.61)
  world.attachLandmark(...mon,d,19,108,.47)
}
