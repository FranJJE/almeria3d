import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M, tint } from './mesh.js'
import { vitrina } from './purchena-vanos.js'
import { jamones } from './puestos-mercado.js'

const metal=0x333237,crema=0xf2e5cf,barro=0xaa604a,laton=0xd6ac60
const blanco=0xfffbef,rosa=0xd8737d

// En las jambas hay un arranque de ladrillo visto a cada lado y una
// clave de piedra clara en el centro del arco rebajado.
export function dintelUlpiano(m,x,y,z,w,c,detalle){
  const n=detalle?9:5,h=Math.min(.235,w*.096)
  const punto=(j,u)=>{
    const t=j/n
    return [x+(w+u*.181)*(t-.5),y+u*.242+h*Math.sin(t*Math.PI),z]
  }
  for(let j=0;j<n;j++){
    const clave=j===(n-1)/2
    const a=clave?-.126:0,b=clave?1.163:1
    m.quad(punto(j,a),punto(j+1,a),punto(j+1,b),punto(j,b),clave?crema:j%2?tint(c,.933):c,M.brick)
  }
  for(const s of [-1,1]){
    paño(m,x+s*(w/2+.011),y-.113,z-.007,.273,.493,c,M.brick)
    if(detalle)m.box(x+s*(w/2+.011),y-.307,z,.383,.119,.182,crema,M.marble)
  }
}

function brazo(m,x,y,detalle){
  if(!detalle)return
  m.box(x,y,.364,.051,.056,.622,metal,M.metal)
  m.post(x,y-.222,.626,.275,.149,metal,M.metal,6,.086)
  m.post(x,y-.234,.626,.058,.132,0xffe6bd,M.lamp,6)
}

function toldo(m,x,w,h,tela,nombre,letras,detalle,d){
  const u=w/2,y=h-.44,l=x-u,r=x+u
  m.quad([l,y,d],[r,y,d],[r,h,.305],[l,h,.305],tela,M.cloth)
  m.box(x,y-.133,d,w,.291,.051,tela,M.cloth)
  if(nombre)letters(m,nombre,[x,y-.128,d+.031],[1,0],w-.325,.292,letras)
  if(!detalle)return
  m.box(x,h,.305,w,.169,.217,tint(tela,.78),M.metal)
  m.box(x,y-.273,d,w,.019,.058,letras,M.cloth)
  for(const s of [-1,1]){
    const p=x+s*(u-.134)
    m.tube([p,h-.704,.255],[p,y-.047,d-.023],.025,.025,metal,M.metal,4,false)
    m.tube([p,h-.677,.255],[p,h-.241,d*.58],.021,.021,metal,M.metal,4,false)
  }
}

function joyas(m,x,w){
  const c=0xeedab4
  m.box(x,.784,.246,w-.094,.067,.312,0x92755e,M.iroko)
  for(let i=0;i<4;i++){
    const u=x+w*(i-1.5)*.212,y=.967+(i%2)*.077
    m.post(u,.815,.243,y-.802,.114,i%2?crema:metal,M.plaster,6,.177)
    m.post(u,y,.243,.169,.173,i%2?crema:metal,M.plaster,6,.053)
    for(const s of [-1,1])m.tube([u+s*.098,y+.105,.322],[u,y-.027,.419],.011,.011,c,M.metal,4)
  }
}

function sombreros(m,x,w){
  for(const j of [0,1]){
    const y=.853+j*.653
    m.box(x,y,.294,w-.108,.064,.375,0x806344,M.iroko)
    for(let i=-1;i<=1;i++){
      const u=x+w*i*.286,c=i===j?0xb1895f:0xf0dcb0
      m.post(u,y+.038,.327,.039,.266,c,M.plaster,10)
      m.post(u,y+.061,.327,.226,.173,c,M.cloth,9,.146)
      m.post(u,y+.089,.327,.064,.175,metal,M.cloth,9)
    }
  }
}

function modas(m,x,w){
  paño(m,x,1.455,.151,w-.059,2.222,0xecc2b6,M.cloth)
  for(const i of [-1,0,1]){
    const u=x+w*i*.295,c=i<0?0xc6564a:i===0?0xeaab55:0x507682
    const y=2.042-(i+1)*.063
    m.tube([u-.194,y,.232],[u,y+.124,.234],.019,.019,laton,M.metal,4)
    m.tube([u+.194,y,.232],[u,y+.124,.234],.019,.019,laton,M.metal,4)
    m.quad([u-.202,y-.408,.269],[u+.202,y-.408,.269],[u+.174,y,.259],[u-.174,y,.259],c,M.cloth)
    m.quad([u-.324,y-.927,.263],[u+.324,y-.927,.263],[u+.159,y-.361,.259],[u-.159,y-.361,.259],c,M.cloth)
    m.box(u,y-.398,.289,.422,.042,.032,crema,M.cloth)
  }
}

function cafe(m,x,w){
  paño(m,x,1.408,.164,w-.08,1.323,0x483126,M.iroko)
  const tipos=['NATURAL','MEZCLA','DESCAFEINADO']
  for(let i=0;i<3;i++){
    const y=1.877-i*.416
    letters(m,tipos[i],[x,y,.176],[1,0],w-.196,.176,0xffdc90)
    paño(m,x,y-.123,.184,w*.587,.024,0xf2e3bf,M.metal)
  }
  m.box(x,.656,.292,w-.086,.11,.342,0x92755e,M.iroko)
  for(let i=-3;i<=3;i++){
    const u=x+w*i*.121,b=i*i%3===0?0xaf7743:0x805034
    m.post(u,.702,.296,.238,.098,b,M.plaster,6,.138)
    m.post(u,.941,.296,.028,.124,0x493423,M.dirt,6)
    paño(m,u,.824,.432,.118,.052,crema,M.plaster)
  }
}

function apertura(m,t,x,w,h,forma,detalle,puerta){
  const {color,techo,clase,rotulo}=forma
  const adorno=clase==='joyas'||clase==='modas'||clase==='sombreros'
  const bodega=clase==='jamones'||clase==='cafe'
  const mat=adorno?M.showcase:bodega?M.goods:M.grocers
  const fila=clase==='joyas'?2:t.kind==='fresh' && !bodega?2:0
  const top=h-.687
  m.at(pose(0,0,.286),()=>vitrina(m,x,w,top,puerta?.051:.297,color,mat,fila,detalle,puerta,.176))
  if(bodega && detalle)paño(m,x,top*.531,.119,w-.048,top*.87,0xdeb995,M.goods,[0,0,1,1])
  for(const s of [-1,1])paño(m,x+s*(w+.147)/2,top*.468,.283,.138,top*1.082,color,M.marble)
  if(detalle && !puerta){
    if(clase==='sombreros')sombreros(m,x,w)
    if(clase==='joyas')joyas(m,x,w)
    if(clase==='modas')modas(m,x,w)
    if(clase==='cafe')cafe(m,x,w)
    if(clase==='jamones')jamones(m,3,x-.354,2.127,.295)
    if(clase==='bodeguilla'){
      paño(m,x,1.27,.266,w,1.941,metal,M.rail,[0,0,w*.487,1])
      maceta(m,x,.293,.255,.218)
    }
  }
  if(clase==='arango'){
    paño(m,x,top*.507,.273,w,top-.189,0x837866,M.glass)
    m.box(x,-.193,.226,w+.156,.494,.428,0xd2c3ad,M.marble)
    if(detalle)for(const s of [-1,1])m.box(x+s*.111,1.191,.316,.036,.512,.077,laton,M.chrome)
  }
  if(clase==='sixtina')for(const s of [-1,1])m.box(x+s*w/2,1.247,.389,.036,2.27,.036,0xe387c5,M.lamp)
  if(techo)dintelUlpiano(m,x,top+.237,.292,w+.261,barro,detalle)
  if(puerta && rotulo==='CAMERINO'){
    for(const s of [-1,1])for(let j=0;j<11;j++)paño(m,x+s*(w/2+.073),.357+j*.188,.315,.041,.046,laton,M.lamp)
  }
}

function rotulacion(m,t,w,h,forma,detalle){
  const {color,tela,letras=blanco,rotulo=t.title,subtitulo,clase,techo}=forma
  const placa=techo && !tela,d=placa?.427:.384
  const y=h-(placa?.367:.333)
  if(clase==='market'){
    for(const s of [-1,1]){
      m.box(s*w/4,y,.319,w*.407,.686,.181,0xe1e1dc,M.marble)
      letters(m,rotulo,[s*w/4,y,.423],[1,0],w*.37,.342,letras)
    }
    m.box(0,1.718,.348,.491,1.874,.217,metal,M.metal)
    m.tube([0,2.313,.455],[0,2.313,.476],.206,.206,crema,M.plaster,12)
    letters(m,'PM',[0,2.301,.482],[1,0],.28,.234,metal)
    if(detalle)for(const [i,t] of ['CAFÉ','TAPAS','COPAS'].entries())
      letters(m,t,[0,1.737-i*.226,.469],[1,0],.434,.157,laton)
    return
  }
  m.box(0,y,d,w-(placa?.241:.052),placa?.473:.603,.196,color,M.metal)
  const texto=placa?.447:subtitulo?.489:.622
  letters(m,rotulo,[0,y+(subtitulo?.084:.012),d+.106],[1,0],w*.865,texto,letras)
  if(subtitulo)letters(m,subtitulo,[0,y-.167,d+.111],[1,0],w*.802,.196,letras)
  if(clase==='modas'){
    for(const s of [-1,1])m.box(s*(w/2-.121),y,.322,.053,.336,.063,rosa,M.lamp)
    if(detalle){
      m.box(-w/6,1.721,.417,.857,1.355,.083,laton,M.metal)
      paño(m,-w/6,1.721,.463,.783,1.284,0xc94741)
      for(const [i,t] of ['MARIBEL','MODAS','ELEGANCIA','Y ESTILO'].entries())
        letters(m,t,[-w/6,1.95-i*.145,.475],[1,0],.708,i?.117:.208,crema)
    }
  }
  if(detalle && clase==='cafe'){
    for(const s of [-1,1])for(let i=0;i<3;i++)paño(m,s*(w/2-.449),y+.135*(i-1),.491,.493,.063,laton,M.metal)
    paño(m,w/4,2.376,.318,w*.394,.364,0x5e4430)
    letters(m,'MAR DE CAFÉ',[w/4,2.382,.326],[1,0],w*.329,.321,crema)
  }
  if(detalle && clase==='sombreros'){
    m.box(-w/2+.126,h-.312,.854,.132,.823,1.227,0x326443,M.metal)
    for(const s of [-1,1])letters(m,'MARTÍNEZ',[-w/2+.126+s*.081,h-.317,.846],[0,-s],1.109,.261,blanco)
  }
}

export function bajoUlpiano(forma){
  return (m,t,w,h,detalle)=>{
    const {color,tela,tramos,techo,clase,letras=blanco,rotulo=t.title}=forma
    const n=tramos||Math.max(1,Math.round(w/3.009)),d=w/n
    const fondo=techo?0xf0dec5:color,puerta=forma.entrada??Math.floor((n-1)/2)
    const corrido=clase==='bodeguilla'
    paño(m,0,h*.5-.207,.072,w,h+.414,fondo,M.plaster)
    for(let j=0;j<n;j++){
      const u=d*((j+.5)-n*.5)
      apertura(m,t,u,d-(corrido?1.647:techo?.745:.413),h,forma,detalle,j===puerta)
      if(tela && !corrido)toldo(m,u,d-.157,h-.215,tela,j===puerta || clase==='santa'?rotulo:'',letras,detalle,forma.vuelo??1.163)
      if(!tela && !techo)brazo(m,u,h+.084,detalle)
    }
    if(corrido)toldo(m,0,w-.041,h-.145,tela,rotulo,letras,detalle,1.604)
    if(clase==='santa' && detalle)for(const s of [-1,1])maceta(m,s*(w*.5-.27),.017,.477,.207,0x71915e)
    if(!tela)rotulacion(m,t,w,h,forma,detalle)
    if(t.number && detalle){
      const x=w/2-.127
      m.box(x,2.241,.333,.212,.233,.065,0xe6e1d5,M.marble)
      letters(m,t.number,[x,2.252,.374],[1,0],.166,.216,0x26373e)
    }
    return true
  }
}

// El local del chaflán tiene también un vano en el paño sur, al lado
// de Bretones. Se dibuja aquí para mantener una sola ficha en el plano.
export function lateralArango(m,w,base,detalle){
  m.at(pose(w/2-1.812,base,0),()=>{
    paño(m,0,1.39,.012,3.588,4.282,0xf5ebd8)
    vitrina(m,-.464,1.687,2.632,.07,metal,M.grocers,0,detalle,true,-.019)
    dintelUlpiano(m,-.464,2.784,.166,1.865,barro,detalle)
    m.box(-.464,2.637,.165,1.698,.419,.072,metal,M.metal)
    letters(m,'ARANGO',[-.464,2.639,.209],[1,0],1.28,.281,crema)
    m.box(1.065,1.832,.171,.884,.282,.076,metal,M.metal)
    letters(m,'ARANGO',[1.065,1.833,.217],[1,0],.74,.172,crema)
    if(detalle)paño(m,1.662,1.584,.04,.176,4.025,0xdac29e,M.ashlar)
  })
}
