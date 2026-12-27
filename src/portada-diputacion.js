import { arco, paño } from './levante-arquitectura.js'
import { M } from './mesh.js'
import { pose } from './math.js'

const crema=0xf3dbb3,oro=0xbe9d6c,sombra=0x9b7853,hierro=0x312c29

function circulo(m,x,y,z,r,d,c,mat=M.marble){
  const punto=(i,k)=>[x+k*Math.sin(i*Math.PI/6),y+k*Math.cos(i*Math.PI/6),z]
  for(let i=0;i<12;i++)
    m.quad(punto(i,r-d),punto(i+1,r-d),punto(i+1,r),punto(i,r),i<6 || c===hierro?c:sombra,mat)
}

// Los sencillos haces de hojas se recortan en los alféizares del
// basamento. Dos pares más altos flanquean los peldaños del zaguán.
export function palmeta(m,x,y,z){
  const centro=[x,y+.023,z+.049]
  for(let i=-3;i<=3;i++){
    const a=i*.355,u=Math.sin(a),v=Math.cos(a)
    const p=(r,d)=>[x+u*r+d*v,y+.029+v*r-d*u,z]
    m.tri(p(.237,-.043),centro,p(.237,.043),crema,M.marble)
    m.tri(p(.226,.009),centro,p(.226,.039),sombra,M.marble)
  }
  paño(m,x,y+.015,z+.056,.213,.047,oro)
}

// La cinta de piedra se enrolla por parejas sobre los dinteles.
// Las rosetas centrales quedan por delante de las puntas de las hojas.
export function roleos(m,y,z){
  const cara=[0,0,1]
  for(const s of [-1,1]){
    for(const [x,r] of [[.263,.132],[.646,.093]]){
      const p=(j,d)=>{
        const a=j*.515-1.947,b=r*(1-j/15)+d
        return [s*(x+b*Math.cos(a)),y+.015+b*Math.sin(a),z]
      }
      for(let j=0;j<12;j++){
        m.quad(p(j,0),p(j+1,0),p(j+1,.04),p(j,.04),j<6?crema:oro,M.marble,[0,0,1,1],cara)
      }
      m.tri([s*(x+.035),y-.079,z],[s*(x+.332),y-.128,z],[s*(x+.186),y+.061,z+.046],oro,M.marble,cara)
    }
  }
  m.ellipsoid(0,y+.024,z,.092,.112,.064,oro,M.marble,7,4)
  palmeta(m,0,y-.089,z+.056)
}

export function portadaTallada(m){
  for(const s of [-1,1]){
    circulo(m,s*1.478,3.073,.277,.162,.024,oro)
    for(const x of [1.223,1.741]){
      palmeta(m,s*x,1.492,.378)
      paño(m,s*x,2.911,.374,.076,2.252,0xeed6aa)
      paño(m,s*x,4.049,.38,.147,.072,oro)
      m.tri([s*x-.069,4.011,.38],[s*x,3.914,.415],[s*x+.069,4.011,.38],crema,M.marble)
    }
  }
  roleos(m,4.866,.386)
  // Sobre la puerta, el montante lleva tres flores enmarcadas.
  for(const x of [-.723,0,.723]){
    circulo(m,x,3.981,.087,.113,.023,hierro,M.metal)
    for(const u of [-.07,.07])circulo(m,x+u,3.981,.088,.034,.014,hierro,M.metal)
  }
  for(const h of [3.787,4.173])paño(m,0,h,.084,2.142,.022,hierro,M.metal)
}

export function rejaBaja(m,ancho){
  const y=1.807,z=.341
  paño(m,0,y,.307,ancho,.521,0x514b44,M.window)
  for(const d of [-.244,-.172,0,.172,.244])paño(m,0,y+d,z,ancho,.023,hierro,M.metal)
  for(const s of [-1,1]){
    const x=ancho*.438
    paño(m,x*s,y,z,.033,.534,hierro,M.metal)
    for(const v of [-1,1])m.at(pose(s*x*.553,y+v*.083,z,0,0,s*v*.342),()=>{
      paño(m,0,0,.011,x*.925,.027,hierro,M.metal)
    })
  }
  circulo(m,0,y,z+.033,.162,.031,hierro,M.metal)
}

// Tras la verja sólo se ve la cara exterior de la cancela. El arco
// conserva el color de la vidriera incluso con el zaguán en sombra.
export function cancela(m,alto,fondo){
  const madera=0x352417,dorado=0x916539,vidrio=0x775332
  paño(m,0,2.14,fondo,2.211,4.362,madera,M.iroko)
  for(const s of [-1,1]){
    const x=s*.401
    paño(m,x,alto+1.069,fondo+.033,.68,1.666,vidrio,M.window)
    for(const d of [-.29,.29])paño(m,x+d,alto+1.092,fondo+.058,.035,1.717,dorado,M.iroko)
    for(const h of [.402,1.37,1.875])paño(m,x,alto+h,fondo+.062,.62,.042,dorado,M.iroko)
    m.box(s*.131,alto+1.041,fondo+.087,.037,.433,.064,0xc7994e,M.metal)
  }
  for(const s of [-1,1]){
    const x=s*.401
    paño(m,x,alto+.21,fondo+.052,.672,.345,0x51341f,M.iroko)
    paño(m,x,alto+.21,fondo+.063,.534,.211,dorado,M.iroko)
    paño(m,x,alto+1.179,fondo+.07,.04,1.437,madera,M.iroko)
  }
  const r=.824,y=3.331,z=fondo+.071
  arco(m,0,y,z,r,.048,dorado,18)
  arco(m,0,y,z,.512,.041,madera,18)
  const p=i=>[r*Math.cos(i*Math.PI/18),y+r*Math.sin(i*Math.PI/18),z-.015]
  for(let i=0;i<18;i++)m.tri(p(i),p(i+1),[0,y,z-.015],i%3?0xab6d32:0xe9a64c,M.lamp)
  for(let i=1;i<6;i++)m.tube([0,y,z+.023],p(3*i),.027,.023,madera,M.iroko,4,false)
  paño(m,0,y,z+.057,1.76,.062,dorado,M.iroko)
}
