import { M, tint } from './mesh.js'
import { pose, TAU } from './math.js'
import { arco, paño } from './levante-arquitectura.js'
import { cruz, farolDePared, oculo, tejado } from './portadas.js'

const sombra=0x332a23,cal=0xe6d6ba,piedra=0xc9a775,caliza=0xe7c799
const madera=0x542a1e,hierro=0x352f27,ladrillo=0xda9c72

// El marco sale de las jambas, gira al pie de la hornacina y vuelve
// a subir hasta abrazarla. Dos filetes siguen la misma curva de piedra.
function guardapolvo(m,x,y,z,s,r,col){
  const punto=i=>[x-s*r*Math.sin(i*Math.PI/12),y-r*Math.cos(i*Math.PI/12),z]
  for(let i=0;i<6;i++)m.tube(punto(i),punto(i+1),.061,.061,col,M.marble,6,false)
  m.tube([s*.626,y,z],punto(6),.061,.061,col,M.marble,6,false)
}

function hornacina(m,detalle){
  paño(m,0,5.668,.146,1.869,2.104,piedra,M.ashlar)
  oculo(m,0,6.43,.167,.749,caliza,piedra,detalle,true)
  paño(m,0,5.769,.171,1.165,1.357,0x765c40,M.marble)
  oculo(m,0,6.434,.176,.578,piedra,0x6d5339,detalle,true)
  for(const s of [-1,1]){
    m.box(s*.729,5.816,.219,.246,1.345,.345,caliza,M.marble)
    m.box(s*.69,6.432,.263,.355,.077,.326,piedra,M.marble)
    m.box(s*1.162,4.619,.167,.793,.352,.328,piedra,M.marble)
    if(detalle){
      guardapolvo(m,s*1.131,5.316,.371,s,.423,caliza)
      guardapolvo(m,s*1.117,5.312,.368,s,.274,piedra)
      for(const [x,y,r] of [[1.429,5.178,.203],[1.281,5.554,.121],[.694,7.035,.176],[.487,7.311,.123]])
        oculo(m,x*s,y,.233,r,piedra,caliza,true)
    }
  }
  arco(m,0,6.442,.353,.651,.121,caliza,16)
  m.post(0,4.789,.416,.257,.206,piedra,M.marble,10,.463)
  m.post(0,5.034,.416,.09,.474,caliza,M.marble,10)
  // Pequeña talla de piedra bajo el arco, visible desde el callejón.
  m.post(0,5.126,.395,.741,.179,cal,M.marble,9,.096)
  m.ellipsoid(0,5.946,.389,.091,.119,.086,caliza,M.marble,7,5)
  if(detalle){
    for(const s of [-1,1])m.tube([s*.129,5.776,.395],[s*.081,5.544,.481],.056,.042,caliza,M.marble,6)
    m.ellipsoid(0,7.487,.228,.281,.347,.13,piedra,M.marble,8,6)
    oculo(m,0,7.469,.358,.149,caliza,piedra,true)
    cruz(m,0,7.687,.304,.456,caliza)
  }
}

function roseton(m,detalle){
  const y=9.27
  oculo(m,0,y,.119,.526,piedra,sombra,detalle)
  if(!detalle)return
  for(let i=0;i<14;i++){
    const a=TAU*i/14
    m.tube([0,y,.392],[.621*Math.cos(a),y+.621*Math.sin(a),.224],.014,.016,hierro,M.metal,5,false)
  }
  for(const d of [.349,.554])for(let i=0;i<16;i++){
    const p=j=>[d*Math.cos(j*TAU/16),y+d*Math.sin(j*TAU/16),.399-d*.213]
    m.tube(p(i),p(i+1),.016,.016,hierro,M.metal,5,false)
  }
}

export function portadaPuras(m,detalle){
  const w=2.499
  m.box(0,.039,.253,w+.459,.105,.499,cal,M.marble)
  paño(m,0,2.052,.049,w+.149,4.114,sombra)
  for(const s of [-1,1]){
    const x=s*1.48
    m.box(s*w*.249,2.052,.071,w*.487,3.911,.064,madera,M.iroko)
    m.box(x,2.211,.105,.383,4.443,.239,piedra,M.ashlar)
    m.box(x,.446,.223,.504,.883,.212,piedra,M.marble)
    m.box(x,.93,.257,.551,.097,.241,caliza,M.marble)
    for(const [y,b,d] of [[4.042,.53,.318],[4.281,.577,.367],[4.484,.729,.412],[4.588,.807,.454]])
      m.box(x,y,d*.439,b,.112,d,caliza,M.marble)
    m.box(x,4.195,.221,.523,.311,.257,piedra,M.marble)
    if(!detalle)continue
    for(const u of [-.126,0,.126])m.box(x+u,2.481,.248,.041,2.941,.044,caliza,M.marble)
    for(let i=1;i<6;i++)paño(m,s*(.021+i*.206),2.055,.111,.011,3.911,0x3e231d,M.iroko)
    for(const y of [.394,1.227,2.242,3.616])for(let i=0;i<4;i++)
      m.box(s*(.19+i*.286),y,.128,.037,.042,.032,hierro,M.metal)
    m.box(s*.113,1.296,.151,.093,.48,.081,hierro,M.metal)
    farolDePared(m,s*1.913,4.156,hierro)
  }
  m.box(0,4.217,.124,2.64,.322,.292,piedra,M.marble)
  for(const y of [4.041,4.387])m.box(0,y,.191,2.893,.097,.343,caliza,M.marble)
  m.box(0,4.663,.123,2.787,.534,.207,piedra,M.marble)
  if(detalle)for(let i=-5;i<=5;i++)
    m.ellipsoid(i*.219,4.322+.05*Math.sin(i*1.46),.348,.128,.101,.121,caliza,M.marble,6,4)
  hornacina(m,detalle)
  roseton(m,detalle)
}

// Los vanos altos y los inferiores llevan celosías. El arco de ladrillo
// se adelanta ligeramente respecto al plano de la celosía.
function vano(m,x,y,r,h,detalle){
  paño(m,x,y+h/2,.055,2*r,h,sombra,M.plain)
  oculo(m,x,y+h,.059,r,ladrillo,sombra,detalle,true)
  arco(m,x,y+h,.136,r+.012,.154,0xd78d5a,detalle?14:7)
  m.box(x,y-.05,.103,r*2+.224,.115,.213,caliza,M.ashlar)
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*(r+.062),y+h/2,.072,.126,h,.153,0xb87f58,M.brick)
  const n=Math.ceil(r/.071)
  for(let i=1;i<n;i++){
    const u=r*(2*i/n-1),alto=h+Math.sqrt(r*r-u*u)
    m.box(x+u,y+alto/2,.104,.033,alto,.043,0x67564a,M.metal)
  }
  for(let i=.117;i<h+r;i+=.216){
    const w=i<h?2*r:2*Math.sqrt(r*r-(i-h)**2)
    m.box(x,y+i,.114,w,.041,.046,0x877363,M.metal)
  }
  m.box(x,y+h+r+.131,.162,.137,.199,.115,hierro,M.metal)
}

export function torrePuras(m,detalle){
  const ancho=7.186,alto=6.522,r=ancho/2
  for(let k=0;k<4;k++){
    const giro=k*Math.PI/2
    m.at(pose(-r*Math.sin(giro),0,r*Math.cos(giro),giro),()=>{
      paño(m,0,alto*.5-.092,0,ancho,alto+.222,ladrillo,M.buffBrick,[0,0,2.335,2.521])
      for(const x of [-2.661,0,2.661]){
        m.box(x,3.314,.066,.614,6.247,.157,0xd69972,M.buffBrick)
        for(const y of [4.306,4.566,6.017])m.box(x,y,.094,.744,.119,.284,0xe4b18b,M.brick)
        if(detalle)for(let i=0;i<28;i++)paño(m,x,.438+i*.196,.149,.615,.016,0xb27c5c)
      }
      for(const s of [-1,1]){
        vano(m,s*1.331,.318,.402,.654,detalle)
        vano(m,s*1.331,1.871,.681,2.554,detalle)
      }
      for(const [y,ancho,tono] of [[.101,.147,0xca9a71],[6.128,.181,0xbb825f],[6.273,.312,0xdfa882]])
        m.box(0,y,.052,7.183,.141,ancho,tono,M.brick)
      if(detalle)for(let i=-11;i<=11;i++)
        m.box(i*.298,6.391,.19,.152,.151,.284,tint(ladrillo,.917),M.iroko)
    })
  }
  m.box(0,6.502,0,7.791,.137,7.791,0x794634,M.iroko)
  tejado(m,0,6.585,0,7.836,7.836,1.01,false,0x975338)
  cruz(m,0,7.472,0,1.113,hierro)
}
