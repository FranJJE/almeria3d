import { aEscala } from './fincas.js'
import { contorno, cuarterones, frente, paño, reja, volumen } from './levante-arquitectura.js'
import { connectStreet } from './paseos.js'
import { offset, pose } from './math.js'
import { M } from './mesh.js'
import { acceso, campanario, columna, cruz, farolDePared, fronton, oculo, tejado } from './portadas.js'

const cal=0xefe1ce,piedra=0xe0cdb3,sillar=0xd2bda6,amarillo=0xe5ac5c,ocre=0xc58a5f,hierro=0x393433
const soportes=[-4.393,-1.546,1.546,4.393],techo=5.82

// Las columnas exentas ocupan la línea de fachada. El portal está tres
// metros más adentro. El plano sencillo usa el mismo esquema a otra escala.
export function porticoPedro(city,b){
  const vista=city.vistasBarrio.get('Centro')?.get('SanPedro')
  if(vista){
    // La acera oeste enlaza con la parada. El tramo más cercano al
    // pilón queda aislado en el grafo peatonal de la plaza.
    connectStreet(city,vista,city.survey?[-117.44,13.26]:vista.access)
    vista.continueOnFoot=true
  }
  const {x,z,w,yaw}=frente(contorno(b),city.survey?25:1),s=w/13.33
  const p=(u,v)=>offset([x,z],u*s,v*s,yaw)
  b.clearance=techo*s
  b.passages=[{a:p(-3.092,-1.192),b:p(3.092,-1.192),width:2.077*s},
    {a:p(-3.679,.014),b:p(3.679,.014),width:1.184*s}]
  city.addCeiling(...p(0,-1.6),9.628*s,3.257*s,yaw,city.land.base(b.cx,b.cz)+b.clearance)
  city.addStep(...p(0,-1.41),9.628*s,3.42*s,yaw,city.land.base(x,z)+.034)
  if(city.survey)city.addStep(...p(3.117,.612),3.397*s,.625*s,yaw,city.land.base(x,z)-.089)
  for(const u of soportes)city.prop('wall',...p(u,-.19),0,.511*s,b.clearance)
}

function atrio(m,suelo,detalle){
  m.box(0,suelo-.178,-1.41,9.628,.356,3.42,sillar,M.marble)
  m.box(0,techo+.111,-1.63,9.91,.222,3.452,piedra,M.ashlar)
  m.box(0,2.553,-3.493,10.03,6.758,.321,piedra,M.ashlar)
  m.at(pose(0,suelo,-3.309),()=>{
    cuarterones(m,0,0,.041,2.746,3.762,0x56352a,detalle)
    for(const d of [-1,1]){
      m.box(1.548*d,1.897,.132,.344,3.796,.259,cal,M.ashlar)
      if(detalle)farolDePared(m,d*3.175,3.551,hierro)
    }
    m.box(0,3.88,.153,3.726,.283,.426,cal,M.marble)
    fronton(m,0,4.083,.165,3.606,.671,cal,piedra,detalle)
  })
  for(const d of [-1,1]){
    m.box(4.991*d,2.441,-1.669,.23,7.043,3.381,piedra,M.ashlar)
    const x=5.774*d
    m.box(x,2.938,.024,1.79,7.512,.289,cal,M.ashlar)
    if(detalle)for(let i=0;i<14;i++)m.box(x,.318+i*.461,.167,1.785,.028,.049,sillar,M.marble)
  }
  for(const x of soportes)columna(m,x,suelo,-.19,techo-suelo,.411,cal,detalle)
  m.box(0,6.21,.028,9.812,.78,.44,cal,M.ashlar)
  m.box(0,5.835,.042,10.021,.151,.647,piedra,M.marble)
  if(detalle)for(let i=-6;i<=6;i++)m.box(.72*i,6.403,.33,.298,.33,.404,cal,M.marble)
}

function cuerpo(m,detalle){
  for(const x of [-5.927,-4.839,-1.55,1.55,4.839,5.927]){
    m.box(x,10.587,.098,.518,7.486,.237,cal,M.ashlar)
    for(const y of [6.985,14.24])m.box(x,y,.147,.708,.239,.36,piedra,M.marble)
    if(detalle)for(const d of [-1,1]){
      m.ellipsoid(x+.244*d,14.067,.282,.127,.14,.088,sillar,M.marble,8,4)
      m.ellipsoid(x+.244*d,14.067,.337,.072,.077,.071,cal,M.marble,8,4)
    }
  }
  const alto=2.692
  paño(m,0,10.196,.08,1.808,alto,hierro)
  oculo(m,0,11.542,.082,.905,piedra,hierro,detalle,true)
  for(const s of [-1,1])m.box(1.036*s,10.196,.111,.256,alto,.219,piedra,M.marble)
  m.box(0,8.725,.191,2.467,.253,.57,sillar,M.marble)
  if(detalle){
    reja(m,0,10.196,.193,1.773,alto,0x705349)
    for(let i=0;i<9;i++)m.box(0,8.945+i*.313,.22,1.823,.033,.036,hierro,M.metal)
    for(let i=-1;i<=1;i++)m.box(i*.641,8.391,.153,.183,.454,.318,piedra,M.marble)
    m.box(0,12.611,.196,.221,.484,.237,cal,M.ashlar)
  }
  for(const y of [6.729,14.536,15.514]){
    m.box(0,y,.145,13.512,.268,.656,cal,M.marble)
    if(detalle)m.box(0,y-.182,.161,13.438,.096,.477,sillar,M.ashlar)
  }
  fronton(m,0,15.728,.36,13.722,2.373,cal,piedra,detalle)
  oculo(m,0,16.788,.383,.61,cal,0x342622,detalle)
  cruz(m,0,18.212,.372,1.478,cal)
}

function coronacion(m,detalle,real){
  for(const d of [-1,1]){
    const x=d*(real?8.735:4.554),z=real?(d<0?-3.41:-4.437):-4.192,w=real?4.314:3.708
    campanario(m,x,16.692,z,w,amarillo,detalle,'gemela')
    m.box(x,16.237,z,w,.988,w,piedra,M.ashlar)
    m.box(x,16.715,z,w+.285,.208,w+.285,cal,M.marble)
    paño(m,x,17.503,z+w/2+.033,w*.613,1.275,0xc28366)
    oculo(m,x,17.506,z+w/2+.059,.488,ocre,hierro,detalle)
    if(detalle){
      for(const s of [-1,1]){
        const u=x+s*(w/2-.224),v=z+w/2-.191
        m.box(u,17.464,v,.47,1.294,.456,cal,M.ashlar)
        m.post(u,18.211,v,.861,.193,cal,M.marble,7,.051)
      }
      for(let j=-2;j<=2;j++)m.post(x+.222*j,18.529,z+w/2,.447,.061,cal,M.marble,6)
      m.box(x,18.984,z+w/2,1.334,.097,.241,cal,M.marble)
    }
  }
  if(!real)return
  tejado(m,0,15.828,-17.01,12.433,33.781,2.909,detalle,0xbf7957)
  m.post(0,15.8,-31.711,3.712,6.383,piedra,M.ashlar,12)
  m.ellipsoid(0,19.46,-31.711,6.523,5.588,6.523,0x997d67,M.tile,16,8)
  m.post(0,24.66,-31.711,1.821,1.04,cal,M.marble,8)
  cruz(m,0,26.305,-31.711,1.521)
}

export function sanPedro(m,b,city,detalle,puerta,s){
  return volumen(m,b,city,piedra,({i,w,wall,base,low})=>{
    if(i===puerta){
      wall(-w/2,w/2,techo*s,b.height,cal,M.marble)
      for(const d of [-1,1])wall((d<0?-6.665:4.878)*s,(d<0?-4.878:6.665)*s,low,techo*s,cal,M.ashlar)
      aEscala(m,0,0,0,s,()=>{
        atrio(m,(base+.034)/s,detalle)
        if(city.survey)m.box(3.117,base/s-.222,.612,3.397,.266,.625,sillar,M.marble)
        cuerpo(m,detalle)
        coronacion(m,detalle,city.survey)
      })
      return
    }
    const torre=city.survey && (i===23 || i===27)
    wall(-w/2,w/2,low,b.height,torre?amarillo:ocre,M.plaster)
    if(w<2.8)return
    m.box(0,b.height-.068,.045,w,.211,.429,cal,M.marble)
    if(torre){
      for(const y of [6.849,15.246])m.box(0,y,.053,w,.324,.402,piedra,M.marble)
      oculo(m,0,5.173,.055,.474,piedra,hierro,detalle)
      paño(m,0,8.457,.042,1.698,2.768,piedra,M.ashlar)
      paño(m,0,8.819,.072,1.263,1.682,hierro)
      if(detalle){
        reja(m,0,8.819,.127,1.277,1.682)
        for(let k=0;k<15;k++)m.box(0,k+.343,.037,w,.053,.085,ocre,M.ashlar)
      }
    }else if(w>6)for(let k=0,n=Math.ceil(w/6);k<n;k++){
      const u=w*((k+.5)/n-.5)
      paño(m,u,b.height-4.033,.061,1.327,2.311,0x554339,M.window)
      oculo(m,u,b.height-2.878,.076,.664,piedra,0x554339,detalle,true)
      if(detalle)m.box(u,b.height-5.199,.129,1.94,.189,.281,piedra,M.marble)
    }
    if(city.survey && i===2){
      acceso(m,0,base,.083,1.544,3.673,cal,detalle)
      fronton(m,0,base+6.247,.139,5.12,1.256,cal,piedra,detalle)
    }
  })
}
