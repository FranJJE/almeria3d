import { M, tint } from './mesh.js'
import { offset, pose, TAU } from './math.js'
import { broadleaf, forecourt } from './forecourt.js'
import { frontage, prism } from './facade.js'
import { letters } from './lettering.js'
import { places } from './almeria.js'
import { dispenser } from './petrol.js'
import { directorioAlcampo, inicialAlcampo, nombreAlcampo } from './alcampo-rotulo.js'

import { mallOrigin as origin } from './mall-plan.js'
import { shoppingGallery } from './galerias.js'
import { parkingHall } from './parking-hall.js'
import { correderas, frenteCristal } from './puertas-mediterraneo.js'
import { paseoMediterraneo } from './paseos-comerciales.js'
const stone=0x9ca49a,dove=0xddd8c9,verdigris=0x79968c,jasper=0x627d73
const silver=0xc6cbca,ash=0x4d4d47,ivory=0xfff8ea,red=0xc72239,blue=0x1d4375
const entranceAngle=-.75466,entrance=[71.125,107.86]
const porch=(u,v)=>offset(entrance,u,v,entranceAngle)

function nameplate(m,h,w=21.14){
  const k=w/21.14
  m.box(0,h,-.072,w,.083,.177,ash,M.metal)
  for(let i=-6;i<=6;i++){
    m.box(w*i/13,h+.54*k,-.127,.074,2.053*k,.117,dove,M.metal)
  }
  m.box(0,h+.317,-.084,w,.117,.13,blue,M.metal)
  letters(m,'MEDITERRÁNEO',[0,h+1.316*k,.033],[1,0],w,2.482*k,blue,null,M.backlit)
  letters(m,'C E N T R O   C O M E R C I A L',[0,h-.619*k,.037],[1,0],w,1.083*k,ivory,null,M.backlit)
}

function department(m,span,top,depth=17.04){
  // Green marble panels, thin stainless joints and the separated upper sign.
  const n=Math.ceil(span/2.624)
  for(let i=0;i<n;i++){
    const u=((i+.5)/n-.5)*span
    m.box(u,top-depth*.5,.059,span/n-.021,depth,.138,tint(verdigris,.91+(i%7)*.016),M.marble)
    m.box(u-span/n*.5,top-depth*.5,.09,.019,depth,.117,jasper,M.metal)
  }
  for(const height of [.09,3.83,7.636,11.44,15.238]){
    if(height>depth)continue
    m.box(0,top-height,.152,span+.036,.123,.16,dove,M.metal)
  }
  if(span>16.6){
    m.at(pose(0,0,.36),()=>nameplate(m,top-.125,Math.min(span-1.446,21.14)))
  }
}

function lobby(m,header='MEDITERRÁNEO'){
  const bronze=0x887966
  for(const s of [-1,1]){
    m.box(s*6.867,4.459,.137,4.813,12.284,.455,jasper,M.marble)
    m.box(4.175*s,5.267,.236,.51,12.873,.746,ash,M.metal)
    for(const altura of [.64,2.733,4.829,6.927,9.023]){
      m.box(s*6.867,altura,.378,4.784,.029,.048,0x495b54,M.metal)
    }
    m.box(s*4.68,2.12,.412,.101,4.267,.101,bronze,M.metal)
    m.box(s*4.68,2.39,.485,.057,3.586,.096,0xffdda1,M.lamp)
    for(const k of [.046,4.46]){
      m.box((4.552+k)*s,4.395,.432,.042,10.484,.053,silver,M.metal)
    }
  }
  m.box(0,6.42,.121,8.48,7.62,.692,0x4e6766,M.window)
  m.box(0,4.944,.519,8.59,3.888,.237,0x494843,M.marble)
  for(let i=-2;i<=2;i++)m.box(i*1.72,4.956,.646,.022,3.668,.017,0x373a35,M.metal)
  letters(m,header,[0,5.368,.661],[1,0],8.072,1.219,0x251e15)
  m.box(0,3.00,.558,8.716,.169,.638,bronze,M.metal)
  m.box(0,3.081,.872,8.589,.046,.039,0xfad091,M.lamp)
  letters(m,header,[0,5.434,.715],[1,0],8.072,1.219,0xfff0bf,null,M.backlit)
  letters(m,'CENTRO COMERCIAL',[0,4.268,.715],[1,0],8.139,1.01,0xfff0bf,null,M.backlit)
  directorioAlcampo(m,-6.836,3.985,.433,4.059)
  for(let i=-3;i<=3;i++)m.box(i*1.243,8.925,.51,.051,3.96,.127,bronze,M.metal)
  m.at(pose(0,0,.49),()=>frenteCristal(m))
}
function canopy(m){
  // The roof is wider at the doors and has two chamfered corners over
  // the avenue. It rests on two cylindrical columns in front of the glazing.
  const shape=[[-9.217,-.569],[9.217,-.569],[9.217,8.486],[5.98,12.96],[-5.98,12.96],[-9.217,8.486]]
  prism(m,shape,9.926,10.556,stone,M.metal,0xd1d2c7,true)
  prism(m,shape,10.541,10.761,silver,M.metal,0xacb1ab)
  const wood=0x98351f
  m.box(0,9.677,5.422,12.837,.493,11.824,wood,M.iroko)
  for(let i=-5;i<=5;i++)m.box(i*1.185,9.417,5.421,.028,.125,11.809,0x6a2c20,M.metal)
  for(let j=0;j<=8;j++){
    m.box(0,9.427,j*1.34+.296,12.839,.115,.037,0x642e24,M.metal)
    for(let i=-4;i<=4;i+=2){
      m.post(i*1.184+.411,9.372,j*1.34+.913,.081,.094,ivory,M.lamp,7)
    }
  }
  for(const s of [-1,1]){
    m.post(s*6.095,-.808,8.211,10.766,.523,silver,M.metal,20)
    for(const [h,r,t,c] of [[-.236,.62,.472,ash],[.27,.558,.76,stone],[1.046,.538,.065,ash],[6.253,.532,1.73,ivory],[8.014,.626,.194,ash],[8.283,.602,.56,silver]]){
      m.post(s*6.095,h,8.211,t,r,c,c===ivory?M.lamp:M.metal,18)
    }
  }
}
function corner(site,north){
  const {m,p,h,prop}=site
  const [u,v]=north?[80.37,-49.02]:entrance
  const a=north?0:entranceAngle
  const local=(x,z)=>offset([u,v],x,z,a)
  const y=h(...local(0,4))
  m.at(pose(u,y,v,a),()=>{
    canopy(m)
    lobby(m)
    for(const s of [-1,1]){
      const coords=local(s*6.095,8.211)
      prop(...coords,.55,10.726)
      for(const [i,[x,z]] of [[7.088,1.931],[8.331,2.224],[7.993,3.776],[7.385,10.731]].entries()){
        const pt=local(x*s,z)
        const height=h(...pt)-y
        m.at(pose(x*s,height,z),()=>{
          if(i===1 || i===2)broadleaf(m,443+31*i+s,3.232+.729*i,0x4d4641)
          else yuca(m,1.04+.15*i,s)
        })
        prop(...pt,.377,1.261)
      }
    }
    for(const [i,dx] of [-7.64,7.64].entries()){
      const pt=local(dx,12.585)
      const dh=h(...pt)-y
      m.post(dx,dh-.197,12.585,12.21,.071,silver,M.metal)
      m.post(dx,dh-.155,12.585,1.328,.172,stone,M.metal)
      prop(...pt,.087,12.219)
      for(let j=0;j<7;j++){
        const d=(j+.5)/7
        m.box(dx-.332*Math.sin(d*Math.PI),dh+11.678-d*4.978,12.633,.995,.749,.077,i?blue:ivory,M.cloth)
      }
    }
  })
  const [x,z]=p(...local(0,.49))
  return {face:p(...local(0,2.569)),puerta:[x,y+site.y,z]}
}

function basementShell(site,points,faces,top,c,mat,roof){
  const {m,rect,city,y}=site
  const bottom=city.land.carPark.y-y+3.921
  prism(m,points,bottom,top,c,mat,roof,true)
  const wall=(p,q)=>{
    const u=(p[0]+q[0])*.5,v=(p[1]+q[1])*.5
    frontage(m,p,q,(w,a)=>{
      m.box(0,bottom-5.363,0,w,10.761,.178,c,mat)
      rect(u,v,w,.184,top+2.641,a)
    })
  }
  for(const s of faces)wall(points[s],points[(s+1)%points.length])
  return wall
}

function structure(site){
  const {m,volume,h}=site
  const plate=h(74,108)+13.322
  const south=[[-17.34,87.05],[55.13,85.72],[55.27,101.29],[63.23,101.29],[69.89,95.99],
    [75.42,101.64],[78.18,99.29],[79.24,100.23],[63.01,115.49],[55.41,115.46],[55.05,131.26],[-17.08,131.93]]
  const north=[[89.27,-49.14],[21.37,-48.3],[21.39,-78.82],[-1.23,-78.84],[-1.66,-123.42],[88.6,-124.58]]
  const main=[[-88.56,-32.44],[-56.76,-85.52],[-44.23,-86.03],[-43.86,-78.68],[21.39,-78.82],[21.37,-48.3],
    [69.37,-48.57],[71.12,85.34],[55.13,85.72],[-17.34,87.05],[-42.29,87.19],[-42.23,79.94],[-64.79,80],
    [-87.77,57.49],[-87.75,20.13],[-72.86,19.89],[-73.37,-25.07],[-88.31,-24.9]]
  const yard=[[-36.62,-78.88],[-37.29,-92.56],[-50.8,-92.27],[-50.84,-95.69],[-42.81,-109.27],[-37.45,-109.46],
    [-37.63,-117.65],[-34.72,-117.67],[-34.68,-123],[-1.66,-123.42],[-1.23,-78.84]]
  const edge=basementShell(site,main,[0,1,2,6,11,12,13,14,15,16,17],plate-.254,stone,M.plaster,0xcacdd0)
  edge(main[9],[-25.464,87.084])
  edge([-30.072,87.141],main[10])
  volume(yard,-2,plate-.36,silver,M.metal)
  const front=basementShell(site,south,[1,2,3,4,5,6,7,8,9,11],plate,jasper,M.marble,0xcbc7c1)
  front(south[10],[30.823,131.492])
  front([22.683,131.56],south[11])
  const high=h(77,-45)+13.031
  const northWall=basementShell(site,north,[2,3,4,5],high,stone,M.marble,0xafafab)
  northWall(north[0],main[6])
  m.box(42.85,high+.527,-81.739,38.621,3.321,39.111,dove,M.metal)
  for(const [i,j] of [[10,9],[11,10],[0,11],[2,1],[9,8]]){
    frontage(m,south[i],south[j],w=>department(m,w,plate,i===11?plate-3.904:17.04))
  }
  for(const [i,j] of [[0,5],[5,4]])frontage(m,north[i],north[j],w=>department(m,w,high))
  frontage(m,main[7],main[6],w=>{
    const n=28
    for(let i=0;i<n;i++){
      const u=(.5-(i+.5)/n)*w
      m.box(u,plate-7.63,.045,w/n-.053,14.379,.16,i%3===0?0xc7c9c6:0xd9d3c7,M.plaster)
      m.box(u+w/n*.5,plate-6.827,.134,.072,13.659,.219,ash,M.metal)
      m.box(u,plate-9.883,.179,w/n-.345,6.114,.114,0x385460,M.window)
      for(let j=-1;j<=1;j++){
        m.box(u+j*1.102,plate-9.883,.292,.081,6.112,.093,silver,M.metal)
        m.box(u,plate-9.883+j*1.891,.312,w/n-.253,.073,.088,silver,M.metal)
      }
    }
    for(let i=0;i<=6;i++)m.box(0,plate-i*.913-.318,.221,w,.111,.264,jasper,M.metal)
    for(const s of [-1,1]){
      m.at(pose(s*(w/2-14.79),0,.426),()=>nameplate(m,plate-.071,25.39))
      m.box(s*21.104,plate+1.051,.309,20.894,4.431,.161,dove,M.metal)
      nombreAlcampo(m,s*21.104,plate+1.139,.464,18.733)
    }
    m.box(0,plate+1.268,.309,121,.161,.129,ash,M.metal)
  })
  // Loading bays on the Austria side.
  frontage(m,main[16],main[15],w=>{
    for(let i=0;i<5;i++){
      const u=w*((i+.5)/5-.5)
      m.box(u,-.556,.138,6.05,10.725,.421,ash,M.metal)
      for(let j=-6;j<=6;j++)m.box(u,j*.604-.317,.36,5.545,.549,.117,silver,M.metal)
      m.box(u,4.472,.387,1.263,.568,.161,red,M.metal)
      letters(m,String(i+1),[u,4.473,.489],[1,0],1.23,.56,ivory)
    }
  })
  for(let i=0;i<56;i++){
    const u=(i%7)*9.416-33,v=Math.floor(i/7)*18.34-65
    m.box(u,plate-.051,v,2.17,.617,3.541,i%9?silver:stone,M.metal)
  }
  for(let j=0;j<12;j++){
    const v=j*12.229-38
    m.box(40.37,plate+.731,v,5.393,.554,11.541,0x608390,M.window)
    for(let i=-2;i<=2;i++)m.box(40.37+i*1.236,plate+1.058,v,.053,.147,11.619,dove,M.metal)
  }
  const norte=corner(site,true),sur=corner(site,false)
  return {face:sur.face,anclajes:[sur.puerta,norte.puerta]}
}

function visera(m){
  // El letrero sobresale en curva a ambos lados de la aguja.
  const arco=x=>2.071-.039*x*x
  for(let i=0;i<16;i++){
    const x=(i-8)*.608,u=x+.608
    const p=(a,y)=>[a,y,arco(a)]
    m.quad(p(x,26.219),p(u,26.219),p(u,26.977),p(x,26.977),ash,M.metal)
    m.quad([x,26.219,0],[u,26.219,0],p(u,26.219),p(x,26.219),silver,M.metal)
    m.quad(p(x,26.977),p(u,26.977),[u,26.977,0],[x,26.977,0],silver,M.metal)
    m.tube([x,26.191,0],p(x,26.191),.035,.035,ash,M.metal,4,false)
  }
  for(const s of [-1,1])m.box(s*4.864,26.601,.574,.073,.791,1.144,stone,M.metal)
  for(const [text,step,y,h] of [['MEDITERRÁNEO',.775,27.596,1.644],['CENTRO COMERCIAL',.572,26.599,.622]]){
    for(let i=0;i<text.length;i++){
      const x=(i-(text.length-1)/2)*step
      m.at(pose(x,y,arco(x)+.059,-Math.atan(.078*x)),()=>{
        if(h>1)m.box(0,-.076,-.084,.055,1.349,.187,ash,M.metal)
        letters(m,text[i],[0,0,0],[1,0],step,h,ivory,null,M.backlit)
      })
    }
  }
}

// La misma aguja con visera y dos caras en los dos planos.
export function torreAlcampo({m,at,rect},u,v,a){
  at(u,v,a,()=>{
    const w=3.203,h=27.044,t=34.659
    m.box(0,12.86,0,2*w,h+1.324,1.66,stone,M.metal)
    m.quad([-w,h,.83],[w,t,.83],[w,t,-.83],[-w,h,-.83],dove,M.metal)
    m.quad([w,h,.83],[w,h,-.83],[w,t,-.83],[w,t,.83],silver,M.metal)
    for(let i=0;i<16;i++)m.box(0,.808+i*1.638,0,2*w,.042,1.691,ash,M.metal)
    for(const s of [-1,1]){
      m.tri([-w,h,s*.83],[w,h,s*.83],[w,t,s*.83],stone,M.metal,[0,0,s])
      m.tube([-w,h,s*.831],[w,t,s*.831],.063,.063,silver,M.metal,6)
      m.post(w*s,-.424,0,(s<0?h:t)+.427,.163,ivory,M.metal,10)
      m.at(pose(0,0,0,s===1?0:Math.PI),()=>{
        for(const x of [-3.046,3.046]){
          m.box(x,13.319,.859,.234,26.673,.241,silver,M.metal)
          m.post(x,26.847,.859,2.1,.033,ash,M.metal,6)
        }
        for(let i=0;i<5;i++){
          for(const k of [-1,1])m.box(k*1.434,1.627+1.638*i,.86,2.788,1.559,.041,i%2?0x78918c:0x728981,M.window)
        }
        m.box(0,4.916,.892,.112,8.314,.071,ash,M.metal)
        visera(m)
        inicialAlcampo(m,0,23.108,1.004,4.971)
        for(const [y,nombre,fondo,color] of [[18.947,'MANGO',dove,ash],[16.399,'GUESS',ivory,ash],
          [13.879,'C&A',blue,ivory],[11.238,'GAME',0x71235f,ivory]]){
          // De noche se retroilumina la parte clara de cada cartel.
          m.box(0,y,.93,5.364,2.093,.165,fondo,color===ash?M.lamp:M.metal)
          letters(m,nombre,[0,y,1.027],[1,0],4.926,1.389,color,null,color===ash?M.decal:M.backlit)
        }
      })
    }
  })
  rect(u,v,6.687,1.847,34.659,a)
}

function serviceStation({m,at,rect,tree,city,p}){
  const roof=(u,v,w,d)=>{
    at(u,v,0,()=>{
      m.box(0,4.573,0,w,.581,d,ivory,M.metal)
      m.box(0,4.447,0,w+.123,.268,d+.123,0xf6c346,M.metal)
      m.box(0,4.918,0,w+.154,.644,d+.146,red,M.metal)
      for(const s of [-1,1]){
        letters(m,'ALCAMPO',[0,4.924,(d*.5+.092)*s],[s,0],5.192,.735,ivory,null,M.backlit)
        for(let i=-1;i<=1;i++)m.box(s*2.445,4.226,i*d*.316,1.229,.101,.48,ivory,M.lamp)
      }
    })
  }
  roof(57.417,178.693,8.251,27.461)
  roof(72.103,176.819,5.883,18)
  at(65.311,176.438,0,()=>m.box(0,4.796,0,9.277,.741,5.097,stone,M.metal))
  // Fuel islands are centred between the four through lanes, not over
  // the single way at the edge where vehicles return to the car park.
  for(const [i,v] of [168.569,175.812,182.473,188.906].entries()){
    const u=57.44
    if(city.net.surface(...p(u,v),.648))continue
    at(u,v,Math.PI*.5,()=>dispenser(m,i,red))
    rect(u,v,5.418,1.173,2.733)
  }
  at(72.077,176.007,0,()=>{
    m.box(0,.556,0,3.98,2.341,3.183,silver,M.metal)
    m.box(0,1.872,0,3.915,1.542,3.118,0x405d68,M.window)
    for(const s of [-1,1])for(const t of [-1,1]){
      m.box(1.909*s,1.83,1.548*t,.182,2.264,.19,ivory,M.metal)
      m.box(2.122*s,1.014,.465*t,.43,.115,1.234,silver,M.metal)
    }
    m.box(0,3.07,0,4.091,.936,3.312,red,M.metal)
    for(const s of [-1,1])letters(m,'CAJA',[0,3.072,1.677*s],[s,0],2.672,.704,ivory)
    for(const t of [-1,1])m.post(0,3.412,t*.926,.967,.152,silver,M.metal)
  })
  rect(72.077,176.007,4.241,3.507,3.609)
  tree(80.21,151.663,'palm',8.4)
  tree(80.21,157.468,'palm',9.3)
}

export function maceton(m,i){
  m.post(0,-.074,0,.739,.331,red,M.body,14,.483)
  m.post(0,.622,0,.103,.515,red,M.body,14)
  m.post(0,.717,0,.014,.468,0x56372b,M.dirt,12)
  m.post(0,.722,0,.833,.079,0x806344,M.bark,7,.051)
  m.ellipsoid(0,1.688,0,.613,.604,.57,0x43652d,M.grass,10,6)
  for(let j=0;j<7;j++){
    const a=TAU*(j+i*.38)/7
    m.ellipsoid(.316*Math.cos(a),1.576+.158*Math.sin(3*a),.317*Math.sin(a),.341,.364,.326,
      j%2?0x3c5a27:0x516f31,M.grass,6,4)
  }
}

// Las yucas de las puertas alternan con hojas anchas de estrelitzia.
// Cada copa nace en la punta de su tronco, a distinta altura.
export function yuca(m,h,s){
  m.post(0,-.254,0,.891,.318,0x3e3a37,M.plaster,12,.491)
  m.post(0,.622,0,.064,.502,0x2d2b29,M.metal,12)
  m.post(0,.666,0,.028,.442,0x573f2e,M.dirt,12)
  for(const [x,z,k] of [[-.26,.18,.569],[.296,.087,.982],[.012,-.279,1.561]]){
    const copa=[s*x,.646+k*h,z]
    m.tube([x*.196,.674,z*.209],copa,.093,.052,0x9a7850,M.bark,7)
    for(let i=0;i<27;i++){
      const a=i*2.3999,c=Math.cos(a),b=Math.sin(a)
      const r=.81-i*.025,alto=.151+i*.027
      const p=(u,v,t)=>[copa[0]+c*u-b*t,copa[1]+v,copa[2]+b*u+c*t]
      const punta=p(r,alto-.342*r,0)
      const hoja=tint(i%2?0x729148:0x5e8034,.83+(i%6)*.059)
      m.quad(copa,p(r*.613,alto*.723,.062),punta,p(r*.58,alto*.735,-.062),hoja,M.plaster,undefined,[-c*.53,.85,-b*.53])
    }
  }
}

// Bordillo de piedra y hojas de ave del paraíso alrededor de cada palmera.
// En la avenida se ve toda la hilera a la vez. Dos caras bastan por hoja.
function jardinera(m,i){
  m.post(0,-.211,0,.539,.623,dove,M.marble,12,.671)
  m.post(0,.312,0,.083,.695,ivory,M.marble,12)
  m.post(0,.386,0,.022,.608,0x795b43,M.dirt,12)
  for(let j=0;j<21;j++){
    const a=TAU*(j+i*.49)/21,c=Math.cos(a),s=Math.sin(a)
    const punto=(u,y,v)=>[u*c-v*s,y,u*s+v*c]
    const raiz=punto(.386,.392,0),punta=punto(.78+.18*Math.cos(4*a),.903+.277*Math.cos(9*a),.093)
    for(const k of [-1,1]){
      const borde=punto(.62,.742+.154*Math.cos(9*a),.143*k)
      m.tri(raiz,borde,punta,k===1?0x3e713a:0x295a2c,M.plaster,[-.69*c,.72,-.69*s])
    }
  }
}

function esplanade(site){
  const {m,at,prop,patch,bays,tree,rng}=site
  patch(81.227,30.991,25.774,140.942,0xcdc6b6,M.marble)
  patch(78.784,108.667,30.556,17.747,0xd1c9b9,M.marble)
  patch(75.011,120.4,23.12,6.145,0xd1c9b9,M.marble)
  patch(38.453,133.7,46.243,5.094,dove)
  for(const i of [73.666,83.477])patch(i,23.451,.833,126.533,0x546a66,M.marble,-.041)
  for(let i=0;i<15;i++){
    const v=-32.367+i*8.371
    const palma=tree(90.676,v,'palm',7.361+rng()*2.9)
    if(palma){
      palma.radius=.671
      at(90.676,v,0,()=>jardinera(m,i))
    }
    tree(92.772,v+2.036,'tree',5.938+rng()*.717)
    if(i%2===0)tree(90.56,v+3.89,'lamp',4.28)
    if(i<14){
      if(i%3===0)tree(82.598,v+4,'bench',.84,Math.PI/2)
      const u=i%2===0?82.239:74.84
      at(u,v,0,()=>maceton(m,i))
      prop(u,v,.477,2.246)
    }
  }
  for(const [u,v] of [[85.97,81.29],[85.94,101.69],[91.341,111.093],[71.286,124.283],[66.859,122.97],
    [63.568,128.035],[58.337,134.375],[42.176,134.617],[35.724,134.406]]){
    const palma=tree(u,v,'palm',8.103+rng()*3.04)
    if(!palma)continue
    palma.radius=1.31
    at(u,v,0,()=>{
      m.post(0,-.342,0,.642,1.391,dove,M.marble,20)
      m.post(0,.277,0,.119,1.407,ivory,M.marble,20)
      m.post(0,.372,0,.061,1.278,0x56372b,M.dirt,20)
    })
    for(let j=0;j<4;j++){
      const a=TAU*(j+.16)/4
      at(u+Math.cos(a)*.885,v+Math.sin(a)*.885,0,()=>{
        const altura=1.547+.723*rng()
        m.at(pose(0,.389,0),()=>broadleaf(m,j+1771,altura,null))
      })
    }
  }
  for(const [u,v] of [[-13.174,161.228],[-1.761,170.993],[13.162,182.261],[28.277,160.814],[43.539,187.088]]){
    tree(u,v,'lamp',7.292)
  }
  patch(13.584,170.919,59.265,47.644,0x9a9c9b,M.road,-.059,7.73)
  for(const [u,v,n] of [[-9.948,165.568,12],[-4.993,165.568,12],[4.842,171.313,18],[9.827,171.313,18],
    [19.995,170.047,17],[24.932,170.047,17],[34.91,171.313,18],[39.914,171.313,18]]){
    bays(u,v,Math.PI*.5,n,2.561,.707)
  }
  for(const [u,n] of [[-8.98,5],[6.867,5],[18.531,4]])bays(u,138.965,Math.PI,n)
  bays(61.649,150.655,0,11)
  for(const k of [-1,0,1])for(let i=0;i<8;i++){
    patch(10.464+15.613*k,143.592+i*.796,3.768,.36,ivory,M.stripe,.044)
  }
  torreAlcampo(site,85.147,155.926,-.309)
  serviceStation(site)
}

export function shoppingPark(world){
  forecourt(world,origin,site=>{
    const {city,p}=site,{face,anclajes}=structure(site)
    parkingHall(site)
    shoppingGallery(site,porch)
    correderas(world,anclajes)
    esplanade(site)
    const access=p(...porch(0,20.72))
    // El vial del porche permite continuar hacia la avenida. La visita al
    // aparcamiento empieza alineada con el carril azul de entrada al sótano.
    const Alcampo={description:'Torre y acceso desde la avenida',
      access:[1547.383,-1359.32],face:[1543.14,-1399.789],pitch:-.312}
    city.entrances.set(23,{...places[23],p:face,access,face,pitch:-.177,views:{Alcampo,...paseoMediterraneo(city,p)},
      carAccess:p(...porch(0,30.61)),parkingEntry:p(28.614,136.708),roadside:[...face,-.119]})
  },192,946)
}
