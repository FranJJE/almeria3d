import { M } from './mesh.js'
import { pose, TAU } from './math.js'
import { paño } from './levante-arquitectura.js'
import { columna, oculo } from './portadas.js'

const sillar=0xe6cbaa,piedra=0xc6a580,cal=0xf9eed6,madera=0x472e29,hierro=0x393336

// La puerta de los pies tiene dos perfiles distintos. El hueco de las
// hojas acaba en tres lóbulos, bajo el tímpano y sus arquivoltas ojivales.
function timpano(m,detalle){
  const n=detalle?12:6
  for(const s of [-1,1]){
    const ojiva=(i,r,z)=>{
      const a=i/n*Math.acos(.628/(1.942+r))
      return [s*((1.942+r)*Math.cos(a)-.628),4.346+(1.942+r)*Math.sin(a),z]
    }
    const lobulo=(i,r,z)=>{
      const a=i*Math.PI/n
      return i<n*.5?[s*(.621+(.693+r)*Math.cos(a)),4.347+(.693+r)*Math.sin(a),z]:
        [s*(.621+r)*Math.cos(a-Math.PI/2),5.04+.362*Math.sin(a-Math.PI/2)+r,z]
    }
    for(let i=0;i<n;i++){
      const abajo=lobulo(i,0,.219),fin=lobulo(i+1,0,.219)
      m.tri(abajo,fin,[0,4.341,.219],0x281e1c,M.iroko,[0,0,1])
      m.quad(abajo,fin,ojiva(i+1,0,.219),ojiva(i,0,.219),cal,M.ashlar,undefined,[0,0,1])
      m.quad(lobulo(i,0,.237),lobulo(i+1,0,.237),lobulo(i+1,.083,.285),lobulo(i,.083,.285),piedra,M.marble,undefined,[0,0,1])
      for(const [a,b,z,c] of [[0,.127,.256,piedra],[.127,.211,.292,sillar],[.211,.389,.266,piedra],[.389,.506,.334,sillar]]){
        const q=ojiva(i,a,.216),r=ojiva(i+1,a,.216)
        m.quad(q,r,ojiva(i+1,b,z),ojiva(i,b,z),c,M.marble,undefined,[0,0,1])
      }
    }
    if(!detalle)continue
    for(const k of [0,.83,1.66]){
      const x=s*(.334+.238*Math.sin(k)),y=5.728-.246*k
      m.ellipsoid(x,y,.23,.093,.132,.047,sillar,M.marble,6,3)
    }
  }
  if(detalle)m.post(0,5.484,.235,.427,.121,sillar,M.marble,7,.056)
}

function aplique(m,x){
  m.box(x,4.807,.125,.287,.683,.228,hierro,M.metal)
  for(const s of [-1,0,1]){
    const u=x+s*.357,y=s?5.096:5.461
    m.tube([x,4.592,.201],[u,4.762,.704],.036,.025,hierro,M.metal,5)
    m.post(u,4.74,.705,y-4.709,.035,hierro,M.metal,6)
    m.post(u,y,.705,.388,.096,0xffddb4,M.lamp,6,.151)
    m.post(u,y+.381,.705,.145,.205,hierro,M.metal,6,.036)
    m.post(u,y+.509,.705,.11,.041,hierro,M.metal,6,.019)
  }
}

export function portada(m,detalle){
  paño(m,0,3.291,.057,4.811,7.236,piedra,M.ashlar)
  for(const s of [-1,1]){
    const l=[s*2.091,6.612,.174],r=[0,8.096,.174]
    m.tri(l,r,[0,6.612,.174],sillar,M.ashlar,[0,0,1])
    m.tube(l,r,.145,.145,piedra,M.marble,6)
    m.box(s*2.303,6.618,.172,.729,.203,.423,piedra,M.marble)
    const u=s*.662
    paño(m,u,2.095,.203,1.29,4.506,madera,M.iroko)
    columna(m,2.098*s,.368,.166,6.183,.147,sillar,detalle)
    m.box(1.86*s,.284,.178,1.073,.767,.358,piedra,M.ashlar)
    if(!detalle)continue
    aplique(m,s*3.679)
    for(const x of [1.435,1.683])columna(m,s*x,.596,.234,3.743,.074,sillar,true)
    for(let j=0;j<4;j++)for(const d of [-1,1]){
      const x=u+.294*d,y=.692+j*.963
      m.box(x,y,.228,.492,.849,.049,0x2d201e,M.iroko)
      paño(m,x,y,.261,.393,.717,j===3?0x423e37:0x57352b,j===3?M.glass:M.iroko)
      if(j===3)for(let k=-1;k<=1;k++)paño(m,x,y+.174*k,.272,.397,.036,madera)
    }
    m.box(u,1.589,.28,.673,.506,.04,0x6f6256,M.metal)
    paño(m,u,1.589,.308,.593,.427,cal)
    for(let j=0;j<5;j++)paño(m,u,1.721-j*.065,.313,j?.369:.454,.019,hierro)
  }
  timpano(m,detalle)
  oculo(m,0,7.033,.221,.319,piedra,0x9f7959,detalle)
  if(detalle)for(let j=0;j<8;j++){
    const a=TAU*j/8
    m.tube([0,7.033,.252],[Math.cos(a)*.257,7.033+Math.sin(a)*.257,.252],.023,.043,sillar,M.marble,5)
  }
}

// Portada de Marín-Baldó, en el tercer tramo hacia el crucero. La jarra
// y las azucenas rematan el dintel sobre las dos hojas de cuarterones.
export function puertaOeste(m,base,detalle){
  m.at(pose(0,base,0),()=>{
    paño(m,0,2.278,.041,3.821,5.134,piedra,M.ashlar)
    paño(m,0,2.227,.079,2.823,4.871,0x261e1f)
    for(let k=0;k<3;k++){
      const w=2.958+k*.303
      m.box(0,4.753+k*.094,.118,w+.136,.123,.193+.055*k,k===1?piedra:cal,M.marble)
      for(const s of [-1,1])m.box(s*w/2,2.261,.119,.122,5.164,.196+.046*k,k===1?piedra:cal,M.marble)
    }
    for(const s of [-1,1]){
      const x=s*.698
      paño(m,x,2.211,.106,1.327,4.782,madera,M.iroko)
      if(detalle){
        for(const y of [1.873,3.456]){
          paño(m,x,y,.127,1.201,1.377,0x302320)
          for(const d of [-1,1])for(const k of [-1,1])paño(m,x+d*.398,y+k*.473,.146,.331,.337,0x704734,M.iroko)
          if(y<3)m.at(pose(x,y,.164,0,0,Math.PI*.25),()=>m.box(0,0,0,.581,.581,.063,0x825239,M.iroko))
          else for(const [w,h] of [[.815,.32],[.282,1.107]])m.box(x,y,.177,w,h,.076,0x764b39,M.iroko)
        }
        m.box(x,.639,.158,1.135,.866,.06,0x56372e,M.iroko)
        m.box(x,4.391,.158,1.135,.337,.06,0x56372e,M.iroko)
      }
      m.tube([0,5.135,.088],[s*.791,5.412,.088],.073,.091,sillar,M.marble,6)
      m.tube([s*.791,5.412,.088],[s*1.425,5.07,.088],.091,.066,sillar,M.marble,6)
    }
    m.post(0,4.98,.129,.358,.229,sillar,M.marble,8,.153)
    m.post(0,5.276,.129,.382,.318,cal,M.marble,8,.102)
    if(detalle)for(let k=-2;k<=2;k++){
      const y=6.126-.074*Math.abs(k)
      m.tube([0,5.548,.165],[k*.144,y,.165],.026,.061,piedra,M.marble,5)
      m.post(k*.144,y,.165,.149,.046,sillar,M.marble,5,.119)
    }
  })
}
