import { letters } from './lettering.js'
import { pose } from './math.js'
import { M } from './mesh.js'

// El rótulo de la ronda es de pletina, separado de las chapas. Cada
// letra sigue la orientación del paño curvo sobre el que está anclada.
const perfiles={
  M:[0,0,0,1,.5,.61,1,1,1,0],
  U:[0,1,0,.32,.067,.153,.232,.033,.5,0,.766,.033,.933,.153,1,.32,1,1],
  S:[.937,.821,.816,.959,.529,1,.225,.944,.059,.817,.076,.697,.212,.586,.76,.421,.931,.303,.952,.179,.769,.044,.482,0,.195,.037,.023,.163],
  E:[1,1,0,1,0,0,1,0,null,0,.522,.792,.522],
  O:Array.from({length:17},(_,j)=>[.5+.5*Math.cos(j*Math.PI/8),.5+.5*Math.sin(j*Math.PI/8)]).flat(),
  D:[0,0,0,1,.433,1,.73,.928,.944,.734,1,.5,.944,.266,.73,.072,.433,0,0,0],
  L:[0,1,0,0,.86,0],
  A:[0,0,.5,1,1,0,null,.163,.327,.837,.327],
  G:[.91,.775,.743,.932,.521,1,.289,.958,.119,.844,0,.635,0,.402,.094,.207,.28,.061,.502,0,.774,.064,1,.197,1,.459,.586,.459],
  I:[.5,0,.5,1],
  T:[0,1,1,1,null,.5,1,.5,0],
  R:[0,0,0,1,.492,1,.775,.956,.923,.852,.93,.707,.788,.574,.49,.517,0,.517,null,.474,.516,1,0]
}
const texto='MUSEO DE LA GUITARRA'

export function nombreMuseo(m,desde,hasta,longitud,alto){
  const paso=(longitud-12.98)/texto.length
  for(const [i,c] of [...texto].entries()){
    const s=4.34+(i+.5)*paso
    if(c===' ' || s<desde || s>=hasta)continue
    const centro=s-(desde+hasta)/2,ancho=paso*.67,h=.853
    // Dos espárragos por letra y canto estrecho. El relieve hace
    // legible el nombre incluso desde un extremo de la calle.
    const perfil=perfiles[c]
    let prev
    for(let j=0;j<perfil.length;){
      const u=perfil[j++]
      if(u==null){prev=null;continue}
      const x=centro+(u-.5)*ancho,y=alto+(perfil[j++]-.5)*h
      if(prev){
        const [a,b]=prev,dir=Math.atan2(y-b,x-a)
        m.at(pose((x+a)/2,(y+b)/2,.195,0,0,dir),()=>{
          m.box(0,0,0,Math.hypot(x-a,y-b)+.019,.044,.155,0x35231f,M.metal)
          m.box(0,0,.081,Math.hypot(x-a,y-b)+.018,.043,.012,0xaf8061,M.metal)
        })
      }
      if(j===2||j===perfil.length)m.box(x,y,.108,.037,.034,.065,0x271e19,M.metal)
      prev=[x,y]
    }
  }
}

const marfil=0xfff4db,marco=0x39271f
function cartel(m,x,y){
  m.box(x,y,.144,1.02,1.211,.098,marco,M.metal)
  m.box(x,y,.201,.962,1.138,.032,marfil,M.paint)
  m.box(x-.191,y,.225,.556,1.102,.018,0xa62921,M.paint)
  for(const [u,v,r] of [[-.242,.03,.107],[-.184,-.119,.158]]){
    m.tube([x+u,y+v,.235],[x+u,y+v,.246],r,r,0xf5c679,M.plaster,18)
  }
  m.at(pose(x-.26,y+.154,.247,0,0,.376),()=>m.box(0,0,0,.045,.597,.012,marco,M.paint))
  letters(m,'TORRES',[x-.191,y-.411,.238],[1,0],.517,.155,marfil)
  for(let i=0;i<13;i++)m.box(x+.277,y+.446-i*.063,.227,i%4?.289:.178,.013,.008,marco,M.metal)
}

export function portonMuseo(m,x,y,canto){
  const cristal=0x67414a
  m.at(pose(x,y,0),()=>{
    for(const s of [-1,1]){
      m.box(s*1.272,canto/2,-.55,.116,canto,1.32,marco,M.metal)
      m.box(s*1.208,1.302,-.571,.012,2.528,1.283,marfil,M.plaster)
      m.box(s*.599,1.315,-1.082,1.182,2.616,.062,cristal,M.glass)
      m.box(s*1.164,1.377,-1.028,.054,2.77,.062,marco,M.metal)
      m.box(s*.58,1.052,-1.038,1.157,.943,.021,0xd8bbb2,M.paint)
      m.box(s*.113,1.149,-.977,.027,.529,.052,0xbfb8ab,M.chrome)
      m.post(s*.812,canto-.081,.087,.032,.069,marfil,M.lamp,10)
    }
    m.box(0,canto-.057,-.534,2.553,.086,1.586,0x5b463e,M.metal)
    m.box(0,2.717,-1.079,2.39,.205,.211,marfil,M.metal)
    m.box(0,(canto+2.812)/2,-1.121,2.4,canto-2.812,.095,marco,M.metal)
    m.box(0,2.598,-.936,.143,.078,.079,0x151723,M.metal)
    m.box(0,.026,-.426,2.667,.076,1.436,0x857368,M.marble)
    letters(m,'ANTONIO DE TORRES',[0,1.231,-1.023],[1,0],2.116,.236,marco)
    letters(m,'ALMERÍA',[0,.803,-1.023],[1,0],1.037,.163,marco)
    // La puerta abatible exterior se recoge en el lateral derecho.
    m.at(pose(1.158,1.301,-.548,Math.PI/2),()=>{
      m.box(0,0,0,1.287,2.533,.049,marfil,M.paint)
      m.box(0,0,.031,1.132,2.391,.027,0xad1744,M.paint)
      for(const [v,r] of [[.042,.265],[-.346,.349]])
        m.tube([0,v,.049],[0,v,.056],r,r,0xf5c866,M.plaster,20)
      for(let j=0;j<6;j++)m.box((j-2.5)*.043,.28,.061,.008,1.321,.007,marfil,M.paint)
      letters(m,'LUTERÍA',[0,-.912,.054],[1,0],1.063,.249,marfil)
    })
    cartel(m,-2.015,1.508)
    m.box(1.948,1.656,.134,1.06,.642,.106,0x754836,M.metal)
    letters(m,'MUSEO DE LA',[1.947,1.788,.195],[1,0],.973,.142,marfil)
    letters(m,'GUITARRA',[1.947,1.571,.195],[1,0],.99,.177,marfil)
    for(let i=0;i<3;i++){
      const u=(i-1)*.349
      m.box(u,canto+.32,.106,.322,.316,.044,[0x303443,0x602332,0xe39c2a][i],M.paint)
      m.tube([u,canto+.378,.129],[u,canto+.378,.135],.064,.064,marfil,M.paint,6+i*3)
      m.box(u,canto+.251,.132,.212,.019,.011,marfil,M.paint)
    }
  })
}
