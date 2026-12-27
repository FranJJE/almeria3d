import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'

const blanco=0xfff9e9,metal=0xa9aeb0,oscuro=0x323836
const ropa=[0xe9656f,0x245781,0xeccba1,0x4b9792,0xd93a54,0x1d343b,0xffd260,0xedece0]
const vaquero=[0x21395e,0x3e6081,0x213348,0xa39e86,0x77a4bb,0x443832,0x324766,0x3e5987]
const fruta=[0xe7831d,0x93af41,0xc5331e,0x538532,0xf5c03a,0x944355]

// Los percheros salen hasta casi un metro de los puestos. De frente se
// distinguen los vestidos y de perfil las camisas en perchas sucesivas.
function perchero(m,w,n,tela){
  const r=w*.424
  for(const s of [-1,1]){
    m.box(s*r,.779,.556,.037,1.477,.037,metal,M.metal)
    m.box(s*r,.079,.556,.037,.053,.59,metal,M.metal)
    for(const z of [.311,.808])m.box(s*r,.063,z,.051,.131,.148,oscuro,M.rubber)
  }
  m.box(0,1.525,.556,r*2+.059,.042,.037,metal,M.chrome)
  for(let i=0;i<15;i++){
    const x=(i-7)*r*.134,c=tela[(n+3*i)%8],l=.247+((n+i)%6)*.048
    const a=[x-.042,1.467,.524],b=[x+.049,1.338,.799],d=[x-.098,1.338,.295]
    m.tri(d,b,a,c,M.cloth)
    m.quad([x-.087,l,.318],[x+.037,l+.026,.819],b,d,c,M.cloth)
    m.quad([x-.058,l,.829],[x+.037,l+.026,.819],b,[x-.057,1.248,.787],tint(c,.87),M.cloth)
    paño(m,x,1.497,.555,.018,.112,metal,M.metal)
  }
}

function montones(m,w,n,tela){
  m.box(0,.27,.445,w,1.121,.784,0x714840,M.cloth,false)
  m.box(0,.795,.471,w+.041,.055,.807,blanco,M.plaster)
  for(let i=0;i<5;i++){
    const x=(i-2)*w*.193
    for(let j=0;j<3+(n+i)%4;j++){
      const z=.514-(j%2)*.036
      m.box(x,.863+j*.077,z,w*.177,.078,.602,tela[(i*3+j+n)%8],M.cloth)
    }
  }
}

function puestoRopa(m,w,n){
  const tela=n%3?ropa:vaquero
  if(n%4===2)montones(m,w,n,tela)
  else perchero(m,w,n,tela)
  m.box(0,2.284,-.263,w,.044,.036,metal,M.metal)
  for(const j of [-1,0,1]){
    const x=j*w*.314,c=tela[(n+9+j)%8],y=n%2?.815:1.291
    paño(m,x,2.205,-.245,.027,.159,metal,M.metal)
    if(tela===vaquero){
      for(const s of [-1,1])paño(m,x+.133*s,1.53,-.214,.239,1.077,c,M.cloth)
      paño(m,x,2.033,-.202,.531,.259,c,M.cloth)
      paño(m,x,2.117,-.194,.539,.032,tint(c,.6),M.cloth)
      continue
    }
    m.quad([x-.337,y,-.211],[x+.337,y,-.211],[x+.145,2.147,-.217],[x-.145,2.147,-.217],c,M.cloth)
    m.tri([x-.114,2.149,-.204],[x,1.996,-.204],[x+.114,2.149,-.204],oscuro,M.cloth)
    paño(m,x,1.651,-.201,.439,.052,tint(c,.55),M.cloth)
    for(const s of [-1,1])m.quad([x+.081*s,1.99,-.208],[x+.322*s,1.792,-.21],
      [x+.389*s,1.975,-.21],[x+.129*s,2.15,-.21],c,M.cloth)
  }
}

// Mostrador de acero con pollos ya asados y espetones al fondo del 18.
function asador(m,w){
  const pollo=(x,y,z,c)=>{
    m.ellipsoid(x,y,z,.139,.109,.173,c,M.plaster,6,3)
    for(const s of [-1,1])m.ellipsoid(x+s*.115,y-.035,z+.041,.073,.064,.125,tint(c,.77),M.plaster,5,3)
  }
  m.box(0,1.394,-1.207,w-.048,1.827,.237,metal,M.metal)
  paño(m,.413,1.467,-1.072,w*.493,1.353,oscuro,M.metal)
  for(let j=0;j<4;j++){
    const y=.973+.325*j
    m.box(.413,y,-.912,w*.511,.033,.028,metal,M.chrome)
    for(let i=0;i<3;i++)pollo(.011+i*.411,y,-.907,0xa95736)
    m.post(.406+w*.282,y,-1.039,.094,.049,0xb9402f,M.metal,6)
  }
  m.box(0,.266,.427,w,1.347,.814,metal,M.metal,false)
  m.box(0,.974,.483,w,.127,.744,0xd1d2c8,M.chrome)
  for(const s of [-1,1]){
    paño(m,s*w*.249,.369,.84,w*.487,.777,0xb8b6ac,M.metal)
    m.box(.091*s,.482,.868,.038,.242,.067,oscuro,M.metal)
  }
  for(let i=0;i<6;i++)pollo((i-2.5)*w*.154,1.138,.505,i%2?0xc7662f:0xb4572b)
  m.box(0,2.281,-.017,w-.035,.478,.094,0x89332b,M.metal)
  letters(m,'LA COMBATIENTA',[0,2.282,.042],[1,0],w-.231,.347,blanco)
}

function pescados(m,x,d){
  m.box(x,.948,.519,d-.009,.128,.709,0xaabdc3,M.metal)
  m.box(x,1.013,.519,d-.067,.062,.664,0xe2edef,M.granito)
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*d*.202
    m.ellipsoid(u,1.084,.52,d*.092,.063,.193,i%2?0xa2b9c9:0x9caab2,M.chrome,5,3)
    m.tri([u,1.089,.411],[u-.076,1.135,.246],[u+.072,1.121,.246],0x52667a,M.metal)
    m.tri([u+.009,1.094,.446],[u-.022,1.176,.482],[u,1.113,.578],0x799aa0,M.metal)
    m.ellipsoid(u+.014,1.132,.624,.014,.011,.014,oscuro,M.rubber,4,2)
  }
}

function cajon(m,x,d,n){
  const c=fruta[n%fruta.length]
  m.box(x,.919,.492,d-.013,.147,.731,0xb18452,M.iroko)
  m.box(x,.991,.492,d-.048,.074,.695,tint(c,.7),M.plaster)
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const z=.759-j*.209,u=x+d*((i-1.5)*.216-.017*(j%2)),h=1.058+.048*j
    m.ellipsoid(u,h,z,d*.114,.098,.106,tint(c,.842+.075*((i+j)%4)),M.plaster,5,3)
    if(i===j)m.tri([u,h+.089,z],[u+.048,h+.149,z+.009],[u+.128,h+.101,z-.017],0x43652c,M.cloth)
  }
  paño(m,x,1.184,.419,.015,.29,oscuro,M.metal)
  paño(m,x,1.315,.438,.319,.161,oscuro,M.plaster)
  letters(m,n%3?'1,50':'2 KG',[x,1.322,.451],[1,0],.28,.162,blanco)
}

const perchas=new Set([3,8,10,11,12,14,15,19,23,26,27,29,33,34,38,43])
const cajas=new Set([1,7,13,16,21,30,32,48])

export function reparto(n){
  if(n===18)return 'asador'
  if(n>=45 && n<=47)return 'pescado'
  if(cajas.has(n))return 'fruta'
  if(perchas.has(n))return 'ropa'
}

// Los puestos profundos y sus vendedores solo se dibujan desde la plaza.
export function expositor(m,w,n,tipo){
  if(tipo==='ropa')return puestoRopa(m,w,n)
  if(tipo==='asador')return asador(m,w)
  const mar=tipo==='pescado',d=w/3
  m.box(0,.271,.431,w,1.229,.792,mar?0x277097:0x3c7254,M.plaster,false)
  m.box(0,.873,.413,w+.073,.081,.913,blanco,mar?M.marble:M.iroko)
  paño(m,0,.343,.839,w-.133,.645,mar?0x74a7b2:0xc99758,mar?M.porcelain:M.iroko)
  for(const i of [-1,0,1]){
    if(mar)pescados(m,i*d,d)
    else cajon(m,i*d,d,n*2+i)
  }
  const x=-w*.31
  m.box(x,1.755,.036,.048,.722,.047,metal,M.metal)
  m.box(x,2.053,.091,.336,.211,.107,metal,M.metal)
  paño(m,x,2.065,.149,.27,.112,oscuro,M.metal)
  letters(m,'0,00',[x,2.066,.159],[1,0],.215,.101,0x94e694,null,M.backlit)
}
