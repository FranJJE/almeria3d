import { M, tint } from './mesh.js'
import { pose } from './math.js'
import { volumen, paño, cuarterones, reja } from './levante-arquitectura.js'
import { aEscala } from './fincas.js'
import { arcoTorre, bajoCampanario, huecosTiendas, relieveSantiago, testero } from './portico-santiago.js'
import { acceso, campanario, columna, fronton, oculo, tejado } from './portadas.js'

const crema=0xf5dfbd,paja=0xe1bb90,sombra=0xa98868,arena=0xdeb281,tierra=0xc89971

function vano(m,x,y,w,h,detalle){
  paño(m,x,y,.067,w+.397,h+.416,crema,M.ashlar)
  paño(m,x,y,.082,w+.128,h+.173,sombra,M.marble)
  paño(m,x,y,.108,w,h,0x413935)
  if(detalle){
    m.box(x,y-h*.5-.056,.125,w+.391,.158,.311,paja,M.marble)
    reja(m,x,y,.123,w,h)
  }
}

function hornacina(m,x,y,z,detalle){
  m.box(x,y,z,2.833,3.54,.328,crema,M.ashlar)
  paño(m,x,y,z+.188,2.265,3.073,0x9c7450,M.ashlar)
  for(const s of [-1,1])columna(m,x+s*1.223,y-1.6,z+.261,3.316,.11,paja,detalle)
  // Figura en bajorrelieve sobre un pequeño pedestal.
  m.post(x,y-1.434,z+.369,.334,.606,crema,M.marble,8)
  m.post(x,y-1.106,z+.32,1.203,.538,paja,M.marble,8,.255)
  m.ellipsoid(x,y+.21,z+.351,.4,.553,.231,crema,M.marble,8,4)
  m.ellipsoid(x,y+.989,z+.327,.245,.321,.205,paja,M.marble,8,4)
  if(detalle){
    m.tube([x-.651,y+.61,z+.392],[x+.619,y-.12,z+.42],.105,.142,crema,M.marble,8)
    m.box(x,y+1.764,z+.148,3.307,.223,.638,paja,M.marble)
    m.box(x,y-1.776,z+.145,3.34,.232,.683,paja,M.marble)
  }
}

function cornisa(m,w,h,c,detalle){
  m.box(0,h-.379,.063,w,.653,.306,c,M.ashlar)
  m.box(0,h-.042,.068,w+.162,.221,.507,crema,M.marble)
  if(detalle){
    for(const v of [-1.093,-.766])m.box(0,h+v,.07,w,.143,.279,tint(c,.835),M.marble)
    const n=Math.floor(w/.452)
    for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),h-.246,.24,.199,.139,.114,paja,M.ashlar)
  }
}

// La portada de las Tiendas se lee en escorzo. Cada nivel del retablo
// sobresale un poco más que el anterior y la torre gira hacia Hernán Cortés.
function tiendas(m,detalle,real){
  m.box(0,5.291,.075,8.314,10.761,.218,tierra,M.ashlar)
  cuarterones(m,0,-.117,.197,3.421,5.281,0x56332a,detalle)
  for(const d of [-1,1]){
    m.box(d*1.939,2.669,.283,.381,5.592,.264,paja,M.ashlar)
    for(const x of [2.529,3.588]){
      columna(m,x*d,.156,.352,6.031,.252,paja,detalle)
      columna(m,x*d,6.68,.321,3.643,.216,paja,detalle)
      if(detalle)m.post(x*d,10.61,.344,.619,.228,crema,M.marble,8,.066)
    }
  }
  for(const v of [5.348,6.251,6.59,10.516])m.box(0,v,.286,v<6?4.472:8.766,.245,.643,paja,M.marble)
  m.box(0,8.558,.243,4.163,3.372,.202,sombra,M.ashlar)
  if(real && detalle)relieveSantiago(m)
  else hornacina(m,0,8.538,.373,detalle)
  fronton(m,0,10.834,.28,5.463,1.76,crema,tierra,detalle)
}

function torreSantiago(m,x,y,z,w,detalle){
  m.box(x,y+5.161,z,w,10.489,w,arena,M.ashlar)
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2
    m.at(pose(x,y,z,a),()=>m.at(pose(0,0,w/2),()=>{
      vano(m,0,2.119,.913,1.422,detalle)
      oculo(m,0,7.752,.059,.663,paja,0x3c3934,detalle)
      cornisa(m,w,4.836,arena,false)
      cornisa(m,w,10.32,arena,false)
    }))
  }
  campanario(m,x,y+10.244,z,w,arena,detalle,'cuadro')
}

export function santiago(m,b,city,detalle,puerta){
  const s=city.survey?1:b.height/14.24
  if(b.porticoSantiago)bajoCampanario(m,b,city,detalle)
  return volumen(m,b,city,arena,f=>{
    const {i,w,wall,base,low}=f
    const portico=b.porticoSantiago && i>=1 && i<=3
    if(portico)arcoTorre(m,b,f)
    else wall(-w/2,w/2,low,b.height,arena,M.ashlar)
    if(w>2.66 && !portico){
      m.box(0,b.height-.233,.019,w,.37,.377,paja,M.marble)
      paño(m,0,(low+1.317)*.5,.028,w,1.317-low,tierra,M.ashlar)
    }
    if(i===puerta){
      aEscala(m,0,base,0,s,()=>{
        tiendas(m,detalle,city.survey)
        if(city.survey)huecosTiendas(m,detalle)
      })
      if(city.survey){
        m.at(pose(0,b.height,-8.76,Math.PI*.5),()=>tejado(m,0,0,0,17.119,30.77,4.735,detalle))
      }else{
        aEscala(m,0,b.height,0,s,()=>{
          tejado(m,0,0,-5.725,12.987,11.426,3.249,detalle)
          torreSantiago(m,3.51,0,-6.855,4.991,detalle)
        })
      }
    }
    if(city.survey && i===2){
      cornisa(m,w,9.468,paja,false)
      if(!portico)acceso(m,0,base,.021,1.566,4.185,tierra,detalle)
      torreSantiago(m,0,b.height,-2.945,5.8,detalle)
    }
    if(city.survey && i===4)acceso(m,0,base,.034,1.28,3.882,paja,detalle)
    if(city.survey && i===15)testero(m,w,base,b.height,detalle)
  })
}
