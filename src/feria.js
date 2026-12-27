import { atracciones } from './atracciones-feria.js'
import { explanada } from './accesos-feria.js'
import { callePuestos } from './calle-puestos.js'
import { escenario, escenarioFerial } from './escenario-ferial.js'
import { casetaMunicipal, laPita, montarCaseta } from './casetas-feria.js'
import { M, Mesh } from './mesh.js'
import { TAU, pose, offset, random, seedAt, inside, outOfView } from './math.js'
import { plant } from './landscape.js'
import { guirnalda } from './guirnalda.js'
import { bulbs } from './portada.js'
import { letters } from './lettering.js'

const white=0xfff4dd,cream=0xffd470,gold=0xf9aa22,ink=0x143046
const shades=[0xbc2437,0x0d8056,0xf67b20,0x196ab4,0xbe2265,0x1a958d]
const snacks=['CHURROS','PATATAS','TURRÓN','ALGODÓN','GOFRES','HELADOS']

// A mark on the ground, one support at each verge, then lanterns on a
// suspended cable. Adjacent runs alternate two sets of coloured paper.
function festoon(m,variant){
  const n=19
  for(const s of [-1,1]){
    m.post(s*6.461,-1.57,0,8.643,.092,0x31343b,M.metal,6)
    m.post(s*6.461,6.859,0,.252,.183,white,M.lamp,6)
  }
  const pt=i=>[(i/n-.5)*12.92,5.23+1.732*(i/n*2-1)**2,0]
  for(let i=0;i<n;i++){
    const a=pt(i),b=pt(i+1)
    m.quad(a,b,[b[0],b[1]+.045,0],[a[0],a[1]+.045,0],ink,M.metal)
    const [x,y,z]=pt(i+.5)
    const color=i%2?variant?0xff443d:0x78ded0:0xffdd9d
    m.loft([[y-.401,.095,.095,x,z],[y-.237,.187,.187,x,z],[y-.118,.171,.171,x,z],[y,.082,.082,x,z]],color,M.lamp,7)
    if(i%2===0)m.tri([a[0],a[1],0],[b[0],b[1],0],[x,y-.721,0],shades[i%5],M.cloth)
  }
}

// Counters, individual products, canvas awnings and a lit fascia. All the
// places serving food have their own lettering and a vendor behind the bar.
function stall(m,i){
  const c=shades[i]
  // El faldón llega al pavimento en la bajada de Nueva Andalucía.
  m.box(0,.081,0,6.42,2.041,4.35,c,M.metal)
  m.box(0,1.137,0,6.59,.131,4.61,white,M.metal)
  m.box(0,2.025,-2.131,6.397,1.714,.146,0xf3cb87,M.plaster)
  m.box(0,2.867,0,6.87,.203,4.89,white,M.metal)
  m.box(0,3.376,1.832,6.64,.832,.273,c,M.plaster)
  bulbs(m,0,3.771,1.991,6.592,.109,cream)
  bulbs(m,0,3.02,1.991,6.592,.112,white)
  letters(m,snacks[i],[0,3.401,1.99],[1,0],5.91,.866)
  for(const s of [-1,1]){
    m.post(3.127*s,1.176,2.037,1.827,.054,c,M.metal)
    m.post(3.127*s,1.17,-2.024,1.786,.118,c,M.metal,5)
    m.box(s*2.35,1.372,1.849,1.385,.37,.617,0xc0c9cc,M.metal)
    m.box(s*2.35,1.7,1.849,1.342,.307,.602,i%2?0xa9d3e2:0xff9446,M.glass)
    m.box(s*2.35,1.899,1.849,1.461,.091,.69,i%2===0&&s>0?cream:white,M.lamp)
  }
  for(let j=0;j<16;j++){
    const x=(j-8)*.438,b=x+.438,t=j%2?white:c
    m.quad([x,2.855,1.82],[b,2.855,1.82],[b,2.524,3.261],[x,2.524,3.261],t,M.cloth)
    m.quad([x,2.524,3.261],[b,2.524,3.261],[b,2.311,3.261],[x,2.311,3.261],t,M.cloth)
    m.tri([x,2.314,3.261],[b,2.314,3.261],[x+.219,2.22,3.261],t,M.cloth)
    m.box(x+.219,.518,2.179,.438,.89,.053,t,M.plaster)
    m.post((j-7.5)*.37,1.29,-1.744,.633,.13,j%3?cream:c,M.plaster,5,.084)
  }
  m.box(0,1.263,-1.735,6.02,.083,.392,ink,M.metal)
  m.box(0,2.705,1.706,6.133,.08,.134,white,M.lamp)
  for(let k=0;k<6;k++){
    const x=(k-2.5)*.432
    if(i===3||i===5){
      m.post(x,1.208,1.92,.291,.051,cream,M.plaster,5,.092)
      m.ellipsoid(x,1.624,1.92,.163,.186,.166,k%2?0xf9b4cf:0x84e1de,M.cloth,5,4)
    }else{
      m.box(x,1.268,1.94,.37,.128,.471,0xd99047,M.plaster)
      m.box(x,1.332,1.96,.29,.035,.43,k%2?0xecd26a:0xb15b30,M.plaster)
    }
  }
}

// Radial panels of alternating colours, scalloped valance and warm bulbs.
function canopy(m,y,r,h,top,c,n=32) {
  const pos=(i,t,v)=>[t*Math.cos(TAU*i/n),v,t*Math.sin(TAU*i/n)]
  for(let i=0;i<n;i++){
    const a=pos(i,r,y),b=pos(i+1,r,y)
    const col=i%2?white:c
    m.quad(a,b,pos(i+1,top,y+h),pos(i,top,y+h),col,M.cloth)
    m.quad(a,b,pos(i+1,r,y-.64),pos(i,r,y-.64),col,M.cloth)
    m.tri(pos(i,r,y-.64),pos(i+1,r,y-.64),pos(i+.5,r,y-.984),col,M.cloth)
    const angle=(i+.5)*TAU/n
    m.at(pose(0,0,0,Math.PI*.5+angle),()=>bulbs(m,0,y+.021,-r*Math.cos(Math.PI/n)-.04,r*TAU/n,.135,cream,.147))
  }
}

function circus(m){
  m.post(0,-1.318,0,7.672,25.705,0x263e77,M.cloth,40)
  canopy(m,6.182,26.26,4.163,13.38,0xc73134,40)
  canopy(m,10.313,13.49,8.35,1.58,0xb51e2d,40)
  m.post(0,18.55,0,.389,1.706,gold,M.metal,14)
  m.post(0,18.88,0,3.535,.168,white,M.metal,6)
  m.tri([0,22.386,0],[0,20.149,0],[4.769,21.682,0],0xea292d,M.cloth)
  for(const s of [-1,1]){
    m.post(s*6.278,-.573,26.483,8.168,.348,white,M.metal,8)
    m.ellipsoid(s*6.278,7.884,26.483,.578,.578,.578,cream,M.lamp,7,5)
    m.post(s*9.137,-.436,24.581,4.526,2.77,0xc9313d,M.plaster,12)
    m.post(s*9.137,4.051,24.581,3.69,3.106,cream,M.plaster,12,.306)
  }
  m.box(0,3.161,25.622,11.743,6.877,.821,ink,M.plaster)
  m.box(0,6.796,26.418,12.531,2.332,.68,0x9e252b,M.plaster)
  letters(m,'GRAN CIRCO',[0,6.755,26.793],[1,0],12.09,2.14)
  for(const y of [5.628,7.963])bulbs(m,0,y,26.82,12.61,.246,cream,.143)
}
function platform(m){
  m.post(0,-.483,0,.893,9.899,ink,M.metal,32)
  m.post(0,.381,0,.198,9.945,cream,M.lamp,32)
  m.post(0,.559,0,.112,9.853,0xc49769,M.iroko,32)
}
function chairs(m){
  canopy(m,10.107,6.758,2.152,1.426,0xe7414b)
  m.post(0,.633,0,11.718,1.437,0xe5514b,M.metal,12,1.65)
  for(let k=0;k<8;k++)m.post(0,1.288+k*1.229,0,.385,1.664,k%2?white:gold,M.lamp,12)
  m.post(0,12.35,0,1.36,.636,cream,M.lamp,9,.231)
  for(let i=0;i<16;i++){
    const c=shades[i%shades.length]
    m.at(pose(0,0,0,i*TAU/16),()=>{
      for(const s of [-1,1]){
        m.tube([5.36+s*.449,10.34,0],[9.25+s*.501,3.245,1.62],.031,.031,0x625f5a,M.metal,4,false)
      }
      m.box(9.25,3.264,1.62,1.138,.244,.77,c,M.metal)
      m.box(9.25,3.58,1.94,1.138,.742,.16,c,M.metal)
      m.box(9.25,3.716,1.26,1.031,.078,.064,white,M.metal)
      m.box(9.25,3.606,2.033,1.131,.144,.054,gold,M.lamp)
    })
  }
}
function carousel(m){
  canopy(m,6.046,9.185,3.17,.761,0x267d82)
  m.post(0,.67,0,8.67,2.575,0x9e262b,M.metal,16,1.117)
  m.ellipsoid(0,9.392,0,.51,.51,.51,cream,M.lamp,6,4)
  for(let i=0;i<16;i++){
    const c=shades[i%shades.length]
    m.at(pose(0,0,0,i*TAU/16),()=>{
      m.post(6.521,.716,0,5.63,.081,gold,M.metal,5)
      m.box(6.521,4.321,0,.197,.26,.273,cream,M.lamp)
      m.box(6.521,1.395,0,1.12,.941,1.642,c,M.metal)
      m.box(6.521,1.784,.757,1.142,1.272,.151,c,M.metal)
      m.box(6.521,1.843,-.254,1.07,.227,.867,white,M.cloth)
      for(const s of [-1,1]){
        m.box(6.521+s*.568,1.836,0,.079,.631,1.713,c,M.metal)
        m.box(6.521+s*.568,2.147,0,.079,.093,1.713,cream,M.lamp)
        for(const z of [-.57,.571])
          m.tube([6.521+s*.557,1.036,z],[6.521+s*.644,1.036,z],.314,.314,ink,M.rubber,7)
      }
    })
  }
}

// Reuse each stall / tent / attraction geometry throughout the site.
// Long rows are submitted only for the current view, with a shorter range
// for the costlier strings of paper lanterns.
export class Fairground {
  constructor(world){
    if(world)for(const _ of this.prepare(world)){}
  }
  *prepare(world){
    const {city,renderer}=world
    this.renderer=renderer
    this.objects=[]
    this.meshes=new Map()
    // La mota del Andarax se aproxima a la calle de los puestos por
    // el norte. Comprobar la huella entera, incluidos los vuelos.
    const cabe=(x,z,w,d,a)=>[-1,1].every(s=>[-1,1].every(t=>
      city.land.channel.edge(...offset([x,z],s*w/2,t*d/2,a))>.68))
    const fit=(x,z,w,d,a)=>cabe(x,z,w,d,a) && city.site(x,z,w,d,a,0)
    const solid=(x,z,w,d,a,h)=>{
      if(!fit(x,z,w,d,a))return false
      city.solid(x,z,w,d,a,h)
      return true
    }
    const add=(draw,x,z,yaw=0,index=0,far=374,speed=0,level=city.land.base(x,z))=>{
      const key=draw.name+index
      let mesh=this.meshes.get(key)
      if(!mesh){
        const m=new Mesh(512)
        draw(m,index)
        for(let i=19;i<m.n*28;i+=28)m.bytes[i]=126
        mesh=renderer.upload(m)
        this.meshes.set(key,mesh)
      }
      this.objects.push({mesh,x,y:level,z,yaw,model:pose(x,level,z,yaw),speed,far})
    }
    const stand=(x,z,yaw,i)=>{
      if(!cabe(x,z,7.1,6.56,yaw) || !solid(x,z,6.51,4.52,yaw,3.376))return
      const y=city.land.platform(x,z,3.31,2.32,yaw,2.52)
      add(stall,x,z,yaw,i,374,0,y)
      const [u,v]=offset([x,z],i%2?.661:-.311,.81,yaw)
      city.vendors.push({x:u,z:v,y:y+.227,yaw:yaw+Math.PI,style:1+(i+3)%7,phase:x%12,gait:0,speed:0})
    }
    const house=(x,z,yaw,i)=>{
      if(fit(x,z,24.474,29.24,yaw))montarCaseta(world,add,x,z,yaw,i)
    }
    const ride=(x,z,draw)=>{
      if(!cabe(x,z,21,21,0) || !solid(x,z,20.11,20.11,0,9.515))return
      const y=city.land.platform(x,z,10.481,10.481,0,4)
      add(platform,x,z,0,0,536,0,y)
      add(draw,x,z,0,0,536,draw===carousel?.41:.806,y)
    }
    const string=(x,z,a,j,draw=festoon)=>{
      const sides=[-1,1].map(s=>offset([x,z],s*6.461,0,a))
      if(sides.some(p=>city.collision(...p,.355) || city.net.surface(...p,.521)))return
      const y=city.land.base(x,z)
      if(sides.some(p=>Math.abs(city.land.base(...p)-y)>1.39))return
      for(const p of sides){
        city.prop('wall',...p,a,.156,draw===guirnalda?8.5:7.14)
        if(j%2===0)plant(city,...offset(p,0,2.138,a),'lamp',5.81,a)
      }
      add(draw,x,z,a,j%2,256)
    }
    const r=random(seedAt(2940,415))
    for(const s of [-1,1]){
      const a=s<0?0:Math.PI
      for(const x of [2911,2919,2927,2950,2958,2966,2974,2982,2990,2998,3006,3014,3022,3052,3060,3068,3076,3084,3092,3100]){
        stand(x,236+10.541*s,a,(Math.floor(x/8)+s+6)%6)
      }
      yield
      for(const x of [2949,2957,2965,2973,2981,2989,2997,3005,3013,3021]){
        stand(x,311+10.111*s,a,(Math.floor(x/8)+s+3)%6)
      }
      for(const z of [157,165,173,181,189,197,205,213,260,268,277,286,294,324,332,340,348,356,364,372,380]){
        const tipo=Math.floor(r()*6)
        if(city.survey && s>0 && z<218)continue
        stand(2938+s*10.214,z,s*TAU*.25,tipo)
      }
    }
    yield
    yield* callePuestos(world)
    if(!city.survey)for(let i=11;i<17;i++)string(2907+i*11.781,236,TAU*.25,i)
    // Mantener despejados los ejes de la portada y de la taquilla.
    if(city.survey){
      const luces=[274,290,306,322,338,352,375,391,407,423,439,454,474,490,506,522,535,555,571,587,603,619]
      for(const [i,z] of luces.entries())string(2938,z,0,i,guirnalda)
    }else{
      for(let i=0;i<33;i++)if(i!==7)string(2938,151+i*12.193,0,i)
    }
    for(let i=0;i<(city.survey?16:22);i++)if(i!==11)
      string(3036,152+i*12.193,0,i,!city.survey && i>13?guirnalda:festoon)
    for(let i=0;i<11;i++)string(2949+i*11.534,287,TAU*.25,i)
    for(const x of [2938,3036]){
      for(let j=0;j<21;j++)for(const s of [-1,1]){
        const v=392+20.55*j
        if(city.survey && x===3036 && v<636)continue
        if(city.solarFerial && inside(x+s*7.737,v,city.solarFerial))continue
        plant(city,x+s*7.737,v,'palm',6.85+r()*3.51)
        if(j%2===0 && !(city.solarFerial && inside(x+s*6.67,v+8.331,city.solarFerial)))
          plant(city,x+s*6.67,v+8.331,'lamp',6.39)
      }
    }
    yield
    if(solid(2984,185,53,55,0,10.451))add(circus,2984,185,0,0,825)
    const feria=city.solarFerial?[2958.54,720.47,0]:[2992,728.75,Math.PI]
    const {ancho,fondo,alto}=escenario
    const [u,v]=offset(feria,0,escenario.v,feria[2])
    if(solid(u,v,ancho,fondo,feria[2],alto)){
      const y=city.land.platform(u,v,ancho/2+.013,fondo/2+.018,feria[2],3.481)
      add(escenarioFerial,u,v,feria[2],0,721,0,y)
      if(city.solarFerial || city.map.source==='local')city.pistaFerial=feria
    }
    yield
    if(city.survey)ride(2993.5,193,chairs)
    else ride(3059,261,chairs)
    ride(2969,273,carousel)
    ride(3012,265,chairs)
    ride(2889,310,carousel)
    if(city.survey){
      ride(2992,387,chairs)
      ride(2965,398,carousel)
      ride(2964,435,chairs)
      ride(3017,389,carousel)
      ride(3010,433,chairs)
    }
    else ride(3086,369,chairs)
    ride(2973,369,carousel)
    yield
    yield* atracciones(world,solid)
    if(city.survey){
      // Los puestos de la zona infantil se abren al paseo bajo los arcos.
      for(const z of [390,398,406,414,422,430,438,446,475,483,491,499,507,515,523,531,
        554,562,570,578,586,594,602,610]){
        stand(2949.917,z,TAU*.25,Math.round(z/8)%6)
      }
      yield
      ride(2965,567,chairs)
      ride(2965,516,carousel)
    }
    const norte=[2883,188,2,0,[casetaMunicipal,laPita]]
    const filas=city.survey?[norte,[2883,154,2,Math.PI,[0,4]],[2948.7,136,3,TAU*.25,[2,0,4]],
        [3010,343,1,0,[3]],[3049,435,1,TAU*.25,[5]],
        [3069,486,1,TAU*.25,[1]],[3072,511.472,1,TAU*.25,[5]],
        [3072,564,3,TAU*.25,[3,1,5]],[3103,612,1,-TAU*.25,[3]],
        [3072,660,2,TAU*.25,[1,3]],[3107,660,2,TAU*.25,[5,3]],
        [3072,729,1,TAU*.25,[5]],[3107,729,1,TAU*.25,[1]]]:
      [norte,[2986,345,2,0,[5,3]],
        [2914,430,4,-TAU*.25],[2963,430,4,TAU*.25],
        [3010,430,4,-TAU*.25],[3062,430,4,TAU*.25],[2915,559,3,-TAU*.25],[2964,559,3,TAU*.25],
        [3009,559,3,-TAU*.25],[3062,559,3,TAU*.25],[2915,679,5,-TAU*.25],[3061,679,5,TAU*.25]]
    for(const [x,z,n,a,tipos] of filas){
      const inicio=Math.floor(r()*6)
      for(let j=0;j<n;j++){
        const [u,v]=offset([x,z],(a<0 || a===Math.PI?-1:1)*j*26.472,0,a)
        house(u,v,a,tipos?.[j]??(inicio+j)%6)
        yield
      }
    }
    explanada(world)
  }
  draw(list,{eye,time=0},dx,dz,cutoff){
    if(eye[0]<2020 || eye[0]>3890 || eye[2]<-710 || eye[2]>1690)return
    for(const o of this.objects){
      const x=o.x-eye[0],z=o.z-eye[2]
      const d=Math.hypot(x,z)
      if(d>o.far)continue
      const hidden=outOfView(x*dx+z*dz,d,cutoff,41)
      const cast=d<112
      if(hidden && !cast)continue
      const model=o.speed?pose(o.x,o.y,o.z,o.yaw+time*o.speed):o.model
      list.push({mesh:o.mesh,model,hidden,cast,far:o.far})
    }
  }
  dispose(){
    for(const mesh of this.meshes.values())this.renderer.free(mesh)
    this.meshes.clear()
  }
}
