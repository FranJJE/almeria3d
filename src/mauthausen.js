import { letters } from './lettering.js'
import { M, tint } from './mesh.js'
import { pose } from './math.js'

const caliza=0xf5dfc2,sombra=0xa98d72,bloque=0xd3b699

// Travertino de Alhama. Detrás de los cortes de la escalera se conserva
// el perfil de cantera. La coronación irregular sube hacia el este.
function cantera(m){
  const contorno=[[-1.058,-.394],[-.683,-.362],[-.296,-.348],[.319,-.349],[1.021,-.384],
    [1.161,-.145],[1.203,.538],[1.051,.912],[.62,1.129],[.226,1.261],[-.211,1.121],
    [-.721,1.178],[-1.083,1.027],[-1.249,.664],[-1.173,.163]]
  const punto=(j,h,k)=>{
    const [x,z]=contorno[j]
    const d=Math.sin(j*23.672+k*14.338),t=Math.cos(j*11.663+k*44.245)
    return [x*(1.213-.05*h)+d*.091,h+.077*t-.114*x,z+.132*d+.075*t]
  }
  let anterior
  const cotas=[.312,.811,1.367,1.949,2.582,3.319,3.915,4.384,4.801]
  for(const [k,h] of cotas.entries()){
    const fila=contorno.map((_,j)=>punto(j,h,k))
    if(anterior)for(let j=0;j<fila.length;j++){
      const n=(j+1)%fila.length,c=tint(bloque,.916+.105*Math.sin(j+3.46*k))
      m.tri(anterior[n],anterior[j],fila[j],c,M.plaster)
      m.tri(fila[j],fila[n],anterior[n],tint(c,.937),M.plaster)
    }
    anterior=fila
  }
  for(const [j,p] of anterior.entries())
    m.tri(p,[0,4.828,.414],anterior[(j+1)%anterior.length],bloque,M.plaster)
  // Roturas en la coronación sin labrar, por encima de la última tabica.
  for(let i=0;i<15;i++){
    const x=(i-7)*.135,y=4.578-.067*x+.061*Math.cos(i*25.39)
    m.ellipsoid(x,y,-.379,.134+.047*Math.sin(13*i),.134+.076*Math.cos(i),.112,
      i%3?0xc0a081:0xb39a7a,M.plaster,6,3)
  }
}

// Relieve de las figuras al pie del bloque. Enmarca la figura que
// todavía asciende con la piedra sobre los hombros.
function relieve(m){
  const veta=0xd0b69b
  const punto=([x,y,z])=>[-x,y,z-.166]
  const tramo=(a,b,r,s,c=caliza)=>m.tube(punto(a),punto(b),r,s,c,M.plaster,7)
  const volumen=(p,x,y,z,c=caliza)=>m.ellipsoid(...punto(p),x,y,z,c,M.plaster,8,5)
  const cara=(x,y,z,s)=>{
    m.ellipsoid(-x,y,z-.166,.126*s,.157*s,.139*s,caliza,M.plaster,8,4)
    m.ellipsoid(-x+.027*s,y-.064*s,z-.166-.062*s,.099*s,.118*s,.096*s,veta,M.plaster,8,4)
  }
  for(const [i,[x,y,z]] of [[.817,.566,-1.388],[-.709,.846,-1.097]].entries()){
    const s=i===0?-1:1
    cara(x,y,z,1.027)
    tramo([x+s*.131,y+.019,z],[x+s*.718,y-.011,z+.117],.183,.149,veta)
    volumen([x+s*.298,y+.061,z],.234,.188,.177)
    volumen([x+s*.694,y+.024,z+.035],.195,.17,.21)
    for(const l of [-1,1]){
      const rodilla=[x+s*1.051,y+.207+.147*l,z+l*.127]
      const pie=[x+s*1.55,y+.197*l+(i?.194:.052),z+.168*l]
      tramo([x+s*.729,y,z+.09*l],rodilla,.113,.082)
      volumen(rodilla,.098,.103,.119)
      tramo(rodilla,pie,.084,.063)
      tramo(pie,[pie[0]+s*.08,pie[1]+.097,pie[2]],.071,.058)
    }
    const codo=[x+s*.376,y-.152,z-.184],mano=[x+s*.702,y-.129,z-.191]
    tramo([x+s*.222,y+.014,z-.117],codo,.073,.061)
    tramo(codo,mano,.063,.045)
    volumen(mano,.089,.045,.065,veta)
  }
  const cadera=[-.139,1.979,-1.023],pecho=[-.209,2.42,-1.084]
  volumen(cadera,.211,.157,.177,veta)
  tramo(cadera,[-.152,2.207,-1.068],.171,.138,veta)
  tramo([-.152,2.207,-1.068],pecho,.148,.194)
  volumen(pecho,.239,.167,.197)
  for(const [s,pie,rodilla] of [[-1,[-.239,1.255,-1.044],[-.563,1.588,-1.163]],
    [1,[.198,1.26,-1.126],[.107,1.629,-1.133]]]){
    tramo([cadera[0]+s*.104,cadera[1],cadera[2]],rodilla,.126,.085)
    volumen(rodilla,.095,.102,.107)
    const media=[(rodilla[0]+pie[0])*.5,(rodilla[1]+pie[1])*.5,(rodilla[2]+pie[2])*.5]
    tramo(rodilla,media,.084,.092)
    tramo(media,pie,.091,.058)
    volumen([pie[0]-.062,pie[1]-.018,pie[2]-.078],.119,.061,.116)
  }
  const codo=[.193,2.429,-.994],mano=[.249,2.016,-.927]
  tramo([-.204,2.452,-1.102],codo,.111,.078)
  volumen(codo,.094,.084,.088)
  tramo(codo,mano,.084,.053)
  volumen(mano,.066,.094,.057)
  const brazo=[-.681,2.432,-1.206]
  tramo([-.332,2.544,-1.094],brazo,.097,.077)
  volumen(brazo,.092,.096,.092)
  tramo(brazo,[-.392,2.808,-1.093],.079,.057)
  volumen([-.391,2.821,-1.088],.088,.083,.074,veta)
  cara(-.467,2.413,-1.196,.997)
  m.at(pose(.171,2.88,-1.111,0,0,-.139),()=>{
    m.box(0,0,0,.656,.366,.503,0xc0a483,M.plaster)
    m.box(0,.204,0,.663,.048,.517,veta,M.plaster)
    m.box(-.286,-.021,-.245,.105,.342,.071,bloque,M.plaster)
  })
}

export function monumento(m){
  m.box(0,.088,0,3.65,.438,3.737,0xd4c9b8,M.marble)
  m.box(0,.329,0,3.676,.071,3.758,caliza,M.marble)
  cantera(m)
  m.box(0,.591,.015,2.705,.473,2.253,bloque,M.plaster)
  m.box(0,.997,-.164,2.468,.352,1.757,caliza,M.plaster)
  for(let i=0;i<9;i++){
    const y=1.169+i*.373,v=1.056-.073*i,d=i>7?2.009:i===7?1.829:1.498
    const c=[0xc9a989,0xb7a088,0xd7bba2,0xd2b599,0xa88d74,0xa38971,0x927c66,0xe6c6ab,0xeccfad][i]
    m.box(.074,y+.181,-v/2,d,.386,v,c,M.plaster)
    m.box(.074,y-.006,-v+.141,d+.005,.019,.29,sombra,M.plaster)
  }
  relieve(m)
}

export function placa(m){
  const c=0x774932
  m.box(0,.189,0,1.176,.553,.226,c,M.metal)
  m.quad([-.598,-.042,-.277],[.598,-.042,-.277],[.598,.487,-.112],[-.598,.487,-.112],0x57382b,M.metal)
  const texto=(t,y,w)=>letters(m,t,[0,y,-.303+y*.311],[-1,0],w,.135,0xddc59f)
  texto('MAUTHAUSEN',.313,1.054)
  texto('GUSEN',.149,.681)
}
