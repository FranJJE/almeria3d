import { M, tint } from './mesh.js'
import { along, cross, diff, nearest, pose, smooth, TAU, unit } from './math.js'
import { paving, ribbon, surface } from './suelo.js'

const bronce=0x4c5853,patina=0x526962,oscuro=0x34433b,dorado=0xc89949
const cal=0xfff0d7,marfil=0xe6d6bd,arena=0xdbc0a3,verde=0x406036
const jardin=[[-22.18,-2.885],[-20.283,-5.275],[-16.775,-6.688],[-14.164,-6.385],[-12.519,-4.517],
  [-10.847,-.919],[-7.801,2.414],[-2.472,5.964],[-.322,7.268],[2.806,9.931],[5.729,11.301],
  [7.515,12.809],[8.157,13.794],[8.09,14.673],[7.245,15.112],[5.521,14.257],[-7.562,7.892],
  [-17.687,2.074],[-20.833,.072],[-22.123,-1.358]]

function cabeza(m){
  m.ellipsoid(0,1.602,.119,.191,.209,.179,bronce,M.metal,14,9)
  m.ellipsoid(0,1.656,.076,.198,.168,.17,oscuro,M.metal,14,8)
  m.ellipsoid(0,1.623,-.099,.089,.092,.084,oscuro,M.metal,9,6)
  m.ellipsoid(0,1.514,.204,.156,.109,.106,bronce,M.metal,10,5)
  m.ellipsoid(0,1.585,.286,.034,.049,.043,tint(bronce,1.13),M.metal,8,4)
  m.ellipsoid(0,1.533,.299,.053,.008,.008,oscuro,M.metal,8,4)
  for(const s of [-1,1]){
    m.ellipsoid(.178*s,1.578,.091,.027,.048,.041,patina,M.metal,7,5)
    m.ellipsoid(.075*s,1.627,.284,.037,.011,.014,oscuro,M.metal,7,4)
    m.ellipsoid(.086*s,1.574,.231,.076,.067,.042,bronce,M.metal,9,5)
    m.tube([.036*s,1.661,.287],[.126*s,1.682,.227],.013,.009,bronce,M.metal,6)
  }
}

// Las puntas de los pliegues descansan sobre las rodillas. La arista
// del dobladillo continúa por detrás de la cara visible del delantal.
function delantal(m){
  const perfil=[[.468,.353,.836,.096],[.534,.381,.871,.119],[.748,.411,.811,.147],
    [.889,.417,.774,.194],[1.016,.356,.644,.241],[1.121,.341,.543,.194],[1.161,.292,.477,.168]]
  const punto=([y,l,z,d],j)=>{
    const u=j/9,k=Math.cos(u*10+.4)
    return [l*u,y+.019*k-.023*u,z-u*u*d+.019*k]
  }
  for(let i=0;i<perfil.length;i++)for(let j=-9;j<=9;j++){
    const a=perfil[i],b=perfil[Math.max(0,i-1)],c=perfil[Math.min(perfil.length-1,i+1)]
    const du=diff(punto(a,j+1),punto(a,j-1)),dv=diff(punto(c,j),punto(b,j))
    const k=m.vertex(punto(a,j),unit(cross(du,dv)),bronce,M.metal)
    if(i && j> -9){
      m.index(k-20,k-19,k)
      m.index(k-20,k,k-1)
    }
  }
  for(let j=-9;j<9;j++){
    const a=punto(perfil[0],j),b=punto(perfil[0],j+1)
    a[2]-=.013;b[2]-=.013
    m.tube(a,b,.021,.021,patina,M.metal,5,false)
  }
}

// La figura de La Espera incorpora el asiento. Los pies y las manos
// descansan por delante de los costados del sillón, a nivel del suelo.
export function espera({m,at,rect},u,v,y){
  const ang=.362
  at(u,v,ang,()=>m.at(pose(0,y,0),()=>{
    m.box(0,.419,-.098,1.133,.868,.862,0x59645b,M.metal)
    m.box(0,.939,-.427,1.116,.247,.184,bronce,M.metal)
    for(const s of [-1,1]){
      const x=.486*s
      m.box(x,.888,-.092,.157,.148,.839,patina,M.metal)
      m.box(x,.966,-.092,.169,.049,.833,bronce,M.metal)
      const pie=s*.217
      m.ellipsoid(pie,.063,.732,.176,.067,.314,oscuro,M.metal,10,5)
      m.ellipsoid(pie,.111,.751,.169,.065,.258,patina,M.metal,10,5)
      m.loft([[.106,.198,.267,pie,.654],[.169,.184,.224,pie,.636],[.206,.161,.181,pie,.607],
        [.456,.163,.161,pie,.563],[.756,.191,.213,pie,.532],[.84,.161,.156,pie,.526]],patina,M.metal,12)
      m.ellipsoid(pie,.719,.331,.222,.213,.447,bronce,M.metal,11,6)
    }
    m.loft([[.701,.394,.43,0,.169],[.887,.446,.497,0,.171],[1.113,.446,.414,0,.096],
      [1.281,.411,.366,0,.079],[1.357,.361,.278,0,.051],[1.426,.251,.225,0,.072],
      [1.471,.139,.129,0,.111]],bronce,M.metal,17)
    delantal(m)
    for(const s of [-1,1]){
      m.ellipsoid(s*.138,1.231,.266,.214,.135,.158,bronce,M.metal,13,7)
      const codo=[s*.469,1.05,.014],mano=[s*.495,.982,.317]
      m.tube([s*.283,1.246,.037],codo,.158,.131,bronce,M.metal,10)
      m.ellipsoid(s*.289,1.256,.079,.148,.127,.178,bronce,M.metal,12,6)
      m.ellipsoid(...codo,.128,.132,.133,bronce,M.metal,10,5)
      m.tube(codo,mano,.118,.077,bronce,M.metal,10)
      m.ellipsoid(...mano,.089,.067,.095,bronce,M.metal,10,6)
      m.tube([s*.449,1.007,.284],[s*.407,.957,.365],.039,.021,bronce,M.metal,6)
      for(let j=0;j<4;j++){
        const d=mano[0]+s*(j-1.6)*.031
        m.tube([d,.981,.372],[d,.898+.006*j,.389],.023,.018,bronce,M.metal,6)
      }
    }
    cabeza(m)
  }))
  rect(u,v+.182,1.139,1.584,1.828,ang)
}

function inmaculada({m,at,rect},u,v){
  const giro=2.867
  at(u,v,giro,()=>{
    m.box(0,.632,0,.788,1.221,.758,arena,M.granito)
    for(const [y,w,h,c] of [[.348,.942,.139,arena],[1.173,.883,.156,marfil],[1.297,.995,.126,cal],
      [1.407,.814,.095,marfil],[3.906,.79,.093,marfil],[4.015,.672,.158,cal]])
      m.box(0,y,0,w,h,w,c,M.marble)
    const perfil=[[1.43,.374],[1.501,.337],[1.587,.241],[1.698,.286],[1.744,.258],[1.812,.212],
      [3.511,.181],[3.538,.227],[3.638,.185],[3.748,.273],[3.838,.357]]
    m.loft(perfil.map(([y,r])=>[y,r,r]),cal,M.marble,16)
    for(let i=0;i<8;i++){
      const a=i*TAU/8
      m.ellipsoid(.258*Math.cos(a),3.782,.258*Math.sin(a),.089,.149,.093,marfil,M.marble,7,5)
      m.ellipsoid(.196*Math.cos(a),4.161,.196*Math.sin(a),.115,.137,.106,cal,M.marble,7,4)
    }
    m.loft([[4.209,.233,.202],[4.379,.195,.186,.038,.019],[4.727,.168,.153,-.046,0],
      [5.016,.22,.186],[5.12,.099,.085]],cal,M.marble,13)
    m.tube([-.171,4.467,.031],[.189,4.938,.091],.083,.116,marfil,M.marble,8)
    m.ellipsoid(0,5.183,.033,.122,.153,.127,marfil,M.marble,10,6)
    for(const s of [-1,1])m.tube([.157*s,4.826,.073],[.014*s,5.023,.206],.071,.035,cal,M.marble,7)
    m.ellipsoid(.041,5.199,-.043,.139,.164,.127,cal,M.marble,10,6)
    for(let j=0;j<4;j++){
      const y=4.383+j*.123
      m.tube([-.174,y-.128,.115],[.147,y+.114,.159],.023,.031,marfil,M.marble,6)
    }
    for(let i=0;i<12;i++){
      const a=i*TAU/12,c=Math.cos(a),s=Math.sin(a)
      m.tube([.141*c,5.211+.141*s,-.056],[.282*c,5.211+.282*s,-.058],.018,.009,oscuro,M.metal,5)
      m.ellipsoid(.284*c,5.211+.284*s,-.061,.026,.031,.028,dorado,M.metal,5,3)
    }
  })
  rect(u,v,.965,.949,5.527,giro)
}

function poda({m,at,prop},x,z,h){
  at(x,z,0,()=>{
    m.post(0,.18,0,h-.362,.114,0x806344,M.bark,8,.047)
    for(let i=0;i<4;i++){
      const s=i%2?1:-1,d=.202+.14*(i%3)
      m.tube([0,h-.57-.519*i,0],[d*s,h-.537*i,.051],.06,.044,0x89724b,M.bark,6)
      m.ellipsoid(d*s*(i?.834:0),h-i*.56,0,.627,.341,.629,tint(verde,1-.065*i),M.grass,10,5)
    }
  })
  prop(x,z,.138,h)
}

// El centro del parterre forma un pequeño caballón. Compartir perfil
// en el césped, en el apoyo del peatón y en los focos rasantes.
function loma(u,v){
  let d=2.263
  for(let i=0;i<jardin.length;i++)d=Math.min(d,nearest(u,v,jardin.at(i-1),jardin[i]).d)
  return .458*smooth(.031,2.263,d)
}

export function parterre(site){
  const {m,h,at,rng,city,p}=site
  const alto=(x,z)=>h(x,z)+loma(x,z)
  const suelo={...site,h:alto,on:(x,z,y)=>[x,alto(x,z)+y,z]}
  paving(suelo,jardin,0x8b9b57,M.grass,.262,2.486,[],.656)
  surface(suelo,jardin,.262)
  ribbon(site,jardin,.389,0x425734,M.grass,.162,true,.344)
  for(const [i,b] of jardin.entries()){
    const a=jardin.at(i-1),n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.499)
    for(let j=0;j<n;j++){
      const [x,z]=along(a,b,j/n)
      m.ellipsoid(x,h(x,z)+.489,z,.363,.19+rng()*.087,.332,tint(verde,.714+rng()*.442),M.grass,6,3)
    }
  }
  for(const [x,z] of [[-18.311,-4.877],[-13.721,-1.014],[-5.852,5.794],[-2.417,8.398],[2.122,11.318]]){
    const flor=[0xd63438,0xce1934,0xfd8f65,0xffe6ac,0xe73838]
    for(let i=0;i<31;i++){
      const a=2.4*i,r=Math.sqrt(i/31),u=x+1.079*r*Math.cos(a),v=z+.673*r*Math.sin(a)
      const altura=alto(u,v)+.416+rng()*.108
      m.ellipsoid(u,altura-.11,v,.171,.164,.171,0x54732b,M.grass,5,3)
      m.ellipsoid(u,altura,v,.123,.119,.11,flor[i%5],M.plain,5,3)
    }
  }
  for(const [x,z] of [[-16.539,-3.556],[-14.434,1.029],[-11.083,1.182],[-7.062,4.593],[-3.359,7.927],[3.963,12.404]]){
    at(x,z,0,()=>{
      const y=loma(x,z)
      m.post(0,y+.183,0,.194,.141,0xa9a096,M.metal,8)
      m.post(0,y+.376,0,.069,.136,0xffdfa8,M.lamp,8,.061)
    })
  }
  poda(site,6.205,13.378,2.566)
  poda(site,-.347,9.491,2.922)
  inmaculada(site,-9.132,3.093)
  city.fixture(p(-9.132,3.093),site.y+h(-9.132,3.093)+1.347,.67)
}
