import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'
import { pose } from './math.js'
import { M } from './mesh.js'
import { vitrina } from './purchena-vanos.js'

const vino=0x5a231f,crema=0xeedbc1,basalto=0x4c4947,hierro=0x282727
const bronce=0xb29672,roble=0xa66438,miel=0xd79c5e,piedra=0xc4ad99
const luz=0xffd797

// Tres líneas inscritas en el círculo de la esquina que mira a la plaza.
function emblema(m,x,y){
  const punto=(i,r)=>[x+r*Math.cos(i*Math.PI/14),y+r*Math.sin(i*Math.PI/14),.071]
  for(let i=0;i<28;i++)m.quad(punto(i+1,.511),punto(i,.511),punto(i,.543),punto(i+1,.543),vino,M.metal)
  for(const [i,t] of ['LA','CUE','VA'].entries())
    letters(m,t,[x,y+(1-i)*.232,.074],[1,0],.766,.429,vino)
}

function aplique(m,x,y){
  m.box(x,y,.173,.215,.056,.326,bronce,M.metal)
  m.box(x,y-.033,.241,.179,.023,.163,luz,M.lamp)
}

function carta(m,x,y,menu){
  m.box(x,y,.087,.646,1.411,.152,vino,M.iroko)
  paño(m,x,y,.169,.575,1.342,menu?0xf9eedc:0x432d24)
  paño(m,x,y,.175,.587,.028,vino)
  for(let j=0;j<2;j++){
    const u=x+.131-j*.262
    for(let i=0;i<12;i++){
      const v=y+.587-i*.106
      if(menu)paño(m,u,v,.178,i%3?.209:.152,i%3?.012:.031,vino)
      else if(i%2)m.tube([u,v+.061,.173],[u,v+.061,.187],.091,.091,(i+j)%3?roble:miel,M.plaster,7)
    }
  }
}

function lampara(m,x,h){
  m.post(x,h-.406,-.617,.434,.014,hierro,M.metal,5)
  m.loft([[h-.693,.171,.171,x,-.617],[h-.508,.148,.148,x,-.617],
    [h-.393,.061,.061,x,-.617]],miel,M.iroko,9)
  m.post(x,h-.698,-.617,.037,.155,luz,M.lamp,9)
}

function comedor(m,w,h,primero){
  // La ventana de la plaza deja ver las sillas de respaldo curvo,
  // el pie de hierro de la mesa y las dos pantallas de fibra.
  for(const s of [-1,1]){
    lampara(m,s*w*.232,h)
    const x=s*.581
    for(const lado of [-1,1]){
      const u=x+lado*.174
      m.tube([u,.063,-.354],[u,.808,-.39],.019,.025,roble,M.iroko,4)
      m.tube([u,.063,-.72],[u,.525,-.668],.019,.024,roble,M.iroko,4)
    }
    m.box(x,.512,-.554,.412,.089,.415,primero?0x8a6e53:0x637b7a,M.cloth)
    m.box(x,.821,-.372,.414,.082,.046,miel,M.iroko)
    for(const lado of [-1,1])
      m.tube([x+lado*.189,.819,-.378],[x+lado*.214,.751,-.596],.042,.037,miel,M.iroko,5)
  }
  m.box(0,.801,-.753,1.056,.073,.758,miel,M.iroko)
  m.box(0,.436,-.753,.088,.783,.094,hierro,M.metal)
  m.box(0,.079,-.753,.498,.054,.521,hierro,M.metal)
}

function moldura(m,x,y,w,h,detalle){
  for(const s of [-1,1])m.box(x+s*(w/2+.088),y+h/2,.031,.071,h,.105,crema,M.marble)
  m.box(x,y+h,.041,w+.241,.121,.133,crema,M.marble)
  if(detalle)for(const d of [.022,.097])paño(m,x,y+h-d,.119,w+.097,.019,piedra,M.marble)
}

// La puerta entre las dos cartas da a Lachambre, bajo el letrero corto.
export function laCueva(m,t,w,h,detalle){
  const alto=h-.716
  vitrina(m,0,w,alto,.087,hierro,M.grocers,1,detalle,true,.778)
  m.box(0,h-.473,.063,w+.258,.518,.154,crema,M.marble)
  moldura(m,0,.071,w+.041,h-.284,detalle)
  letters(m,'La Cueva',[0,h-.364,.169],[1,0],w,.385,vino)
  letters(m,'de 1900',[0,h-.574,.169],[1,0],w,.371,vino)
  if(detalle)for(const s of [-1,1]){
    m.box(s*w*.47,alto/2,-.019,.094,alto,.146,hierro,M.metal)
    m.box(s*w*.287,alto-.264,-.614,.101,.529,.099,bronce,M.metal)
    m.post(s*w*.287,alto-.531,-.614,.051,.056,luz,M.lamp,7)
  }
  return true
}

function luna(m,w,h,zocalo,detalle,primera){
  const alto=h-.556
  vitrina(m,0,w,alto,zocalo,piedra,M.grocers,0,detalle,false,.89)
  paño(m,0,zocalo-.337,.074,w+.021,.675,basalto,M.marble)
  moldura(m,0,zocalo,w,h-zocalo-.363,detalle)
  if(!detalle)return
  for(const s of [-1,1])m.box(s*(w-.036)/2,(alto+zocalo)/2,.064,.043,alto-zocalo,.071,hierro,M.metal)
  m.at(pose(0,0,.292),()=>comedor(m,w,alto,primera))
}

// En la fachada larga se repiten dos lunas profundas. La tercera,
// más ancha, cambia de pavimento y arranca sobre el zócalo de piedra.
export function comedorCueva({m,w,i,filas=[],detalle,cota,top}){
  const lado=i===7,l=-w/2,d=lado?w:16.157
  const ventanas=lado?[[2.678,5.138,.137]]:[[3.477,5.645,.379],[6.346,8.648,.454],[9.544,15.645,.552]]
  const huecos=[...ventanas.map(([l,r])=>({l,r})),...filas]
  let inicio=0
  for(const {l:a,r:b} of [...huecos,{l:d,r:d}]){
    if(inicio>=d)break
    const ancho=a-inicio,x=l+(a+inicio)*.5
    paño(m,x,cota(x)+(lado?-.184:-.052),.027,ancho,.874,basalto,M.marble)
    if(detalle)for(let j=1;j<=9;j++)
      paño(m,x,top-.223-j*.301,.012,ancho,.014,piedra,M.marble)
    inicio=b
  }
  m.box(l+d/2,top-.109,.063,d,.233,.236,0xcac1b2,M.marble)
  for(const [a,b,z] of ventanas){
    const x=l+(a+b)*.5,y=cota(x)
    m.at(pose(x,y,0,0),()=>{
      if(b-a<3)luna(m,b-a,top-y,z,detalle,a<4)
      else{
        vitrina(m,0,b-a,top-y-.476,z,hierro,M.grocers,0,detalle,false,.933)
        paño(m,0,z-.338,.089,b-a,.676,basalto,M.marble)
        if(detalle)for(const u of [-1.483,0,1.483])
          m.box(u,(top-y+z-.449)/2,.056,.069,top-y-z-.441,.074,hierro,M.metal)
      }
    })
  }
  if(lado){
    if(detalle)for(const u of [6.358,10.392]){
      const x=l+u
      carta(m,x,cota(x)+1.597,u>8)
      aplique(m,x,top-.618)
    }
  }else{
    emblema(m,l+1.822,top-1.752)
    if(detalle)for(const u of [1.822,5.995,9.082])aplique(m,l+u,top-.924)
  }
  return huecos
}
