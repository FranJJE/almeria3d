import { balconera, vuelo } from './escaparates-centro.js'
import { alturaZocalo, sobreZocalo } from './fincas.js'
import { banderas } from './fotografia.js'
import { letters } from './lettering.js'
import { contorno, frente, paño } from './levante-arquitectura.js'
import { alta, fincasCentro } from './locales-centro.js'
import { offset, pose } from './math.js'
import { placaCalle } from './mendez-nunez.js'
import { M } from './mesh.js'
import { cristalera, ventana } from './ventanas.js'

const cal=0xfff9ea,gris=0x9b9790,marfil=0xede4d4,metal=0x5b5754,piedra=0xc6b7a9
const verde=0x1d9a51,azul=0x2755a2,cristal=0x506273

function puertaIAJ(m,t,w,h,detalle){
  paño(m,0,h*.5,.056,w,h,metal,M.metal)
  cristalera(m,0,.03,w-.146,h-.114,0x353639,0x364847,detalle)
  m.box(0,h-.352,.43,w+.142,.542,.983,gris,M.metal)
  m.box(0,h-.062,.427,w+.217,.066,1.036,metal,M.metal)
  if(detalle){
    letters(m,'INSTITUTO ANDALUZ',[0,h-.225,.946],[1,0],w-.554,.167,cal)
    letters(m,'DE LA JUVENTUD',[0,h-.451,.946],[1,0],w-.721,.17,cal)
    m.box(0,h-.637,.471,w-.273,.021,.093,0xffdb94,M.lamp)
  }
  return true
}

function vinilo(m,x,y,w,h,detalle){
  paño(m,x,y,.045,w+.126,h+.108,metal,M.metal)
  paño(m,x,y,.068,w,h,verde,M.glass)
  if(!detalle)return
  if(w>3)m.box(x,y,.092,.063,h,.077,0x255341,M.metal)
  // Las grandes aes blancas de la Junta se repiten en los dos frentes.
  const q=(u,v)=>[x+u,y+v,.141]
  m.quad(q(-.456,-.497),q(-.262,-.497),q(.115,.498),q(-.075,.498),cal,M.plain)
  m.quad(q(.274,-.497),q(.461,-.497),q(.077,.498),q(-.111,.498),cal,M.plain)
  m.tri(q(-.161,-.219),q(.368,-.481),q(.246,-.194),cal,M.plain)
}

const paños=[[4.625,8.248],[8.712,13.493],[13.967,20.631]]
function juventud({m,i,w,y,top,cota,detalle}){
  paño(m,0,(y+top)/2,0,w,top-y,piedra,M.marble,[0,0,w/3,(top-y)/3])
  const h=top-.336
  for(const [l,r] of i===6?paños:[[.541,2.857]]){
    const x=(l+r-w)*.5,pie=cota(x)+.576
    vinilo(m,x,(h+pie)*.5,r-l,h-pie,detalle)
    m.box(x,pie-.14,.052,r-l+.189,.148,.172,marfil,M.marble)
    m.box(l-w/2-.224,(top+y)/2,.053,.317,top-y,.186,gris,M.marble)
  }
  if(i===6){
    banderas(m,6.476-w/2,h-.17,.225,.526)
    if(detalle){
      placaCalle(m,w/2-.669,top-.691,'GENERAL TAMAYO')
      m.box(4.884-w/2,h-1.11,.21,.357,.506,.052,cal,M.metal)
      letters(m,'23',[4.884-w/2,h-1.112,.245],[1,0],.238,.207,verde)
    }
  }else{
    // El portal de la torre y los cierres de Martínez Campos quedan
    // después del ventanal corto que gira en la esquina.
    if(detalle)placaCalle(m,.393-w/2,top-.604,'MARTÍNEZ CAMPOS')
    const u=4.322-w/2
    cristalera(m,u,cota(u),2.408,h-cota(u),metal,0x373a35,detalle)
    m.box(u,h,.315,2.718,.199,.753,cal,M.marble)
    const n=Math.max(1,Math.round((w-6)/4.539)),d=(w-6)/n
    for(let j=0;j<n;j++){
      const a=6+d*(j+.5)-w/2,b=cota(a)
      paño(m,a,(b+h)*.5-.065,.062,d-.448,h-b+.133,gris,M.shutter,[0,0,1.2,2.36])
    }
  }
  m.box(0,top-.171,.069,w,.352,.187,piedra,M.marble)
}

function bajosIAJ(m,w,base,detalle){
  for(const [l,r] of [[.218,4.145],...paños]){
    const x=(l+r-w)*.5
    ventana(m,x,base+1.489,.067,r-l,2.226,gris,cristal,detalle,Math.ceil((r-l)/1.44))
    m.box(l-w/2-.205,base+1.497,.067,.328,3.022,.182,gris,M.marble)
  }
  m.box(0,base+2.974,.251,w,.342,.65,metal,M.metal)
  m.box(0,base+3.156,.289,w,.084,.775,marfil,M.marble)
}

// La pieza alta del Catastro arranca tres metros más atrás que los
// bajos. El vuelo devuelve los huecos al plano de la calle sin cambiar
// el contorno de colisión, la altura de la torre ni las fincas del patio.
function torre({m,base,top,w,plantas,detalle}){
  const fondo=3.092,ancho=w+1.777,alto=top-base,centro=(top+base)/2
  m.box(0,centro,fondo/2,ancho,alto,fondo,marfil,M.plaster)
  m.at(pose(0,0,fondo,0),()=>{
    bajosIAJ(m,ancho,base,detalle)
    const n=plantas-1,h=(alto-3.68)/n
    const pilares=[-.489,-.327,-.216,-.057,.196,.487]
    for(let k=1;k<pilares.length;k++){
      const x=ancho*(pilares[k]+pilares[k-1])/2,d=ancho*(pilares[k]-pilares[k-1])-.671
      paño(m,x,centro+1.312,.044,d,alto-3.733,0xaaa79c,M.plaster,[0,0,d/3,alto/3])
      for(let j=0;j<n;j++){
        const a=base+3.282+j*h,y=a+h*.586,orden=(j*19+k*7)%29,b=h*.503
        ventana(m,x,y,.062,d,b,0xe5e2dc,orden%3?cristal:0x394659,detalle,Math.ceil(d/1.316))
        paño(m,x,a,.073,d,.127,marfil)
        if(!detalle)continue
        const c=b*(orden%7)*.154
        if(c>.098)paño(m,x,y+(b-c)/2,.169,d,c,0xd4d3c9,M.shutter,[0,0,d*.89,c])
        if(orden%8===1 || j===0 && k%2===0){
          const u=x-d*.26
          m.box(u,a+.451,.309,.824,.556,.393,0xddd8cd,M.metal)
          paño(m,u-.082,a+.451,.52,.473,.389,metal,M.shutter)
        }
      }
    }
    for(const x of pilares)m.box(x*ancho,centro+1.32,.081,.592,alto-3.709,.26,marfil,M.marble)
    m.box(0,top-.527,.062,ancho,.14,.312,gris,M.marble)
    m.box(0,top-.066,.059,ancho,.149,.301,cal,M.marble)
    if(detalle)for(let k=0;k<23;k++)paño(m,ancho*(k-11)/23,top-.283,.082,.713,.258,metal)
  })
}

function clinica(m,t,w,h,detalle){
  cristalera(m,0,0,w,h-.453,cal,0x7d969c,detalle)
  m.box(0,h-.289,.116,w,.624,.301,cal,M.metal)
  m.box(0,h-.602,.124,w,.044,.319,azul,M.metal)
  if(detalle){
    letters(m,'CABA',[-w*.241,h-.301,.289],[1,0],w*.348,.408,azul)
    letters(m,'CLÍNICAS DENTALES',[w*.172,h-.301,.289],[1,0],w*.433,.199,azul)
    for(const s of [-1,1])paño(m,s*(w+2.392)*.25,1.139,.199,(w-2.648)*.5,.803,0xc0d9df,M.glass)
    letters(m,'CABA',[-(w+2.392)*.25,1.139,.218],[1,0],.881,.242,azul)
    letters(m,'25',[1.327,2.075,.239],[1,0],.206,.149,cal)
  }
  return true
}

function balcones({m,w,y,top,cota,nivel,detalle}){
  paño(m,0,(top+y)/2,0,w,top-y,cal,M.plaster,[0,0,w/4,(top-y)/4])
  paño(m,0,(y+nivel)/2,.017,w,nivel-y,piedra,M.plaster)
  for(const u of [.113,.293,.48]){
    const x=w*(u-.5),h=nivel-cota(x)-.378
    ventana(m,x,cota(x)+h*.5,.051,1.291,h,0x493729,0x353c3b,detalle,2,true)
  }
  const h=(top-nivel-.583)*.5
  for(let j=0;j<2;j++){
    const a=nivel+h*j
    m.box(0,a,.068,w,.154,.32,piedra,M.marble)
    for(let k=0;k<5;k++){
      const x=w*(k-2)*.19,d=k===0 || k===4
      balconera(m,x,a+.124,1.169,h*.751,marfil,detalle,true)
      vuelo(m,x,a+.124,d?1.433:1.961,d?.234:.561,piedra,detalle)
    }
  }
  m.box(0,top-.314,.197,w,.221,.523,piedra,M.marble)
  m.box(0,top-.094,.137,w,.193,.691,marfil,M.marble)
  if(detalle)placaCalle(m,-w/2+.752,nivel-.512,'GENERAL TAMAYO')
}

// Las dos aceras son estrechas. Llevar la cámara a un costado del
// escaparate de modo que se vea el rótulo sin pisar el paso de coches.
function llegada(city,t,nombres){
  if(!t)return
  t.nombres=nombres
  const yaw=Math.atan2(t.dz,t.dx)
  const access=offset(t.wall,-.652,.957,yaw)
  const coche=city.net.nearest(...access,{drive:true,radius:8,filter:e=>e.road.name===t.street})
  if(coche && !city.net.surface(...access,.334,true) && !city.collision(...access,.356))
    t.arrival={access,face:t.face,pitch:-.144,carAccess:[coche.x,coche.z]}
}

export function* fondoCazard(city){
  const finca=fincasCentro(city),b=finca(-17.48,374.52)
  if(b?.plinth && contorno(b).length>7 && Math.abs(frente(contorno(b),6).w-21.56)<.12){
    const t=sobreZocalo(city,b).find(o=>Math.hypot(o.cx+13.15,o.cz-367.5)<.143)
    if(t && contorno(t).length>11 && Math.abs(frente(contorno(t),11).w-19.785)<.118){
      alturaZocalo(city,b,4.87)
      ;(b.frentesCentro??=[])[6]=juventud
      b.frentesCentro[7]=juventud
      ;(t.frentesCentro??=[])[11]=torre
      const iaj=alta(city,b,6,.373,4.171,'office','Instituto Andaluz de la Juventud','23',puertaIAJ,'Calle General Tamayo')
      llegada(city,iaj,['IAJ','Dirección Provincial del Instituto Andaluz de la Juventud','CADE Almería IAJ'])
    }
  }
  yield
  const p=finca(-40.35,361.14)
  if(p && contorno(p).length>4 && Math.abs(frente(contorno(p),4).w-13.08)<.119){
    ;(p.frentesCentro??=[])[4]=balcones
    const c=alta(city,p,4,7.246,12.859,'clinic','CABA Clínicas Dentales','25',clinica,'Calle General Tamayo')
    llegada(city,c,['CABA','Clínica Dental Caba'])
  }
  yield
}
