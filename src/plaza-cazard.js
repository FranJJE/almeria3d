import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { plaza, visita } from './plazas.js'
import { paving, ribbon, surface } from './suelo.js'

const gris=0x343b40,vidrio=0x98b4b1,acero=0x657876,cal=0xf5ebd8
// Ejes de las juntas del suelo. La cuña está limitada por la Escuela
// al oeste, la trasera del Cervantes al este y el bordillo al sur.
const plan={real:[-14.5,328,-.146],borde:[[-2.12,-22.38],[10.11,-15.02],[9.53,16.97],
  [9.58,20.056],[-11.46,20.28],[-18.26,17.426],[-17.93,16.8]]}

function enlosado(site,borde){
  paving(site,borde,0xcbc2bb,M.paving,.021,5.844,[],1.597)
  surface(site,borde,.021)
  // Los paños de piedra rosada se separan con bandas de granito.
  const banda=(a,b,h)=>ribbon(site,[a,b],.329,0x8e8887,M.marble,h)
  for(let i=-3;i<=3;i++){
    const v=.728+i*5.024
    banda([-11.045-.402*v,v],[9.66-.018*v,v],.042)
  }
  for(const [u,a,b] of [[-13.627,6.573,18.915],[-8.603,-5.875,19.998],
    [-3.579,-18.241,19.997],[1.445,-19.94,19.962],[6.469,-16.945,19.912]])
    banda([u,a],[u,b],.057)
  ribbon(site,borde,.194,0xb6a69c,M.marble,.046,true,.002)
}

function farola({m,at,prop,city,p,h,y},u,v){
  at(u,v,0,()=>{
    m.post(0,-.076,0,1.027,.093,gris,M.metal,8,.084)
    m.post(0,.935,0,3.012,.065,gris,M.metal,8,.053)
    m.box(0,3.613,0,1.281,.071,.089,gris,M.metal)
    for(const s of [-1,1]){
      const x=.652*s
      m.ellipsoid(x,3.636,0,.319,.136,.312,gris,M.metal,8,4)
      m.post(x,3.536,0,.103,.313,gris,M.metal,10)
      m.post(x,3.509,0,.028,.254,0xffdb9c,M.lamp,10)
    }
  })
  prop(u,v,.097,3.953)
  city.fixture(p(u,v),y+h(u,v)+3.486,1.065)
}

// El pequeño ascensor se alza al norte del lucernario de la escalera.
// El acceso interactivo y el perfil inclinado pertenecen a los Refugios.
function ascensor({m,at,rect}){
  const u=5.164,v=4.919
  at(u,v,0,()=>{
    m.box(0,.091,0,1.798,.463,2.104,acero,M.metal)
    m.box(0,3.779,0,1.95,.098,2.224,acero,M.metal)
    m.box(0,3.843,0,1.871,.052,2.15,vidrio,M.glass)
    for(const s of [-1,1]){
      const x=s*.86
      m.box(x,1.414,0,.052,2.356,2.004,vidrio,M.glass)
      m.box(x,1.986,-.251,.071,3.51,.045,acero,M.metal)
      m.box(x,1.413,.573,.092,2.336,.086,acero,M.chrome)
      m.box(x,3.717,0,.099,.063,2.027,gris,M.metal)
      m.box(x,2.607,0,.094,.084,2.022,acero,M.metal)
      for(const z of [-1.004,1.004])m.box(x,1.826,z,.096,3.838,.102,acero,M.metal)
    }
    m.box(0,1.418,-1.013,1.687,2.392,.051,0x789794,M.glass)
    m.box(0,2.609,-1.021,1.773,.125,.089,acero,M.metal)
    m.box(0,3.644,.011,.907,.032,.157,0xffdb9c,M.lamp)
    m.box(0,2.421,1.072,1.741,.336,.155,0x886049,M.metal)
    letters(m,'REFUGIOS',[0,2.401,1.164],[1,0],1.223,.188,cal)
    for(const s of [-1,1]){
      m.box(s*.418,1.101,1.052,.834,2.367,.078,acero,M.metal)
      paño(m,s*.391,1.125,1.104,.707,2.18,0x537572,M.glass)
      m.box(s*.726,1.154,1.119,.032,2.231,.039,0xbfc4c1,M.chrome)
    }
    m.box(.813,1.124,1.106,.108,.223,.057,0xcac6b9,M.metal)
    m.box(.813,1.156,1.139,.043,.043,.021,0xf5c672,M.lamp)
  })
  rect(u,v,1.806,2.175,3.876)
}

function flores({m,at,prop,rng},u,v){
  // Jardinera vertical junto a la señal de los itinerarios peatonales.
  at(u,v,0,()=>{
    m.post(0,-.08,0,.238,.419,gris,M.metal,12)
    m.post(0,.11,0,2.171,.431,0x335731,M.grass,12,.344)
    for(let i=0;i<48;i++){
      const a=i*2.39996,r=.341+rng()*.048,h=.236+i*.043
      const x=r*Math.sin(a),z=r*Math.cos(a)
      m.ellipsoid(x,h,z,.122,.161,.123,tint(0x467433,.648+.493*rng()),M.grass,5,3)
      if(i%3!==1)m.ellipsoid(x*1.289,h+.058,z*1.289,.062,.047,.061,i%5?0xd04949:0xff9f86,M.plain,5,3)
    }
  })
  prop(u,v,.433,2.331)
}

function señales({m,at,prop},u,v){
  at(u,v,0,()=>{
    m.box(0,1.727,0,.117,3.599,.113,0x993334,M.metal)
    for(const [j,nombre] of ['Paseo de Almería','Teatro Cervantes','Virgen del Mar'].entries()){
      const y=3.302-.28*j,s=j===2?-1:1
      m.at(pose(s*.896,y,0,s<0?Math.PI:0),()=>{
        m.box(0,0,0,1.708,.24,.046,j?cal:0x933835,M.metal)
        const c=j?0x373a55:cal
        for(const lado of [-1,1]){
          letters(m,nombre,[-.096,0,.032*lado],[lado,0],1.306,.143,c)
          for(const k of [-1,1])m.tube([.63,.081*k,.032*lado],[.747,0,.032*lado],.018,.018,c,M.metal,4)
        }
      })
    }
  })
  prop(u,v,.103,3.546)
}

// Carteles azules del paso de General Tamayo, a la derecha de cada
// sentido de circulación. El del Instituto va pegado al bordillo.
function pasoPeatones({m,at,prop},u,v,giro){
  at(u,v,giro,()=>{
    m.post(0,-.106,-.047,2.638,.044,acero,M.metal,7)
    m.box(0,2.491,0,.678,.678,.038,cal,M.metal)
    m.box(0,2.491,-.021,.651,.651,.014,acero,M.metal)
    m.box(0,2.491,.022,.638,.638,.014,0x245798,M.plain)
    m.tri([-.294,2.236,.034],[.294,2.236,.034],[0,2.771,.034],cal,M.plain)
    for(let i=-2;i<=2;i++)m.box(i*.092,2.265,.042,.062,.032,.009,gris)
    m.ellipsoid(.031,2.583,.047,.034,.033,.019,gris,M.metal,6,4)
    const pie=(x,y)=>[x,2.49+y,.05]
    for(const [a,b,c,d] of [[.021,.049,-.018,-.073],[-.018,-.073,-.123,-.193],
      [-.018,-.073,.089,-.193],[-.057,.006,.105,-.051],[-.057,.008,-.099,-.078]])
      m.tube(pie(a,b),pie(c,d),.019,.019,gris,M.metal,5)
  })
  prop(u,v,.05,2.838)
}

function mobiliario(site){
  const {m,tree,at,prop}=site
  ascensor(site)
  for(const [u,v] of [[-8.459,10.789],[2.718,10.721],[-1.743,5.545],[3.349,-7.143],[2.152,-13.702]])
    farola(site,u,v)
  flores(site,-5.96,12.432)
  señales(site,-4.302,14.373)
  pasoPeatones(site,-5.614,20.697,-1.568)
  pasoPeatones(site,-9.78,26.345,1.574)
  for(const [u,v,yaw] of [[1.062,13.619,0],[3.711,-4.312,-1.569],[7.954,-9.455,-1.569],[-14.376,14.979,1.909]]){
    const banco=tree(u,v,'bench',.525,yaw)
    if(banco)banco.finish={family:'prefabricado',paint:0x8c8279}
  }
  // El paso frente a Martínez Campos queda libre entre los dos grupos.
  for(const u of [-15.413,-13.474,-11.535,-9.596,-4.448,-2.509,-.57,1.369,3.308,5.247,7.186,9.125]){
    const v=19.153+Math.min(0,(u+11.267)*.356)
    at(u,v,0,()=>{
      m.post(0,-.066,0,.756,.072,gris,M.metal,7,.103)
      m.post(0,.682,0,.066,.094,gris,M.metal,7,.082)
    })
    prop(u,v,.101,.758)
  }
}

export function* plazaCazard(world){
  const {city}=world
  const site=plaza(world,plan,(site,borde)=>{
    enlosado(site,borde)
    mobiliario(site)
  },33,257)
  yield
  city.net.assignCrossings([[-18.637,352.549],[-28.238,358.319]])
  visita(site,'Centro','PabloCazard','Plaza de Pablo Cazard',[6.074,.588],[-10.256,-2.282],-.199,11.38,
    ['Plaza Pablo Cazard','Pablo Cazard','Plaza Pablo Cazard 1'],[-12.573,351.696])
  yield
}
