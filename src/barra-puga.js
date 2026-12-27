import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'

const roble=0x5d331c,nogal=0x39211b,oro=0xc39c59,acero=0xbeb9ac
const cal=0xfff1d8,blanco=0xfffaf0

function balda(m,x,y,z,n,fila){
  const paso=.138,w=paso*n+.124
  m.box(x,y-.033,z,w,.066,.291,nogal,M.iroko)
  for(const s of [-1,1])m.box(x+s*w*.437,y-.111,z-.025,.058,.164,.229,roble,M.iroko)
  const tonos=[0x3e241e,0x243523,0x371517,0x706025,0x88572c,0x313823]
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*paso,k=(i+fila*2+Math.floor(i*.24))%tonos.length
    const c=tonos[k],h=(fila===2?.188:.234)+.007*(k%3)
    m.post(u,y,z,h,.054,c,M.glass,7)
    m.post(u,y+h,z,.067,.054,c,M.glass,7,.021)
    m.post(u,y+h+.064,z,.085,.023,k%2?oro:0x9a3930,M.metal,6)
    m.post(u,y+.041,z,h*.556,.055,k%3===1?oro:cal,M.plain,7)
    paño(m,u,y+.086,z+.057,.053,.025,k%3===1?nogal:c)
  }
}

function jamon(m,x,y,z,g){
  const carne=g?0xaf6432:0xb87637
  m.tube([x,y+.093,z],[x,y-.229,z],.007,.019,0x7d6038,M.metal,6,false)
  m.post(x,y-.298,z,.241,.043,0xf2daac,M.plaster,7,.027)
  m.post(x,y-.241,z,.138,.049,g?0x2d683f:0x943425,M.plain,7)
  const anillos=[[-.903,.031],[-.873,.159],[-.738,.193],[-.513,.142],[-.29,.041]]
  m.loft(anillos.map(([h,r])=>[y+h,r,r*.638,x-.144*h*h,z]),carne,M.plaster,9)
  m.tube([x-.132,y-.787,z+.081],[x-.048,y-.436,z+.073],.076,.016,0xe0b363,M.plaster,7)
  m.tube([x-.129,y-.843,z+.026],[x-.161,y-.946,z+.026],.087,.059,0xeee2be,M.linen,7)
}

function platos(m,x,z,tipo){
  const c=[0xc48237,0x8e4529,0xc0ad76,0x6a8850][tipo]
  m.post(x,1.058,z,.029,.126,cal,M.porcelain,12,.162)
  m.post(x,1.087,z,.007,.139,blanco,M.porcelain,12)
  for(let i=0;i<6;i++)m.ellipsoid(x+.08*Math.sin(i),1.109,z+.08*Math.cos(i),.043,.032,.039,
    tint(c,i%2?1.27:.917),M.plaster,6,3)
}

function grifo(m,x,z){
  const base=1.054
  const anillos=[[0,.133],[.094,.088],[.177,.074],[.23,.12],[.386,.12],[.45,.074],
    [.505,.134],[.543,.117],[.623,.093],[.657,.128],[.724,.12],[.818,.022]]
  m.loft(anillos.map(([h,r])=>[base+h,r,r,x,z]),blanco,M.porcelain,12)
  m.post(x,base+.568,z,.067,.117,acero,M.chrome,12)
  m.post(x,base+.029,z,.022,.131,acero,M.chrome,12)
  m.tube([x,base+.301,z+.116],[x,base+.301,z+.124],.076,.068,0x39835e,M.metal,12)
  m.tube([x,base+.301,z+.124],[x,base+.301,z+.137],.056,.051,oro,M.metal,12)
  for(const s of [-1,1]){
    m.tube([x,base+.467,z],[x+s*.201,base+.467,z],.028,.028,acero,M.chrome,7)
    m.post(x+s*.205,base+.347,z,.121,.023,acero,M.chrome,7)
    m.post(x+s*.196,base+.476,z,.172,.028,nogal,M.iroko,7,.039)
  }
}

export function barra(m,r){
  const x=.429,z=1.088,w=6.131
  m.box(x,.494,z,w-.122,.988,.556,roble,M.iroko)
  m.box(x,.984,z,w,.146,.792,0xfffcf4,M.marble)
  m.box(x,.897,z+.307,w,.069,.112,oro,M.metal)
  m.box(x,.104,z,w-.041,.207,.623,nogal,M.iroko)
  m.box(x,.276,z+.351,w-.159,.046,.048,oro,M.metal)
  r.block(x,z,w,.813,1.067)
  for(let i=-5;i<=5;i++){
    const u=x+i*.545
    paño(m,u,.535,z+.288,.426,.541,nogal,M.iroko)
    paño(m,u,.535,z+.292,.352,.478,0x8c4c26,M.iroko)
  }
  // Ala corta y cámara de la plancha. Dejar paso al comedor por
  // la izquierda y al personal por el espacio detrás del mostrador.
  m.box(3.133,.466,-.054,.63,.94,1.839,roble,M.iroko)
  m.box(3.133,.979,-.132,.711,.157,1.651,blanco,M.marble)
  r.block(3.133,-.054,.697,1.824,1.053)
  m.box(-2.223,.43,.042,.729,.86,1.562,acero,M.metal)
  m.box(-2.223,.891,.029,.797,.084,1.588,0x303235,M.metal)
  m.box(-2.224,2.095,.026,.833,.288,1.486,acero,M.metal)
  m.box(-2.225,2.986,.024,.44,1.678,.809,0x736d63,M.metal)
  r.block(-2.223,.045,.797,1.588)
  m.box(.455,.467,-.448,4.729,.942,.584,acero,M.metal)
  m.box(.455,.971,-.453,4.755,.097,.642,blanco,M.marble)
  r.block(.455,-.449,4.75,.65,1.056)
  for(let i=0;i<4;i++)platos(m,-1.993+i*.48,1.148,i)
  for(const u of [-2.332,-.171])for(const v of [.846,1.321])
    m.post(u,1.051,v,.377,.018,acero,M.metal,6)
  m.box(-1.251,1.438,1.086,2.196,.036,.562,0x9aada9,M.metal)
  for(let i=0;i<6;i++)m.post(-.617,1.457+i*.028,1.064,.026,.135,blanco,M.porcelain,10,.15)
  grifo(m,.228,.981)
  for(const u of [.797,1.101,1.864,2.517]){
    m.post(u,1.056,1.19,.01,.054,cal,M.chrome,7)
    m.post(u,1.062,1.19,.074,.008,acero,M.chrome,6)
    m.post(u,1.136,1.19,.095,.044,0xe4c99c,M.glass,8,.059)
  }
  for(const x of [-1.12,-.686,2.411,2.845,3.288])jamon(m,x,2.897,.471,x>0)
  // Tirantes de hierro y tablero continuo detrás de la colección.
  m.box(.26,3.519,.063,5.975,1.722,.084,0xffecd4,M.tile)
  m.box(.26,2.733,-.335,5.997,.113,.871,roble,M.iroko)
  for(const x of [-2.341,.502,2.781])m.post(x,2.791,.383,1.594,.017,0x333237,M.metal,6)
  for(let j=0;j<3;j++)balda(m,.26,2.881+j*.491,.251,[42,37,29][j],j)
  m.box(.386,2.731,.339,2.296,.266,.153,0xe5c899,M.marble)
  letters(m,'CASA FUNDADA EN 1870',[.386,2.724,.42],[1,0],2.152,.207,nogal)
  r.person(1.549,.288,Math.PI,4)
}
