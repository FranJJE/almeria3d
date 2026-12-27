import { vuelo } from './escaparates-centro.js'
import { dintel } from './fachada-puga.js'
import { letters } from './lettering.js'
import { maceta, paño } from './levante-arquitectura.js'
import { M, tint } from './mesh.js'

const cal=0xfff6e2,arena=0xefd6ad,madera=0x604332,hierro=0x302d28
const blanco=0xfffbf3,vidrio=0x42484a

// En calles estrechas importan tanto el canto de cornisa, las jambas
// y los balcones de perfil como el dibujo frontal de los huecos.
export function muro({m,w,y,top,nivel,detalle,b},color,marco=arena,zocalo=0){
  paño(m,0,(y+top)/2,0,w,top-y,color,M.plaster,[0,0,w/3,(top-y)/3])
  if(zocalo){
    const alto=nivel-y-.191
    paño(m,0,y+alto/2,.01,w,alto,zocalo,M.marble,[0,0,w/2.5,alto/2.5])
    if(detalle)for(let h=nivel-.716;h>y;h-=.473)
      paño(m,0,h,.019,w,.019,tint(zocalo,.704),M.marble)
  }
  if(b.plinth)return
  m.box(0,top-.118,.137,w+.134,.236,.361,marco,M.marble)
  if(detalle)m.box(0,top-.349,.086,w+.084,.107,.223,tint(marco,.863),M.marble)
}

export function porton(m,x,y,w,h,detalle,tono=madera,reja=false){
  const fondo=reja?0x343338:tono
  paño(m,x,y+h*.5,.041,w+.283,h+.245,arena,M.marble)
  paño(m,x,y+h*.5,.071,w,h,fondo,M.iroko)
  if(reja){
    paño(m,x,y+h*.5,.079,w-.108,h-.12,0x443938,M.window)
    paño(m,x,y+h*.5,.134,w,h,tono,M.rail,[0,0,w,h])
  }else if(detalle){
    paño(m,x,y+h*.841,.077,w-.131,h*.229,vidrio,M.window)
    for(const s of [-1,1])for(const k of [.196,.55]){
      const u=x+w*.242*s,v=y+h*k
      paño(m,u,v,.088,w*.407,h*.309,tint(tono,.681),M.iroko)
      paño(m,u,v,.103,w*.347,h*.271,tono,M.iroko)
    }
    m.box(x+w*.106,y+1.066,.15,.129,.054,.107,0xc1a366,M.metal)
  }
  if(!detalle)return
  if(reja){
    for(const k of [.168,.593])paño(m,x,y+h*k,.137,w,.031,tono,M.metal)
    for(const s of [-1,1])paño(m,x+s*(w/2-.078),y+h*.493,.144,.041,h*.971,tono,M.metal)
  }
  m.box(x,y+h+.118,.102,w+.425,.122,.256,arena,M.marble)
  m.box(x,y+h*.5,.116,.067,h,.088,tono,M.metal)
  for(const a of [.035,.712,.972])paño(m,x,y+h*a,.138,w,.059,tono,M.metal)
}

// Los marcos quedan detrás de las persianas y delante del revoco.
// La pieza de coronación es común si los balcones tienen vuelo corrido.
export function balcones(o,n,pisos=1,{marco=arena,ancho=1.298,corrido=false,
  persiana=0xa28876,curvo=false,tallado=false,bronce=false,salida=.443,plantas=false}={}){
  const {m,w,nivel,top,detalle,i}=o
  const d=w/n,h=(top-nivel-.321)/pisos,b=Math.min(d-.754,ancho)
  for(let j=0;j<pisos;j++){
    const y=nivel+h*j+.057,alto=Math.min(h*.708,3.126)
    m.box(0,y-.187,.071,w,.132,.231,marco,M.marble)
    const junto=corrido===true || corrido && !j
    if(junto)vuelo(m,0,y,w-.451,salida,marco,detalle)
    for(let k=0;k<n;k++){
      const x=d*(k+.5)-w*.5,orden=j*4+k*7+i
      const a=curvo?.107*b:0
      if(curvo)dintel(m,x,y,y+alto,b,detalle,tallado)
      else{
        paño(m,x,y+alto/2,.028,b+.345,alto+.281,marco,M.marble)
        if(detalle){
          m.box(x,y+alto+.119,.088,b+.473,.136,.222,marco,M.marble)
          if(tallado)m.box(x,y+alto+.195,.149,.335,.288,.186,marco,M.marble)
        }
      }
      paño(m,x,y+(alto-a)/2,.058,b,alto-a,madera,M.iroko)
      paño(m,x,y+(alto-a)/2,.069,b-.102,alto-a-.091,vidrio,M.window)
      if(!junto)vuelo(m,x,y,b+.531,salida,marco,detalle)
      const largo=(alto-a)*[.323,.606,.893,.997,.042][orden%5]
      if(persiana && largo>.199)
        paño(m,x,y+alto-a-largo/2,.112,b-.061,largo,persiana,M.shutter,[0,0,b*.77,largo])
      if(!detalle)continue
      paño(m,x,y+(alto-a)/2,.085,.072,alto-a,madera,M.iroko)
      paño(m,x,y+alto*.656,.085,b,.073,madera,M.iroko)
      if(bronce){
        for(const s of [-1,1])m.box(x+s*b*.531,y+alto*.484,.118,.123,alto,.205,marco,M.marble)
        m.box(x,y+.168,salida+.033,b+.349,.041,.045,hierro,M.metal)
        for(const s of [-1,1]){
          const u=x+s*(b/2+.011)
          m.quad([u-.053,y-.393,.054],[u+.053,y-.393,.054],
            [u+.053,y-.141,salida-.039],[u-.053,y-.141,salida-.039],marco,M.marble)
        }
      }
      if(plantas && orden%11===1)maceta(m,x-.331,y,salida*.469,.185,0xba3f59)
    }
  }
}

export function cartel(m,nombre,x,y,z,w,h,color,tinta=blanco){
  m.box(x,y,z/2,w,h,z,color,M.metal)
  letters(m,nombre,[x,y,z+.012],[1,0],w-.151,.783*h,tinta)
}

export function numero(m,x,y,n,color=0x3c3934){
  m.box(x,y,.111,.298,.301,.079,color,M.marble)
  letters(m,n,[x,y,.158],[1,0],.246,.212,blanco)
}

// Tomar una porción del mismo interior para cada vano de un local.
// Las puertas llevan cerco, travesaño, tirador y umbral independientes.
export function vitrina(m,x,y,w,h,detalle,marco,material,fila,u=.5,puerta=false){
  const d=Math.min(w/h*.124,u-.006,.994-u),v=fila*.25
  paño(m,x,y+h*.5,.043,w+.139,h+.172,marco,M.metal)
  paño(m,x,y+h*.5,.061,w-.014,h,0xf5ebd9,material,[u-d,v+.003,u+d,v+.246])
  if(!detalle)return
  for(const s of [-1,1])m.box(x+s*w/2,y+h*.5,.095,.063,h+.126,.093,marco,M.metal)
  m.box(x,y+.049,.128,w,.098,.194,marco,M.marble)
  m.box(x,y+h-.061,.138,w,.118,.217,marco,M.metal)
  if(puerta){
    const u=x+w*.353,alto=Math.min(h*.893,2.411)
    m.box(x,y+alto,.111,w,.083,.086,marco,M.metal)
    paño(m,x,y+.151,.136,w-.083,.107,marco,M.metal)
    if(w>1.91)paño(m,x-w*.133,y+alto/2,.132,.066,alto,marco,M.metal)
    for(const s of [-1,1]){
      const a=x+s*(w/2-.063)
      paño(m,a,y+alto/2,.138,.047,alto,marco,M.metal)
      m.box(u,y+1.083+s*.272,.132,.057,.032,.144,marco,M.chrome)
    }
    m.box(u,y+1.083,.187,.041,.58,.042,0xd6c6a5,M.chrome)
  }else paño(m,x,y+h-.144,.128,w-.17,.04,cal,M.lamp)
}

export function toldo(m,x,y,w,d,color,nombre,tinta=cal){
  const u=x-w/2,v=x+w/2,h=y-.328*d
  m.quad([u,y,.113],[u,h,d],[v,h,d],[v,y,.113],color,M.cloth)
  m.quad([v,y,.113],[v,h,d],[u,h,d],[u,y,.113],tint(color,.815),M.cloth)
  paño(m,x,h-.132,d,w,.273,color,M.cloth)
  paño(m,x,h-.227,d+.012,w,.026,tinta)
  if(nombre)letters(m,nombre,[x,h-.109,d+.017],[1,0],w-.31,.201,tinta)
  for(const a of [u+.105,v-.105])
    m.tube([a,h-.255,.12],[a,h-.018,d-.055],.026,.026,hierro,M.metal,4,false)
}
