import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'

// Interpretaciones a escala de vitrina. Se trabaja siempre dentro de la
// misma urna de 3,76 × 1,29 m, también para los cortes y las maquetas.
const hueso=0xefd6ad,cobre=0xb57b44,piedra=0xb59a78,hierro=0x444442,cal=0xedd8b6

function campo(m){
  m.box(0,.044,0,3.54,.103,1.126,0x93633f,M.dirt)
  for(let i=0;i<4;i++){
    const x=(i-1.5)*.873
    m.box(x,.116,0,.834,.053,1.035,i%2?0xb9844d:0xcfa075,M.dirt)
    m.post(x-.421,.105,-.473,.364,.019,hierro,M.metal,6)
    m.tube([x-.421,.418,-.475],[x+.451,.418,-.475],.008,.008,cal,M.plaster,4)
  }
  for(const z of [-.187,.235])for(const x of [-1.128,-.387,.718]){
    m.ellipsoid(x,.162,z,.217,.078,.147,piedra,M.rock,7,4)
  }
  // Regla bicolor sobre trípode, paletín y brocha de campo.
  for(let i=0;i<3;i++)m.tube([-.803,.934,.063],[-.803+.42*Math.cos(i*TAU/3),.119,.063+.438*Math.sin(i*TAU/3)],
    .035,.024,cobre,M.iroko,6)
  m.box(-.803,.936,.063,.247,.131,.253,hierro,M.metal)
  m.tube([-1.112,1.063,.078],[-.454,1.063,.078],.119,.102,0xcda34d,M.metal,11)
  m.tube([-.46,1.063,.078],[-.392,1.063,.078],.109,.109,0x29414a,M.glass,11)
  m.box(.255,.804,-.224,.134,1.422,.062,hueso)
  for(let j=0;j<7;j++)m.box(.255,.194+j*.2,-.186,.135,.098,.021,0xc85537)
  m.at(pose(1.171,.138,.23,.414),()=>{
    m.box(0,.084,.013,.644,.089,.073,cobre,M.iroko)
    m.box(-.331,.066,0,.152,.096,.298,hierro,M.metal)
    for(let i=0;i<8;i++)m.box(-.473,.066,(i-3.5)*.035,.162,.083,.027,0xe2bb77,M.iroko)
  })
  m.at(pose(.914,.156,-.177,-.117),()=>{
    m.tri([-.46,.035,0],[.073,.035,-.171],[.073,.035,.171],0x777677,M.metal,[0,1,0])
    m.box(.099,.106,0,.063,.154,.064,hierro,M.metal)
    m.box(.338,.194,0,.469,.087,.083,cobre,M.iroko)
  })
}

// Piedra de entrada al corredor de un sepulcro colectivo. Se recorta el
// orificio en las dos caras y se cierran las testas de la losa.
function umbral(m,x,z){
  const pt=(i,r,s)=>{
    const a=TAU*(i+.5)/24,u=Math.cos(a),v=Math.sin(a)
    const k=r||.533/Math.max(Math.abs(u),Math.abs(v))
    return [x+k*u,.587+k*v,z+s*.117]
  }
  for(let i=0;i<24;i++){
    const p=(j,r,s)=>pt(i+j,r,s)
    for(const s of [-1,1]){
      const c=tint(piedra,.931+.017*(i%5))
      m.quad(p(0,0,s),p(1,0,s),p(1,.32,s),p(0,.32,s),c,M.rock,undefined,[0,0,s])
    }
    for(const r of [0,.32])m.quad(p(0,r,1),p(0,r,-1),p(1,r,-1),p(1,r,1),0x876f56,M.rock)
  }
}

function sepulcro(m){
  m.box(0,.007,0,3.628,.119,1.153,0xb8905e,M.dirt)
  for(let i=0;i<17;i++){
    const a=TAU*(i+1.5)/19,x=1.05-.57*Math.sin(a),z=-.012+.463*Math.cos(a)
    m.at(pose(x,.044,z,-a),()=>{
      m.box(0,.175,0,.173,.298,.113,piedra,M.rock)
      m.box(0,.387,-.083,.169,.149,.153,hueso,M.rock)
      m.box(0,.507,-.184,.128,.097,.153,0xb39678,M.rock)
    })
  }
  for(const x of [-1.16,.045])umbral(m,x,x<0?.177:-.151)
  for(const x of [-1.16,.045,1.053])m.post(x,.068,-.079,.108,.107,0x9a6042,M.plaster,11,.082)
}

function poblado(m){
  m.box(0,.032,0,3.538,.099,1.154,0xbe914d,M.dirt)
  for(let i=0;i<5;i++){
    const x=(i-2)*.626,y=.217+.142*(2-Math.abs(i-2))
    m.ellipsoid(x,.107,0,.534,y,.515,0x94684a,M.rock,8,4)
    for(let j=0;j<2;j++){
      const h=y+j*.15,z=.283-.471*j
      m.box(x,h-.12,z,.629,.213,.448,piedra,M.ashlar)
      m.box(x,h+.065,z,.561,.198,.339,cal,M.ashlar)
      m.box(x,h+.176,z,.581,.049,.368,0xad6e42,M.iroko)
      m.box(x+.109,h+.051,z+.171,.088,.134,.015,0x452619)
      for(let k=0;k<4;k++)m.box(x-.399+k*.066,h-.126+k*.034,z+.182,.071,.047,.061,hueso,M.rock)
    }
  }
}

function bronces(m){
  m.box(0,.039,0,3.534,.123,1.109,0x403d3a,M.iroko)
  for(let i=0;i<4;i++){
    const x=i*.719-1.193,alto=i===1?1.242:.717,ancho=i===1?.103:.166
    m.at(pose(x,.153,-.066,0,0,.25-i*.188),()=>{
      const punta=[0,alto,.021],l=[-ancho,.14,0],r=[ancho,.14,0],v=[0,.14,.077]
      m.tri(l,v,punta,0xba8649,M.metal)
      m.tri(v,r,punta,0xd4aa6a,M.metal)
      m.post(0,-.076,0,.097,.022,hierro,M.metal,6)
      m.box(0,.069,0,ancho*1.26,.142,.077,0x745239,M.iroko)
      m.box(0,.138,0,ancho*2.35,.034,.101,0x807447,M.metal)
      for(const s of [-1,1])m.ellipsoid(ancho*s*.463,.211,.051,.019,.016,.018,cal,M.chrome,5,3)
    })
  }
  for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    const p=k=>[(j-1.5)*.656+.149*Math.cos(k*TAU/13),.128,.311+.149*Math.sin(k*TAU/13)]
    m.tube(p(i),p(i+1),.024,.024,0xefbc59,M.metal,5,false)
  }
}

// Los dos últimos expositores reúnen el comercio romano y Al-Mariyya
// en la galería de vuelta, sin añadir otra planta a la sala guardada.
function comercio(m){
  m.box(0,.024,0,3.55,.09,1.112,0xa48d6e,M.marble)
  for(const x of [-1.253,-.414]){
    const arcilla=x< -1?0xc47743:0xd19d73
    m.at(pose(x,.027,-.048),()=>{
      const perfil=[[.014,.055],[.245,.164],[.672,.313],[.88,.313],[1.046,.151],[1.36,.103],[1.398,.156],[1.441,.143],[1.44,.101]]
      m.loft(perfil.map(([y,r])=>[y,r,r]),arcilla,M.plaster,15)
      m.post(0,1.37,0,.021,.111,0x603322,M.plaster,11)
      for(const s of [-1,1]){
        m.tube([.121*s,1.328,0],[.281*s,1.288,0],.035,.036,arcilla,M.plaster,7)
        m.tube([.281*s,1.288,0],[.269*s,.939,0],.036,.025,arcilla,M.plaster,7)
      }
    })
  }
  m.at(pose(.978,.614,-.062,0,.497),()=>{
    m.box(0,0,0,1.504,1.062,.137,hierro,M.iroko)
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      const x=(i-2)*.278,y=(j-1)*.321,c=[0x6a8f74,0xcf934e,0x93a08a][(j+i)%3]
      m.ellipsoid(x,y,.069,.112,.112,.027,c,M.metal,11,5)
      m.ellipsoid(x,y,.094,.069,.054,.021,tint(c,.799),M.metal,8,4)
    }
  })
}

function azulejos(m){
  m.box(0,.021,0,3.56,.092,1.104,0xa6937e,M.marble)
  const l=.39
  m.at(pose(0,.735,-.113,0,.182),()=>{
    m.box(0,0,0,3.247,1.332,.184,hierro,M.iroko)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      const x=(i-3.5)*l,y=(j-1)*l
      m.box(x,y,.102,l-.008,l-.008,.079,(i+j)%2?0x236754:0x234d69,M.porcelain)
      for(let k=0;k<8;k++){
        const p=(u,r)=>[x+r*Math.cos(u*TAU/16),y+r*Math.sin(u*TAU/16),.147]
        for(const s of [-1,1])m.tri(p(k*2,.185),p(k*2+s,.096),[x,y,.147],cal,M.porcelain,[0,0,1])
      }
    }
  })
}

export function escenaVitrina(m,planta,tipo){
  const escena=!planta && tipo===5?[campo,'TRABAJO DE CAMPO']:
    planta===1 && tipo===3?[sepulcro,'CÍRCULO DE LA MUERTE']:
    planta===2 && tipo===7?[poblado,'FUENTE ÁLAMO']:
    planta===2 && tipo===8?[bronces,'METALURGIA']:
    planta===2 && tipo===9?[comercio,'ROMA']:
    planta===2 && tipo===10?[azulejos,'AL-MARIYYA']:null
  if(!escena)return
  m.at(pose(0,.876,0),()=>escena[0](m))
  return escena[1]
}
