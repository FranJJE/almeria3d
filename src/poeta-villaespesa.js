import { arcadeTop } from './architecture.js'
import { letters } from './lettering.js'
import { M } from './mesh.js'
import { pose } from './math.js'
import { balaustrada } from './paseo-historico.js'
import { postal } from './postales.js'
import { panel } from './viviendas.js'

const arenisca=0xd8bc94,moldura=0xe6ccaa,cal=0xf5ebd8,piedra=0xb69b77
const metal=0x332f2c,bronce=0x997b56,cristal=0x38474c,caoba=0x4c372e

// Las dos filas de huecos enrejados corresponden a la planta de piedra.
// En la planta blanca las jambas sobresalen hasta la cornisa corrida.
function huecos(m,x,puerta){
  if(puerta){
    m.box(x,1.321,.064,1.63,3.98,.108,caoba,M.iroko)
    m.box(x,1.713,.126,.041,3.151,.054,metal,M.metal)
    for(const s of [-1,1]){
      for(const h of [.84,2.38])panel(m,x+s*.403,h-.654,.132,.649,1.31,0x382921,M.iroko)
      m.post(x+s*.11,1.12,.182,.34,.024,bronce,M.metal,6)
    }
    m.box(x,3.35,.116,1.97,.145,.27,moldura,M.plaster)
  }else{
    panel(m,x,.866,.068,1.064,2.314,caoba,M.glass)
    panel(m,x,.866,.089,1.064,2.314,metal,M.rail,[0,0,1.163,1.43])
    m.box(x,.798,.094,1.172,.138,.216,moldura,M.marble)
  }
  panel(m,x,4.163,.057,1.06,1.76,cristal,M.glass)
  panel(m,x,4.163,.08,1.06,1.76,metal,M.rail,[0,0,1.12,1])
  m.box(x,4.08,.111,1.126,.128,.244,moldura,M.marble)
  panel(m,x,7.357,.052,1.432,2.853,cristal,M.glass)
  for(const s of [-1,1])m.box(x+.795*s,8.758,.095,.173,3.124,.277,arenisca,M.plaster)
  for(const u of [-.61,0,.61])m.box(x+u,8.784,.111,.066,2.84,.113,caoba,M.iroko)
  m.box(x,9.34,.116,1.381,.074,.115,caoba,M.iroko)
  for(const [h,w,d] of [[7.294,1.873,.292],[10.194,1.81,.271],[10.536,2.141,.387],[10.688,2.283,.521]])
    m.box(x,h,d*.398,w,.157,d,arenisca,M.plaster)
  m.box(x,10.334,.115,1.957,.239,.236,piedra,M.plaster)
  m.box(x,7.817,.186,1.414,1.021,.067,metal,M.rail)
}

function cartel(m,x,z,c,titulo){
  m.box(x,2.015,z,1.163,1.982,.123,metal,M.metal)
  panel(m,x,1.094,z+.069,1.029,1.843,c,M.plaster)
  letters(m,titulo,[x,2.743,z+.081],[1,0],.965,.211,cal,null,M.backlit)
  // El telón y los focos de la cartelera se ven desde la calle.
  m.tube([x,2.079,z+.071],[x,2.079,z+.089],.319,.319,0xe9a657,M.plaster,14)
  for(const s of [-1,1]){
    m.tri([x+s*.467,2.58,z+.093],[x+s*.366,1.567,z+.093],[x,2.132,z+.093],0xac3930,M.plaster)
    m.box(x,1.358+s*.083,z+.09,.764,.046,.018,cal,M.plaster)
  }
}

// El retorno del Círculo lleva un balcón corto sobre el velador y
// la cartelera mirando al Paseo, junto al acceso de Poeta Villaespesa.
export function rincon(m,w,cartelera){
  const arena=0xc6a076
  panel(m,0,-.565,.067,w+.123,6.59,arenisca,M.ashlar,[0,0,w/4.7,1.472])
  panel(m,0,6.021,.096,w+.124,5.631,cal,M.plaster)
  for(const [h,d] of [[.132,.229],[5.864,.245],[6.084,.352],[6.269,.574],[10.825,.353],[11.036,.55],[11.377,.65],[11.714,.854]]){
    m.box(0,h,d*.295,w+d*.655,.203,d,h>6&&h<10?moldura:arena,M.marble)
  }
  for(const s of [-1,1]){
    const x=s*(w/2-.117)
    m.box(x,8.589,.095,.339,4.619,.314,arenisca,M.plaster)
    for(let i=0;i<5;i++)m.box(x,6.61+i*.906,.107,.416,.435,.352,arenisca,M.plaster)
  }
  const n=Math.floor(w/.329)
  for(let i=0;i<n;i++)m.box(w*((i+.5)/n-.5),11.211,.299,.127,.225,.148,arenisca,M.marble)
  if(cartelera){
    m.box(0,3.2,.117,3.933,2.507,.136,metal,M.metal)
    postal(m,1,0,3.388,.207,3.502)
    letters(m,'TEATRO CERVANTES',[0,2.241,.22],[1,0],3.286,.331,cal,null,M.backlit)
    m.box(0,8.514,.157,w,.181,.144,arenisca,M.plaster)
  }else{
    panel(m,0,6.327,.146,1.496,3.108,caoba,M.iroko)
    for(const s of [-1,1]){
      panel(m,s*.359,6.428,.181,.642,2.901,cristal,M.glass)
      m.box(s*.879,7.867,.213,.246,3.152,.248,arenisca,M.marble)
      m.box(s*1.081,7.852,.162,.126,3.175,.195,moldura,M.marble)
    }
    for(const [h,d] of [[9.454,.359],[9.637,.241],[9.782,.414],[9.936,.57]])
      m.box(0,h,d*.46,1.951+d,.147,d,arena,M.marble)
    m.at(pose(0,6.425,.172),()=>balaustrada(m,0,0,2.431,.389,arenisca,true))
  }
}

// En el encuentro con el cuerpo del Círculo hay una última planta
// que gira dos veces y termina sobre las dos primeras rejas del cine.
export function aticoCirculo(m){
  const arena=0xc6a076
  m.box(11.589,12.997,-2.841,4.217,4.329,5.641,cal,M.plaster)
  m.box(13.873,13.094,-9.084,9.33,4.209,7.094,cal,M.plaster)
  const tramo=(x,z,g,w,n)=>{
    m.at(pose(x,0,z,g),()=>{
      panel(m,0,11.541,.088,w,3.669,cal,M.plaster)
      for(const [h,d] of [[11.659,.473],[14.78,.384],[14.967,.636],[15.173,.792]]){
        m.box(0,h,d*.33,w+d*.592,.189,d,h===14.967?moldura:arena,M.marble)
      }
      for(const s of [-1,1])m.box(s*(w/2-.133),13.262,.113,.36,3.219,.324,arenisca,M.marble)
      for(let i=0;i<n;i++){
        const u=(i-(n-1)/2)*w/n
        panel(m,u,11.759,.125,1.391,2.597,cristal,M.glass)
        m.box(u,13.433,.171,1.327,.071,.082,cal,M.plaster)
        for(const s of [-1,1]){
          m.box(u+.824*s,13.119,.174,.275,2.96,.29,arena,M.marble)
          m.box(u+.214*s,13.065,.169,.069,2.537,.091,cal,M.plaster)
          m.box(u+.823*s,14.437,.211,.342,.223,.431,moldura,M.marble)
        }
        m.box(u,14.608,.21,2.017,.182,.371,arena,M.marble)
        for(let k=-2;k<=2;k++)
          m.tube([u+k*.364,11.413,.42],[u+k*.364,11.413,.553],.125,.125,piedra,M.marble,8)
      }
    })
  }
  tramo(12.021,0,0,3.459,1)
  tramo(13.72,-2.782,-Math.PI/2,5.556,1)
  tramo(16.143,-5.555,0,4.94,1)
  tramo(18.551,-9.09,-Math.PI/2,7.072,2)
  m.box(12.026,7.673,-.129,3.443,7.857,.417,cal,M.plaster)
  m.at(pose(12.022,0,.098),()=>{
    for(const [h,d] of [[5.421,.679],[10.78,.625],[10.987,.811],[11.634,.613]])
      m.box(0,h,d*.35,3.704,.247,d,moldura,M.marble)
    panel(m,0,5.497,.062,1.46,3.913,cristal,M.glass)
    for(const s of [-1,1]){
      m.box(s*.873,7.468,.105,.28,4.029,.365,arenisca,M.marble)
      m.box(s*.207,7.439,.088,.064,3.823,.117,cal,M.plaster)
    }
    for(const h of [9.421,9.817])m.box(0,h,.267,2.253,.203,.579,arena,M.marble)
    balaustrada(m,0,5.592,2.095,.59,arenisca,true)
  })
}

function banderola(m){
  const x=1.703,z=2.729
  for(const y of [2.717,4.063])m.box(x,y,2.301,.082,.084,1.394,metal,M.metal)
  m.box(x,3.39,z,.178,1.632,1.13,metal,M.metal)
  for(const s of [-1,1])m.at(pose(x,3.39,z,s*Math.PI/2),()=>{
    panel(m,0,-.768,.097,1.042,1.534,0xf6f2e9,M.plaster)
    m.box(0,.622,.107,.979,.175,.017,0x793f2c,M.metal)
    letters(m,'TEATRO',[0,.622,.126],[1,0],.855,.155,cal,null,M.backlit)
    letters(m,'C',[0,.065,.114],[1,0],.677,.736,0x942726)
    letters(m,'CERVANTES',[0,-.393,.114],[1,0],.956,.207,metal)
  })
}

function portada(m){
  banderola(m)
  m.box(0,2.643,.78,9.292,7.024,1.583,arenisca,M.ashlar)
  m.box(0,8.981,.789,9.244,5.869,1.589,cal,M.plaster)
  for(const [h,w,d] of [[.171,9.513,1.713],[5.991,9.552,1.817],[6.334,9.781,2.137],[11.497,9.724,1.971]])
    m.box(0,h,d*.47,w,.213,d,moldura,M.marble)
  m.box(0,1.684,1.578,2.874,3.468,.171,metal,M.metal)
  for(const s of [-1,1]){
    panel(m,s*.677,.105,1.67,1.297,3.207,caoba,M.iroko)
    panel(m,s*.667,.832,1.705,1.126,2.344,cristal,M.glass)
    m.box(s*.158,1.427,1.773,.043,.643,.066,bronce,M.metal)
    m.box(s*1.521,2.191,1.629,.257,4.58,.26,moldura,M.plaster)
    m.box(s*1.532,4.392,1.736,.417,.235,.373,piedra,M.marble)
    const u=s*3.017
    cartel(m,u,1.608,s<0?0x222334:0x355d5e,s<0?'ESCENA':'CINE')
    m.box(u,3.522,1.786,2.792,.091,.456,metal,M.metal)
    letters(m,s<0?'TEATRO':'CERVANTES',[u,3.818,1.721],[1,0],2.927,.461,metal)
    m.box(s*4.449,8.912,1.583,.459,5.28,.299,arenisca,M.plaster)
  }
  panel(m,0,3.404,1.685,2.803,1.292,cristal,M.glass)
  arcadeTop(m,0,4.053,1.782,1.417,5.844,.164,.119,arenisca,moldura)
  panel(m,0,4.533,1.686,2.824,1.013,cristal,M.glass)
  panel(m,0,3.402,1.712,2.816,2.128,metal,M.rail,[0,0,2,1.1])
  // Balcón sobre el acceso, con montante curvo y abanico de carpintería.
  panel(m,0,6.382,1.629,3.322,4.487,cristal,M.glass)
  arcadeTop(m,0,9.146,1.819,1.675,11.347,.195,.185,cal,arenisca)
  for(let i=1;i<=8;i++){
    const a=i/9*Math.PI
    m.tube([0,9.146,1.674],[Math.cos(a)*1.671,9.146+Math.sin(a)*1.671,1.674],.037,.034,cal,M.plaster,5,false)
  }
  for(let i=-2;i<=2;i++)m.box(i*.807,7.815,1.703,.091,2.778,.106,cal,M.plaster)
  m.box(0,9.131,1.716,3.416,.119,.155,cal,M.plaster)
  m.at(pose(0,6.417,1.567),()=>balaustrada(m,0,0,4.797,.949,cal,true))
}

export function villaespesa(m,w,puerta,trasera){
  panel(m,0,-1.316,.012,w,7.399,arenisca,M.ashlar,[0,0,w/4.7,1.643])
  panel(m,0,6.078,.014,w,6.006,cal,M.plaster,[0,0,w/4.76,1.345])
  m.box(0,-.191,.019,w,1.011,.123,0x66544a,M.marble)
  for(const [h,d] of [[6.024,.258],[6.252,.451],[11.412,.231],[11.631,.435],[11.79,.614]])
    m.box(0,h,.391*d,w,.185,d,h<6.2?piedra:moldura,M.plaster)
  if(trasera){
    // Portón de carga que da a la plaza de Pablo Cazard.
    m.box(0,1.963,.046,4.692,4.979,.203,caoba,M.iroko)
    for(let i=-6;i<=6;i++)m.box(i*.339,2.239,.167,.043,4.431,.068,metal,M.metal)
    m.box(0,4.627,.254,5.156,.305,.71,moldura,M.marble)
    m.box(0,3.632,.243,3.661,.612,.134,metal,M.metal)
    letters(m,'TEATRO CERVANTES',[0,3.631,.322],[1,0],3.474,.416,cal)
    cartel(m,-3.546,.103,0x314146,'ESCENA')
    cartel(m,3.546,.103,0x78292b,'CINE')
    for(let i=-1;i<=1;i++)m.box(i*2.613,8.862,.027,1.374,2.128,.132,0x918576,M.shutter)
  }else m.at(pose(puerta,0,0),()=>portada(m))
  const tramo=(a,b)=>{
    const n=Math.round((b-a)/3.519)
    for(let i=0;i<n;i++)huecos(m,a+(i+.5)*(b-a)/n,i%4===2)
  }
  tramo(-w/2,puerta-4.742)
  tramo(puerta+4.742,w/2)
}
