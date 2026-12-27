import { M } from './mesh.js'
import { pose } from './math.js'
import { sheet } from './precinct.js'
import { letters } from './lettering.js'
import { walkLevel } from './suelo.js'

const piedra=0xceb79c,cal=0xf5e2c2,hierro=0x383432

function verja(m,d,x,y,w,h){
  sheet(m,x,y-.08,.012,w+.194,h+.184,piedra,M.marble)
  sheet(m,x,y,.037,w,h,0x382f2a,M.window)
  m.quad([x-w/2,y,.17],[x+w/2,y,.17],[x+w/2,y+h,.17],[x-w/2,y+h,.17],hierro,M.rail,[0,0,w,1])
  for(const t of [.09,.42,.71,.936])d.box(x,y+t*h,.179,w+.045,.035,.038,hierro,M.metal)
  m.box(x,y-.04,.103,w+.246,.154,.242,cal,M.marble)
}

function rotulo(m,x,y,linea){
  m.box(x,y,.062,.814,.442,.07,0xf7eede,M.marble)
  letters(m,'CALLE',[x,y+.081,.101],[1,0],.659,.142,0x354960)
  letters(m,linea,[x,y-.08,.101],[1,0],.724,.149,0x354960)
}

// Conservar el mobiliario del plano al ajustar las medianeras. Los
// índices de dibujo y de colisión deben apuntar a la misma posición.
export function recolocar(city,tipo,u,v,[x,z]){
  const obj=city.features.cell(u,v).find(o=>o.type===tipo && Math.hypot(o.x-u,o.z-v)<.254)
  if(!obj || city.collision(x,z,.367) || city.net.surface(x,z,.079,true))return
  const caja=()=>({x0:obj.x,z0:obj.z,x1:obj.x,z1:obj.z})
  city.features.remove(obj,caja())
  city.obstacles.remove(obj,caja(),obj.radius+4)
  Object.assign(obj,{x,z})
  city.features.insert(obj,caja())
  city.obstacles.insert(obj,caja(),obj.radius+4)
  return obj
}

// El árbol del extracto queda dentro del muro de Casa Prats. En la
// fotografía del acceso está dentro de un macetón bajo los balcones.
function jardinera(city,e,m,y){
  const u=56.988,v=-12.534
  const [x,z]=e.p(u,v)
  if(city.collision(x,z,.864))return
  const h=walkLevel(city,x,z)
  const arbol=recolocar(city,'tree',-299.74,14.75,[x,z])
  if(arbol)Object.assign(arbol,{y:h+.589,height:2.739,copa:'bola',anchoCopa:.726})
  m.box(u,h-y+.186,v,1.083,.836,1.061,0xf1e8dc,M.marble)
  m.floor(u,h-y+.614,v,1.008,.991,0x624434,M.dirt)
  for(const s of [-1,1])for(const t of [-1,1]){
    m.ellipsoid(u+.298*s,h-y+.64,v+.295*t,.334,.153,.296,0x6a7645,M.grass,5,3)
  }
  city.solid(x,z,1.083,1.061,e.a,.628)
}

export function patioPayan({city,y},e,m,d,balcon){
  for(const s of [-1,1]){
    const x=s>0?61.508:55.836,v=s>0?-10.775:-9.962
    const frente=pose(x,0,v,s*Math.PI/2)
    m.at(frente,()=>d.at(frente,()=>{
      const n=s>0?4:3
      for(let j=0;j<n;j++){
        const u=(j-(n-1)/2)*(s>0?3.017:3.298)
        const h=city.land.base(...e.p(x,v+s*u))-y
        if(s>0)verja(m,d,u,h+.526,1.513,3.376)
        else if(j===0){
          sheet(m,u,h,.02,1.788,3.189,0x998874,M.shutter)
          m.box(u,h+3.173,.096,2.139,.189,.281,piedra,M.marble)
        }
        for(const a of [4.276,8.107])balcon(m,u,a,1.365)
      }
      if(s>0)rotulo(d,-6.656,2.337,'PADRE PAYÁN')
      else m.box(5.306,4.27,.111,.101,13.338,.101,hierro,M.metal)
    }))
  }
  jardinera(city,e,m,y)
}

export function esquinaMariana({city,y},e,m,d,balcon){
  recolocar(city,'lamp',-265.21,-6.98,e.p(22.14,-16.014))
  const h=city.land.base(...e.p(3.37,-12.853))-y
  const frente=pose(3.361,0,-9.438,Math.PI/2)
  m.at(frente,()=>d.at(frente,()=>{
    for(const u of [-2.117,1.881]){
      for(const b of [4.653,8.145])balcon(m,u,b,1.382)
      m.box(u,3.043,.056,1.904,1.427,.197,piedra,M.marble)
      verja(m,d,u,2.481,1.676,1.154)
    }
    sheet(m,-2.496,h-.198,.019,1.89,3.178,0x614438,M.iroko)
    d.box(-2.409,h+1.521,.045,.072,3.05,.081,0x402c24,M.iroko)
    m.box(-2.496,h+3.002,.073,2.191,.191,.19,piedra,M.marble)
    m.box(-3.937,4.12,.121,.136,13.591,.147,0x9d4734,M.metal)
    rotulo(d,-3.499,h+3.617,'MARIANA')
    d.post(.527,h,.128,12.433,.062,0x9c6e4b,M.metal,6)
  }))
  // La ventana pequeña y el zócalo de piedra pertenecen al convento.
  m.at(pose(.181,0,-7.856,-Math.PI/2),()=>{
    for(const a of [1.961,5.496])sheet(m,0,a,.042,.486,.624,hierro,M.rail)
    m.box(0,.134,.078,8.872,.163,.161,piedra,M.marble)
    m.box(0,3.204,.078,8.764,.213,.228,cal,M.marble)
  })
}

// El frente antiguo de la plaza da paso al adarve de la ampliación.
// En la calle Juez el último tramo se abre al cielo entre dos testeros.
export function adarve({city,y},e,m,d,desde,hasta){
  const u=(desde+hasta)/2,w=hasta-desde
  city.addCeiling(...e.p(u,-5.921),w,8.314,e.a,y+3.516,true)
  m.box(u,8.209,-6.037,w,8.244,8.461,piedra,M.marble)
  for(let i=0;i<5;i++){
    const v=-2.914-i*.873
    d.box(u,3.951,v,w,.239,.278,cal,M.marble)
    if(i%2===0){
      d.box(desde+.151,3.223,v,.143,.178,.382,0xffe6c6,M.lamp)
      city.fixture(e.p(desde+.271,v),y+3.182,.341)
    }
  }
  for(const s of [-1,1]){
    const x=s>0?desde+.008:hasta-.008
    const lateral=pose(x,0,-8.411,-s*Math.PI/2)
    m.at(lateral,()=>d.at(lateral,()=>{
      sheet(m,0,-1.45,.017,13.053,4.157,0xdac6b1,M.marble)
      for(const h of [.129,1.919,2.733])sheet(d,0,h,.032,13.057,.029,0xa08c7d)
      if(s>0){
        sheet(m,-4.411,.014,.052,3.406,2.838,0x645343,M.glass)
        for(const t of [-1,1])d.box(-4.411+.078*t,1.261,.084,.029,.677,.079,hierro,M.metal)
      }else for(const v of [-1.76,.716,2.976]){
        sheet(m,v,1.938,.051,.873,.716,0xffe5b3,M.lamp)
      }
    }))
  }
  // Huecos cuadrados del archivo, dispersos en dos hileras en la cuesta.
  m.at(pose(hasta,0,-18.512,Math.PI),()=>{
    const w=23.963
    m.box(-w/2,12.214,.062,w,.212,.242,piedra,M.marble)
    sheet(m,-w/2,-1.141,0,w,13.268,0xeee2cf,M.marble)
    for(let i=0;i<9;i++)sheet(m,-w/2,.397+i*1.351,.014,w,.011,0xb7a58d)
    sheet(m,-2.613,-1.277,.044,4.957,3.542,0x54382b,M.iroko)
    m.box(-2.613,2.331,.211,5.251,.146,.436,piedra,M.marble)
    for(const x of [1.761,4.779,6.124,8.856,10.031,11.203,14.119,16.914,18.127,19.351,21.033,22.404]){
      for(const h of x<6?[4.727]:[2.103,4.727]){
        sheet(m,-x,h,.047,.641,.744,0xcabab0)
        sheet(m,-x,h+.044,.071,.545,.626,0x4a4741,M.glass)
      }
    }
  })
  m.at(pose((desde+21.106)/2,0,-15.193,Math.PI),()=>{
    const w=desde-21.106
    for(const h of [1.191,5.596,10.055,12.165])m.box(0,h,.089,w,.138,.198,piedra,M.marble)
    for(let j=-2;j<=2;j++){
      const x=j*3.097
      for(const h of [2.171,6.433]){
        sheet(m,x,h,.025,1.569,2.491,piedra)
        sheet(m,x,h+.078,.058,1.383,2.332,0x534e49,M.window)
        m.quad([x-.707,h,.088],[x+.707,h,.088],[x+.707,h+2.42,.088],[x-.707,h+2.42,.088],
          hierro,M.rail,[0,0,1.454,1])
        m.box(x,h-.026,.142,1.842,.157,.334,cal,M.marble)
      }
    }
  })
}
