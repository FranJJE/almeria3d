import { M } from './mesh.js'
import { masonry } from './architecture.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'

const ladrillo=0xffc7a2,caliza=0xebd2b2,marco=0xeee9dc,cristal=0x304653
const bronce=0x352c2a,acero=0xa7a699

// Los huecos cuadrados de los dos pabellones de ladrillo son pequeños
// incluso de cerca. En el retorno, una junta acristalada recorre los pisos.
function pabellon(m,s,y){
  const u=s*19.06
  masonry(m,u,-1.4,24.3,9.21,24.72,13.63,ladrillo,M.buffBrick,2.4)
  m.box(u,23.36,24.3,9.304,.12,13.81,caliza,M.marble)
  m.box(u,y-.185,31.153,9.208,.604,.097,caliza,M.marble)
  for(const z of [-32.91,31.12])
    m.box(s*15.42,8.41,z-(z<0?.32:.24),.143,17.32,.16,0x7d7a70,M.metal)
  for(let i=0;i<4;i++){
    const v=20.042-i*3.678
    for(let j=0;j<4;j++){
      const x=u+(j-1.5)*2.383
      paño(m,x,v,31.132,.448,.464,0x6a4834)
      paño(m,x,v,31.141,.336,.338,0x2d2930,M.glass)
      m.box(x,v-.206,31.195,.479,.054,.188,caliza,M.marble)
      const z=20.723+j*2.613
      m.box(s*23.683,v,z,.076,.413,.421,0x503b2e,M.glass)
    }
  }
  m.box(s*14.427,10.804,28.754,.132,21.3,4.562,cristal,M.glass)
  for(let j=0;j<18;j++)m.box(s*14.418,.486+j*1.214,28.763,.165,.099,4.578,marco,M.metal)
  for(const z of [27.098,28.568,29.88])m.box(s*14.421,10.812,z,.158,21.327,.071,marco,M.metal)
  if(s<0){
    m.box(u,y+1.482,31.14,2.221,1.28,.071,acero,M.metal)
    paño(m,u,y+1.495,31.199,2.14,1.137,0x4c4940,M.shutter)
    m.box(u,y+.854,31.277,2.368,.107,.323,caliza,M.marble)
    letters(m,'TAQUILLA',[u,y+2.408,31.146],[1,0],2.42,.278,bronce)
  }
}

function puertas(m,y){
  // Cinco tramos alineados con las cinco puertas de la sala.
  const ejes=[-11.702,-6.478,0,6.478,11.702]
  for(const x of ejes){
    const ancho=Math.abs(x)>8?4.391:Math.abs(x)>2?5.092:6.786
    const l=x-ancho*.5,r=x+ancho*.5
    paño(m,x,y+1.272,26.24,ancho,3.717,marco,M.metal)
    for(const s of [-1,1]){
      const t=x+s*.597
      paño(m,t,y+1.285,26.269,1.083,2.407,cristal,M.glass)
      paño(m,x+s*(.602+ancho*.25),y+1.285,26.271,ancho*.5-1.34,2.407,cristal,M.glass)
      m.box(x+s*.128,y+1.172,26.338,.047,.571,.116,marco,M.chrome)
      if(Math.abs(x)>8 && Math.sign(x)===s){
        const p=x+s*1.671
        paño(m,p,y+1.527,26.303,.558,.822,marco)
        paño(m,p,y+1.564,26.316,.506,.697,s>0?0x903e2b:0x286882)
        for(let i=-2;i<=2;i++)
          paño(m,p+.072*i,y+1.543,26.33,.034,.221+Math.cos(i+x)*.166,marco)
      }
    }
    paño(m,x,y+2.831,26.275,ancho-.14,.39,cristal,M.glass)
    for(let i=1;i<4;i++)paño(m,l+ancho*i/4,y+2.832,26.301,.048,.449,marco)
    // La franja del vestíbulo sigue el arco rebajado de la cubierta.
    const punto=(u,h)=>[u,y+h,26.267]
    const cima=u=>6.272-.0118*u*u
    m.quad(punto(l,3.642),punto(r,3.642),punto(r,cima(r)),punto(l,cima(l)),cristal,M.glass)
    m.tube(punto(l,cima(l)),punto(r,cima(r)),.059,.059,bronce,M.metal,4)
    for(let k=0;k<=4;k++){
      const a=l+(r-l)*k/4,b=cima(l)+(cima(r)-cima(l))*k/4
      m.box(a,y+(3.644+b)*.5,26.293,.061,b-3.644,.075,marco,M.metal)
    }
  }
}

function marquesina(m,y){
  const borde=32.36
  // Paños traslúcidos representados por placas claras sobre los perfiles.
  m.box(0,y+3.584,borde,28.933,.233,.126,marco,M.metal)
  for(let i=-12;i<=12;i++){
    const x=i*1.135
    m.box(x,y+3.637,29.271,1.116,.056,6.097,i%2?0xb5c6c6:0xcbcebf,M.glass)
    m.box(x-.559,y+3.537,29.271,.066,.171,6.144,marco,M.metal)
  }
  for(const z of [26.742,29.104,31.491])
    m.box(0,y+3.448,z,28.714,.123,.129,marco,M.metal)
  for(let i=-2;i<=2;i++){
    const x=6.131*i
    const cabeza=[x,y+7.343,26.683],nudo=[x,y+4.989,30.742]
    m.tube(cabeza,nudo,.063,.071,marco,M.metal,6)
    m.post(x,y+7.185,26.562,.339,.169,marco,M.metal,10)
    m.box(x,y+3.363,28.12,1.487,.052,.281,0xffefcf,M.lamp)
    for(const s of [-1,1]){
      const a=x+s*(Math.abs(x)>10?1.67:2.853)
      m.tube(nudo,[a,y+3.662,32.105],.032,.032,marco,M.metal,5)
      m.tube(nudo,[a,y+3.662,26.718],.033,.033,marco,M.metal,5)
    }
  }
}

export function portadaPadilla(m,y){
  for(const s of [-1,1])pabellon(m,s,y)
  masonry(m,0,-1.203,24.964,28.9,17.15,2.373,ladrillo,M.buffBrick,2.4)
  // El centro acaba en una bóveda rebajada entre las dos cajas laterales.
  const cima=x=>20.877-.0153*x*x
  for(let j=0;j<28;j++){
    const l=(j-14)*1.034,r=l+1.034,a=cima(l),b=cima(r)
    m.quad([l,15.947,26.15],[r,15.947,26.15],[r,b,26.15],[l,a,26.15],
      ladrillo,M.buffBrick,[l/2.4,0,r/2.4,(a-15.947)/2.4],[0,0,1])
    m.quad([l,a,26.213],[r,b,26.213],[r,b,18.251],[l,a,18.251],caliza,M.marble)
  }
  m.box(0,15.949,26.216,28.919,.102,.164,caliza,M.marble)
  puertas(m,y)
  marquesina(m,y)
  // El nombre va directamente sobre el ladrillo, por encima de los tirantes.
  for(const [nombre,x,w] of [['AUDITORIO',-7.9,4.858],['MUNICIPAL',-2.418,4.876],
    ['MAESTRO',2.915,4.451],['PADILLA',7.811,4.021]])
    letters(m,nombre,[x,y+8.066,26.208],[1,0],w,.845,bronce)
}
