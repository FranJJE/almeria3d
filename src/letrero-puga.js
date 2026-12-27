import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M } from './mesh.js'

// El letrero apaisado tiene una sola línea en cursiva y un escudo
// entre las palabras. Las coordenadas de los trazos son locales al rótulo.
const ovalo=[[.77,.61],[.66,.72],[.4,.74],[.213,.658],[.106,.478],[.079,.229],[.14,.082],[.28,.03],[.46,.059],[.628,.16],[.774,.365]]
const trazos={
  C:[[[.807,.617],[.907,.824],[.885,1.025],[.77,1.106],[.547,1.075],[.35,.956],[.16,.709],[.084,.387],[.108,.163],[.229,.043],[.421,.016],[.595,.087],[.754,.245]]],
  a:[ovalo,[[.796,.745],[.765,.429],[.761,.097],[.823,.039],[.99,.105]]],
  s:[[[.01,.22],[.129,.454],[.26,.604],[.584,.821],[.616,.733],[.469,.606],[.416,.51],[.646,.306],[.713,.214],[.664,.089],[.54,.034],[.353,.016],[.171,.064],[.09,.149],[.195,.214],[.322,.191]]],
  P:[[[.221,-.08],[.269,.287],[.249,.664],[.255,1.048]],[[.023,.829],[.094,.99],[.358,1.129],[.631,1.123],[.816,1.035],[.89,.86],[.845,.675],[.724,.53],[.554,.442],[.396,.418],[.109,.472]]],
  u:[[[.006,.611],[.174,.733],[.203,.603],[.149,.197],[.192,.076],[.293,.034],[.44,.076],[.72,.414],[.792,.757]],[[.801,.701],[.74,.178],[.77,.045],[.868,.049],[.994,.171]]],
  g:[ovalo,[[.811,.772],[.778,.533],[.737,.17],[.681,-.187],[.537,-.361],[.316,-.431],[.137,-.38],[.161,-.267],[.381,-.135],[.8,.044],[.995,.188]]]
}
const tinta=0x291e1a

function palabra(m,palabra,x,y){
  for(const [j,l] of [...palabra].entries()){
    const p=(u,v)=>[x+j*.784+.681*u+.111*v,y+v*.533,.202]
    for(const linea of trazos[l])for(let i=1;i<linea.length;i++){
      const a=p(...linea[i-1]),b=p(...linea[i])
      const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)
      const r=(.024+.018*Math.abs(dy/d))/d,t=.017/d
      const punta=(q,s,f)=>[q[0]+s*dy*r+f*dx*t,q[1]-s*dx*r+f*dy*t,q[2]]
      m.quad(punta(a,1,-1),punta(b,1,1),punta(b,-1,1),punta(a,-1,-1),tinta,M.plain)
    }
  }
}

export function letreroPuga(m,t,w,h,detalle){
  const y=h-.074
  m.box(0,y,.094,7.633,.984,.189,tinta,M.metal)
  paño(m,0,y,.196,7.549,.906,0xfffaeb,M.lamp)
  if(detalle){
    palabra(m,'Casa',-3.54,y-.275)
    palabra(m,'Puga',.564,y-.195)
    m.tube([0,y,.201],[0,y,.222],.334,.334,0xcca267,M.metal,14)
    m.tube([0,y,.225],[0,y,.234],.272,.272,0xfff5cc,M.marble,14)
    m.post(0,y-.167,.246,.352,.051,0x964732,M.plaster,7,.096)
    for(const s of [-1,1])for(let k=0;k<4;k++){
      const u=(.139-.01*k)*s,j=y-.202+.108*k
      m.tube([u,j,.245],[u+.099*s,j+.122,.245],.056,.016,0x54704f,M.plaster,5)
    }
    m.box(0,y+.178,.245,.144,.123,.064,0xc6653d,M.plaster)
  }else letters(m,'Casa Puga',[0,y,.203],[1,0],6.933,.851,tinta)
  return true
}
