import { letters } from './lettering.js'
import { paño, reja } from './levante-arquitectura.js'
import { pose, TAU } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cruz, oculo, tejado } from './portadas.js'

const dorado=0xe6b566,marfil=0xffecd5,paja=0xe6c6a4,arena=0xd9b28a,rosa=0xdcae90
const forja=0x342f2b,carpinteria=0x523328,teja=0xad6344,ocaso=0x4c5a5a
const cota=9.214

export function silleria(m,x,w,base,top){
  const y=base-.225
  paño(m,x,(top+y)/2,.086,w,top-y,0xc3ac91,M.ashlar,[0,0,w/3,(top-y)/3])
  m.box(x,.188,.084,w,.16,.193,0xb7a088,M.marble)
  m.box(x,top,.061,w,.091,.156,arena,M.marble)
}

export function remate(m,x,y,z,h,detalle){
  const perfil=detalle?[[0,.208],[.074,.211],[.18,.096],[.283,.174],[.495,.221],
    [.613,.095],[.641,.156],[.703,.157],[.721,.081],[.844,.131],[.954,.075],[1,.018]]:
    [[0,.212],[.19,.079],[.481,.205],[1,.026]]
  m.loft(perfil.map(([v,u])=>[y+v*h,u*h,u*h,x,z]),marfil,M.marble,detalle?8:5)
}

function linterna(m,detalle){
  const r=5.683
  m.post(0,13.196,0,4.259,r,paja,M.ashlar,8)
  m.post(0,17.177,0,.372,r+.214,marfil,M.marble,8)
  m.post(0,17.519,0,1.947,r+.13,teja,M.tile,8,1.613)
  m.post(0,19.337,0,2.284,1.31,marfil,M.marble,8)
  m.post(0,21.586,0,.193,1.556,arena,M.ashlar,8)
  m.post(0,21.756,0,2.216,1.633,0x366075,M.tile,8,.296)
  if(detalle)for(let i=0;i<8;i++){
    const a=TAU*i/8
    m.at(pose(0,0,0,a+Math.PI/8),()=>{
      paño(m,0,15.601,r*.925,1.15,1.793,ocaso,M.window)
      paño(m,0,20.449,1.23,.56,1.354,0x615353,M.window)
    })
    m.at(pose(0,0,0,a),()=>{
      m.tube([0,21.769,1.621],[0,23.985,.269],.053,.052,0xe29d68,M.tile,5,false)
      remate(m,0,14.01,6.732,1.498,true)
    })
  }
  remate(m,0,23.872,0,.832,detalle)
  cruz(m,0,24.602,0,.993,forja)
}

// Cada estribo enlaza el muro bajo de las capillas con el de la
// nave central. La silueta curva se aprecia desde Alcalde Muñoz.
function contrafuerte(m,x,detalle){
  const n=detalle?8:3
  const p=(u,t)=>[x+u,9.592+4.807*(1-Math.sqrt(1-t)),-.637-4.799*t]
  for(let i=0;i<n;i++){
    const a=p(-.354,i/n),b=p(-.354,(i+1)/n),c=p(.354,(i+1)/n),d=p(.354,i/n)
    m.quad(a,d,c,b,marfil,M.ashlar)
    for(const [u,v] of [[a,b],[c,d]])m.quad(u,v,[v[0],9.015,v[2]],[u[0],9.015,u[2]],arena,M.plaster)
  }
  m.box(x,14.397,-5.535,1.284,.217,1.082,paja,M.marble)
  m.box(x,14.584,-5.462,1.511,.154,1.287,marfil,M.marble)
  remate(m,x,14.677,-5.408,1.327,detalle)
}

function cubierta(m,detalle){
  m.box(18.001,11.754,-10.932,29.514,5.642,11.068,paja,M.plaster)
  m.at(pose(17.553,14.556,-10.932,-Math.PI/2),()=>tejado(m,0,0,0,11.327,31.816,2.431,false))
  m.box(33.452,11.478,-10.932,10.116,5.013,19.598,arena,M.plaster)
  m.box(33.525,13.977,-10.932,10.663,.237,20.064,paja,M.marble)
  m.at(pose(33.452,0,-10.932,Math.PI/8),()=>linterna(m,detalle))
  for(const s of [-1,1])m.at(pose(s===1?0:42,cota,-10.937+s*10.937,s===1?0:Math.PI),()=>{
    const l=s===1?6.317:13.223,r=s===1?28.777:35.683
    m.quad([l,0,0],[r,0,0],[r,1.821,-5.567],[l,1.821,-5.567],teja,M.tile,[0,0,10,3])
    for(let i=0;i<5;i++){
      const u=l+4.492*i
      m.at(pose(0,-cota,0),()=>contrafuerte(m,u,detalle))
      if(detalle){
        m.box(u+2.277,.721,-1.534,1.278,1.162,1.486,paja,M.plaster)
        paño(m,u+2.277,.845,-.774,.714,.772,ocaso,M.window)
        tejado(m,u+2.277,1.286,-1.56,1.632,2.046,.427,false,0x995738)
      }
    }
  })
}

function azulejo(m,x){
  const y=1.862
  m.box(x,y,.111,.93,1.258,.094,0xeab13d,M.porcelain)
  paño(m,x,y,.164,.816,1.139,0x3e3442,M.plain)
  for(const s of [-1,1])for(let i=0;i<10;i++)
    paño(m,x+s*.435,y+.545-i*.122,.174,.043,.053,0x394666)
  // Trazos de esmalte sobre el panel de azulejo, junto al chaflán.
  for(let i=0;i<16;i++){
    const a=i*TAU/16,u=Math.sin(a),v=Math.cos(a)
    m.tube([x+u*.161,y+.162+v*.214,.184],[x+u*.297,y+.162+v*.346,.184],.009,.003,dorado,M.metal,4,false)
  }
  m.ellipsoid(x,y+.153,.188,.108,.13,.021,0xd3986b,M.plain,8,4)
  m.tri([x-.314,y-.543,.184],[x+.318,y-.543,.184],[x,y+.068,.184],0xb15434,M.cloth)
  for(const s of [-1,1])m.tri([x+s*.378,y-.541,.193],[x+s*.278,y-.537,.193],[x+s*.095,y+.102,.193],0xefe2ad,M.plain)
}

// La segunda portada está en el muro de la epístola. El escudo queda
// entre las bandas de mechinales y el dintel de piedra.
function puertaSur(m,x,base,detalle){
  const h=5.206,y=base+h/2
  for(const [w,v,c] of [[3.863,.091,arena],[3.658,.128,marfil],[3.486,.162,arena],[3.294,.188,marfil]])
    paño(m,x,y+(w-3.116)*.225,v,w,h+(w-3.116)*.515,c,M.marble)
  paño(m,x,y,.217,3.126,h,carpinteria,M.iroko,[0,0,2,2])
  m.ellipsoid(x,base+6.326,.151,.426,.521,.096,arena,M.ashlar,10,5)
  if(!detalle)return
  m.ellipsoid(x,base+6.326,.215,.295,.408,.129,paja,M.ashlar,8,5)
  m.box(x,base+6.411,.331,.442,.071,.074,arena,M.marble)
  m.box(x,base+6.334,.331,.049,.559,.078,arena,M.marble)
  for(const d of [-1,1]){
    m.tube([x+d*.354,base+6.049,.229],[x+d*.233,base+6.784,.233],.091,.117,paja,M.ashlar,6)
    for(const t of [1.124,2.67,4.314])
      paño(m,x+d*.778,base+t,.251,1.514,.089,forja,M.metal)
    for(const k of [.054,.463,.852,1.262])
      paño(m,x+k*d,y,.235,.034,h,forja,M.metal)
    m.box(x+.162*d,base+1.106,.266,.059,.237,.071,0xaa895b,M.metal)
  }
}

function alcalde(m,w,wall,low,base,detalle){
  const l=-w/2,r=w/2,a=l+6.347,b=l+28.754,c=l+37.517
  wall(l,a,low,16.071,rosa,M.buffBrick)
  wall(a,b,low,cota,0xd8bc9e,M.plaster)
  wall(b,c,low,12.25,paja,M.ashlar)
  wall(c,r,low,cota,arena,M.ashlar)
  m.at(pose(l,0,0),()=>cubierta(m,detalle))
  // Retorno de la cornisa y el paño alto de ladrillo con el óculo.
  const x=(l+a)/2
  silleria(m,x,a-l,base,1.189)
  paño(m,x,7.44,.024,3.473,12.456,paja,M.plaster)
  oculo(m,x,11.162,.097,.424,paja,forja,detalle)
  m.box(x,15.494,-3.064,a-l,1.152,6.421,paja,M.ashlar)
  for(const h of [14.333,15.097,15.812])m.box(x,h,.074,a-l+.364,.164,.725,marfil,M.marble)
  m.box(a-.122,12.287,-2.588,.267,6.347,5.18,arena,M.plaster)
  m.box((a+b)/2,cota-.291,.061,b-a+.36,.56,.336,arena,M.ashlar)
  m.box((a+b)/2,cota-.043,.104,b-a+.467,.104,.561,teja,M.tile)
  m.box((b+c)/2,10.635,-1.039,c-b,3.284,2.031,paja,M.plaster)
  m.box((b+c)/2,12.168,-1.112,c-b+.471,.252,2.821,marfil,M.marble)
  m.box((b+c)/2,12.346,-1.312,c-b+.614,.164,2.833,teja,M.tile)
  ventanaSur(m,(b+c)/2,9.858,detalle)
  puertaSur(m,l+23.003,base,detalle)
  if(!detalle)return
  placaCalle(m,l+.828,2.534,'ALCALDE MUÑOZ')
  azulejo(m,x)
  for(let i=0;i<6;i++)paño(m,(a+b)/2,1.683+i*1.204,.023,b-a-.071,.024,0xb6957c)
  for(let i=0;i<13;i++)for(const h of [6.628,7.758]){
    const u=a+1.027+i*1.649
    if(h<7 && Math.abs(u-l-23.003)<1.02)continue
    paño(m,u,h,.043,.192,.191,0xb49377)
    paño(m,u,h,.067,.109,.137,forja)
  }
}

function ventanaSur(m,x,y,detalle){
  paño(m,x,y,.048,1.358,2.25,marfil,M.marble)
  paño(m,x,y,.071,1.09,1.996,0x65554d,M.window)
  if(!detalle)return
  m.box(x,y,.124,.061,2.06,.073,paja)
  m.box(x,y,.112,1.128,.061,.084,paja)
}

// El alero de teja descansa sobre dos canes blancos. La rejería
// sobresale de la carpintería y de los alféizares de piedra.
function guardapolvo(m,x,y,w,detalle){
  const a=w/2+.319
  m.box(x,y,.213,2*a,.162,.584,marfil,M.marble)
  m.quad([x-a,y+.081,.53],[x+a,y+.081,.53],[x+a,y+.438,.037],[x-a,y+.438,.037],
    teja,M.tile,[0,0,w,.471])
  if(!detalle)return
  for(const s of [-1,1]){
    const u=x+(a-.194)*s
    m.tube([u,y-.483,.109],[u,y-.042,.372],.091,.131,marfil,M.marble,5)
  }
  for(let i=0,n=Math.round(2*a/.181);i<=n;i++){
    const u=x+2*a*(i/n-.5)
    m.tube([u,y+.092,.541],[u,y+.455,.042],.057,.042,i%3?teja:0xc78753,M.tile,6,false)
  }
}

function hierro(m,x,y,w,h,balcon=false){
  const v=balcon?.374:.256
  reja(m,x,y,v,w,h,forja)
  for(const t of [-1,1]){
    const u=x+t*w/2
    m.box(u,y,.161,.053,h,v,forja,M.metal)
    for(const a of [-1,1])m.box(u,y+h/2*a,.169,.049,.043,v+.045,forja,M.metal)
  }
  if(balcon)return
  for(const s of [-1,1]){
    m.box(x,y+h*.159*s,v+.042,w+.034,.049,.058,forja,M.metal)
    m.tube([x+(w*.293)*s,y+h/2,v],[x,y+h/2+.212,v],.021,.022,forja,M.metal,4)
  }
  m.box(x,y+h/2+.152,v,.033,.332,.048,forja,M.metal)
  m.box(x,y+h/2+.191,v,.164,.035,.041,forja,M.metal)
}

function vano(m,x,y,detalle,arriba=false,balcon=false){
  const h=balcon?2.611:arriba?2.012:2.673,w=balcon?1.293:1.381
  paño(m,x,y+h/2,.055,w+.221,h+.18,arena,M.marble)
  paño(m,x,y+h/2,.086,w,h,arriba?0x36594c:carpinteria,arriba?M.shutter:M.iroko)
  m.box(x,y-.054,.154,w+.193,.127,balcon?.531:.336,marfil,M.marble)
  if(!arriba)guardapolvo(m,x,y+h+.459,w,detalle)
  if(!detalle)return
  m.box(x,y+h/2,.132,.064,h,.078,forja,M.iroko)
  if(balcon)hierro(m,x,y+.576,w+.258,1.121,true)
  else hierro(m,x,y+h/2,w+.067,h)
}

export const puertaMurcia=19.066
function despacho(m,l,y,detalle){
  const x=l+puertaMurcia,h=3.875,w=1.473
  paño(m,x,y+h/2+.093,.064,w+.669,h+.295,rosa,M.buffBrick,[0,0,.899,1.74])
  paño(m,x,y+h/2,.086,w,h,carpinteria,M.iroko)
  guardapolvo(m,x,y+h+.339,w+.296,detalle)
  vano(m,x,y+4.916,detalle,true,true)
  if(!detalle)return
  const p=y+3.455
  paño(m,x,p,.099,w,.862,0x231e21)
  hierro(m,x,p,w,.814)
  m.box(x,y+1.54,.146,.039,3.043,.061,forja,M.iroko)
  for(const s of [-1,1]){
    for(const h of [.452,1.268,2.214,2.915]){
      paño(m,x+s*.37,y+h,.113,.72,.066,forja,M.metal)
      for(const d of [.135,.458,.614])
        m.ellipsoid(x+s*d,y+h,.136,.047,.045,.053,0x817259,M.metal,5,3)
    }
    m.box(x+s*.128,y+1.076,.164,.049,.255,.091,dorado,M.metal)
    for(const t of [2.782,6.434]){
      paño(m,x+s*2.186,y+t,.042,.483,.849,carpinteria,M.iroko)
      hierro(m,x+s*2.186,y+t,.542,.906)
    }
  }
  m.box(x-.513,y+1.979,.137,.368,.227,.072,marfil,M.marble)
  letters(m,'2',[x-.513,y+1.979,.184],[1,0],.124,.197,forja)
}

function murcia(m,w,wall,low,base,detalle){
  const l=-w/2,r=w/2,a=l+28.074,b=l+34.505,y=.452
  wall(l,a,low,cota,0xdbad72,M.plaster)
  wall(a,b,low,7.408,0xd5a36d,M.plaster)
  wall(b,r,low,2.766,0xdcae7d,M.plaster)
  wall(r-5.866,r,2.766,16.071,rosa,M.buffBrick)
  const x=r-3.347
  // Desde el hastial, el patio se va estrechando hasta la portada
  // de la plaza. El murete bajo sigue la alineación de la acera.
  m.quad([b,2.734,-2.433],[r-5.853,2.734,-.07],[r-5.853,cota,-.07],[b,cota,-2.433],paja,M.plaster)
  m.quad([a,7.34,-3.873],[b,2.734,-2.433],[b,cota,-2.433],[a,cota,-3.873],arena,M.plaster)
  m.box(r-3.032,12.554,-3.469,5.878,6.877,6.878,paja,M.ashlar)
  m.box(r-3.171,15.891,-3.483,6.359,.335,7.545,marfil,M.marble)
  paño(m,x,8.342,.036,3.155,11.531,paja,M.plaster)
  oculo(m,x,11.162,.047,.373,paja,forja,detalle)
  const centro=(a+l)/2
  paño(m,centro,2.769,.018,a-l,4.489,0xf2bc70,M.plaster)
  for(const [x,w,h] of [[centro,a-l,cota],[(a+b)/2,b-a,7.407]]){
    m.box(x,h-.433,.059,w,.371,.211,paja,M.ashlar)
    m.box(x,h-.148,.126,w+.042,.169,.418,marfil,M.marble)
    m.box(x,h+.027,.105,w+.092,.135,.389,teja,M.tile)
  }
  for(const s of [0,14.517,23.31,28.074]){
    paño(m,l+s,4.854,.033,.517,7.738,arena,M.buffBrick,[0,0,.197,3.532])
  }
  for(const [u,v] of [[l,l+puertaMurcia-.755],[l+puertaMurcia+.755,b]])
    m.box((u+v)/2,.521,.048,v-u,.963,.137,paja,M.plaster)
  for(const d of [7.771,25.841,29.784,32.945]){
    vano(m,l+d,1.36,detalle)
    if(d<27)vano(m,l+d,5.638,detalle,true)
  }
  despacho(m,l,y,detalle)
  for(let j=0;j<5;j++){
    const u=b+.296+(r-b-.651)*j/4
    m.box(u,1.689,.039,.249,2.698,.239,arena,M.buffBrick)
    m.box(u,2.831,.087,.549,.11,.58,marfil,M.marble)
    m.post(u,2.863,.091,.323,.445,teja,M.tile,4,.038)
  }
  if(detalle){
    paño(m,b+.967,1.449,.061,1.156,2.266,carpinteria,M.iroko)
    placaCalle(m,r-.866,2.455,'MURCIA')
  }
}

export function costado(m,i,w,wall,low,base,detalle){
  if(i===1)return alcalde(m,w,wall,low,base,detalle)
  if(i===7)return murcia(m,w,wall,low,base,detalle)
  const l=-w/2
  wall(l,-l,low,cota,i===2?paja:0xdbad72,M.plaster)
  m.box(0,cota-.27,.058,w,.447,.241,marfil,M.marble)
  m.box(0,cota+.018,.136,w+.036,.123,.418,teja,M.tile)
  if(i===2){
    silleria(m,0,w,base,1.06)
    for(const d of [3.511,9.992,16.472])ventanaSur(m,l+d,6.567,detalle)
    vano(m,-l-3.367,1.413,detalle)
    vano(m,-l-3.367,5.431,detalle,true)
  }else if(i===4){
    m.at(pose(w/2,0,-.093,-.206),()=>{
      vano(m,0,1.412,detalle)
      vano(m,0,5.414,detalle,true,true)
    })
  }
}
