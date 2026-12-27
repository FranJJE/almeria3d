import { M, tint } from './mesh.js'
import { pose, random, TAU } from './math.js'
import { arco, paño } from './levante-arquitectura.js'
import { columna } from './portadas.js'

const caliza=0xd4b68b,piedra=0xbfa380,moldura=0xe1c79f,ocre=0xc6a584
const fondo=0x493729,madera=0x79402b,hierro=0x302a25
const radio=1.325,arranque=2.978

// Una misma tabla pasa del rectángulo al arco. Los clavos se ajustan
// a la flecha de cada una y no atraviesan la rosca de piedra.
function hojas(m,detalle){
  const n=detalle?16:6,paso=2*radio/n
  paño(m,0,arranque/2,.087,2*radio+.135,arranque,fondo)
  for(let i=0;i<n;i++){
    const l=-radio+i*paso,r=l+paso-.008
    const altura=x=>arranque+Math.sqrt(Math.max(0,radio*radio-x*x))
    const col=tint(madera,.937+.034*(i%4))
    m.quad([l,.044,.127],[r,.044,.127],[r,altura(r),.127],[l,altura(l),.127],
      col,M.iroko,[0,0,.24,1],[0,0,1])
    if(!detalle)continue
    for(let j=0;j<7;j++){
      const y=.287+.621*j
      if(y>altura((l+r)/2)-.048)continue
      const x=(l+r)/2
      m.at(pose(x,y,.137,0,0,.785),()=>m.box(0,0,0,.061,.061,.026,hierro,M.metal))
      m.box(x,y,.158,.031,.033,.027,0x897255,M.metal)
    }
  }
  m.box(0,2.142,.142,.037,4.291,.05,fondo,M.iroko)
  if(!detalle)return
  for(const s of [-1,1]){
    for(const y of [.289,.915,1.533,2.149,2.773,3.396]){
      const w=y>arranque?1.187:1.28
      paño(m,s*w/2,y,.147,w,.043,hierro,M.metal)
    }
    m.box(s*.229,1.332,.184,.078,.231,.067,hierro,M.metal)
    m.ellipsoid(s*.229,1.353,.236,.065,.063,.071,0x806742,M.metal,6,4)
  }
  // El papel de avisos queda sobre la hoja izquierda, sin reproducir texto.
  paño(m,-.746,2.421,.176,.616,.294,0xeae5d8)
  for(let i=0;i<4;i++)paño(m,-.746,2.334+i*.056,.18,.457,.014,0x9d9584)
}

function dovelas(m,detalle){
  arco(m,0,arranque,.205,radio,.52,caliza,18)
  arco(m,0,arranque,.279,radio,.075,moldura,18)
  arco(m,0,arranque,.256,radio+.476,.091,piedra,18)
  if(!detalle)return
  for(let i=0;i<9;i++){
    const a=i*Math.PI/9+.023,b=(i+1)*Math.PI/9-.023
    const p=(a,r,z)=>[r*Math.cos(a),arranque+r*Math.sin(a),z]
    for(const [z,r] of [[.257,radio+.118],[.266,radio+.406]]){
      const c=(a+b)/2
      for(const [l,f] of [[a,c],[c,b]])m.quad(p(l,r,z),p(f,r,z),p(f,r+.044,z),p(l,r+.044,z),moldura,M.marble,[0,0,1,1],[0,0,1])
    }
    for(const l of [a,b])m.tube(p(l,radio+.121,.253),p(l,radio+.439,.253),.024,.024,moldura,M.marble,5,false)
  }
  m.box(0,4.568,.284,.346,.378,.155,ocre,M.marble)
  m.ellipsoid(0,4.57,.352,.108,.13,.079,moldura,M.marble,7,5)
}

function columnas(m,detalle){
  for(const s of [-1,1]){
    const x=s*2.176
    m.box(s*1.584,1.479,.173,.479,3.009,.244,caliza,M.ashlar)
    m.box(s*1.584,.387,.246,.498,.757,.286,piedra,M.ashlar)
    m.box(s*1.584,arranque,.232,.573,.189,.327,moldura,M.marble)
    columna(m,x,.409,.368,4.709,.259,caliza,detalle)
    m.box(x,.247,.441,.711,.56,.787,piedra,M.ashlar)
    m.box(x,.543,.456,.761,.123,.873,moldura,M.marble)
    for(const [h,w,d] of [[4.886,.651,.723],[5.035,.689,.766],[5.171,.797,.835]])
      m.box(x,h,.372,w,.106,d,moldura,M.marble)
    for(let k=0;k<8;k++){
      m.post(x,.913+k*.516,.368,.156,.318,piedra,M.marble,detalle?14:7)
      if(detalle)m.post(x,.887+k*.516,.368,.043,.322,moldura,M.marble,12)
    }
    if(!detalle)continue
    for(let j=0;j<9;j++)m.box(s*2.681,.284+j*.533,.137,.236,.479,.173,ocre,M.ashlar)
    for(let k=0;k<4;k++){
      const y=.856+k*.511
      paño(m,s*1.584,y,.299,.234,.368,piedra)
      paño(m,s*1.584,y,.309,.191,.313,caliza)
    }
  }
}

function escudo(m,detalle){
  m.ellipsoid(0,6.664,.391,.544,.632,.266,caliza,M.marble,12,8)
  if(!detalle)return
  m.ellipsoid(0,6.682,.596,.417,.499,.124,piedra,M.marble,10,7)
  const p=i=>[.381*Math.cos(i*TAU/18),6.689+.461*Math.sin(i*TAU/18),.686]
  for(let i=0;i<18;i++)m.tube(p(i),p(i+1),.044,.044,moldura,M.marble,5,false)
  for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)if(i*i+j*j<5)
    m.box(i*.143,6.691+j*.128,.712,.122,.109,.089,(i+j)%2?moldura:ocre,M.marble)
  for(const s of [-1,1])for(let i=0;i<5;i++){
    const a=(i-2)*.516
    m.ellipsoid(s*.493*Math.cos(a),6.693+.622*Math.sin(a),.517,.109,.113,.1,moldura,M.marble,6,4)
  }
  m.box(0,7.263,.491,.438,.116,.216,moldura,M.marble)
}

// El frontón se interrumpe a ambos lados de las armas de Portocarrero.
// Las bolas sobre los ejes de las columnas sobresalen de la cornisa.
function remate(m,detalle){
  m.box(0,5.497,.151,5.618,.789,.336,caliza,M.ashlar)
  for(const [y,w,d] of [[5.189,5.336,.556],[5.362,5.671,.609],[5.763,5.891,.649],[5.893,6.146,.741]])
    m.box(0,y,.287,w,.117,d,moldura,M.marble)
  m.tri([-2.979,5.911,.109],[2.979,5.911,.109],[0,6.957,.109],caliza,M.plaster)
  for(const s of [-1,1]){
    m.at(pose(s*1.675,6.36,.282,0,0,-s*.335),()=>{
      m.box(0,0,0,2.748,.177,.547,piedra,M.marble)
      if(detalle)m.box(0,-.128,.004,2.734,.081,.423,moldura,M.marble)
    })
    m.box(s*2.171,6.157,.295,.461,.267,.537,caliza,M.ashlar)
    m.post(s*2.171,6.217,.294,.13,.161,piedra,M.marble,8)
    m.ellipsoid(s*2.171,6.537,.287,.239,.251,.239,moldura,M.marble,9,6)
  }
  escudo(m,detalle)
}

export function portadaSanJuan(m,detalle){
  m.box(0,2.614,.057,5.483,5.242,.119,ocre,M.ashlar)
  m.box(0,.039,.368,3.623,.149,.813,caliza,M.marble)
  hojas(m,detalle)
  dovelas(m,detalle)
  columnas(m,detalle)
  remate(m,detalle)
}

// El muro de General Luque lleva juntas profundas a matajunta. La
// variación de color y las aristas se conservan al girar la esquina.
export function silleria(m,w,low,h,detalle){
  const rng=random(2738),alto=.446
  const n=Math.ceil(w/.916)
  for(let i=0;i<(h-low)/alto;i++){
    const y=h-(i+1)*alto
    if(!detalle){
      paño(m,0,y,.013,w,.033,0x8e765d)
      continue
    }
    for(let j=0;j<n+(i%2);j++){
      const l=w*(Math.max(0,j-.5*(i%2))/n-.5)
      const r=w*(Math.min(1,(j+1-.5*(i%2))/n)-.5)
      if(r-l<.024)continue
      const c=tint(0xd3ad86,.823+.23*rng()),z=.025+rng()*.018
      const a=l+.026,b=r-.027,u=y+.031,v=y+alto-.029
      paño(m,(a+b)/2,(u+v)/2,z,b-a,v-u,c,M.plaster)
      m.quad([a,u,z],[b,u,z],[r,y,.004],[l,y,.004],tint(c,.718),M.plaster,[0,0,1,1],[0,-.77,.632])
      m.quad([a,v,z],[b,v,z],[r,y+alto,.004],[l,y+alto,.004],tint(c,1.047),M.plaster)
      m.quad([a,u,z],[a,v,z],[l,y+alto,.004],[l,y,.004],tint(c,.789),M.plaster)
      m.quad([b,v,z],[b,u,z],[r,y,.004],[r,y+alto,.004],tint(c,.918),M.plaster)
    }
  }
}
