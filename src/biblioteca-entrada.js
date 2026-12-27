import { M } from './mesh.js'
import { pose } from './math.js'
import { letters } from './lettering.js'
import { paño } from './levante-arquitectura.js'

const metal=0x323236,vidrio=0x506365,verde=0x297445,crema=0xe5ddd4,marfil=0xf6f1e7
const alto=.157,huella=.337,nivel=alto*3

function cancel(m,ancho,d){
  const tope=2.664,x=ancho/2
  // Cortavientos de dos hojas con laterales acristalados y montante fijo.
  m.at(pose(0,nivel,0),()=>{
    for(const s of [-1,1]){
      m.box(s*x,1.336,d*.5,.054,2.669,d,vidrio,M.window)
      m.box(s*x,1.34,d*.54,.071,2.68,.063,metal,M.metal)
      m.box(s*x,2.228,d*.5,.063,.078,d,metal,M.metal)
    }
    m.box(0,tope,d*.5,ancho+.125,.084,d+.152,metal,M.metal)
    m.box(0,tope-.066,d*.5,ancho-.061,.036,d-.061,marfil,M.lamp)
    const paso=ancho*.321
    for(const s of [-1,1]){
      for(const [u,w] of [[paso/2,paso],[(x+paso)/2,x-paso]]){
        paño(m,s*u,1.332,d,w,2.617,u<paso?vidrio:0x7d9595,u<paso?M.window:M.lamp)
        paño(m,s*u,2.42,d+.016,w,.399,0x95b2ac,M.lamp)
        paño(m,s*u,1.085,d+.017,w,.054,0xacc5bc)
        paño(m,s*u,.324,d+.017,w,.094,0x58746f)
      }
      for(const u of [0,paso,x])m.box(u*s,1.344,d+.033,.063,2.672,.082,metal,M.metal)
      m.box(.123*s,1.079,d+.088,.028,.53,.06,0x838388,M.chrome)
      m.box(s*.149,.946,d+.046,.129,.058,.094,metal,M.metal)
      // Adhesivos verdes de la red de bibliotecas en el vidrio.
      const u=s*paso*.54
      for(const k of [-1,1])m.tube([u+.09*k,1.384,d+.029],[u,1.595,d+.029],.024,.024,verde,M.metal,6)
      paño(m,u,1.432,d+.03,.118,.026,verde)
      letters(m,'JUNTA DE ANDALUCÍA',[u,1.31,d+.031],[1,0],.532,.051,marfil)
    }
    for(const y of [.041,2.204,2.642])m.box(0,y,d+.019,ancho+.097,.076,.111,metal,M.metal)
    m.box(0,2.259,d+.114,.297,.081,.093,metal,M.metal)
    m.box(.245,2.22,d+.093,.172,.028,.088,marfil,M.light)
    m.box(x+.446,2.475,.042,.713,.414,.075,0x59423d,M.metal)
    m.box(x+.447,2.789,.055,.164,.139,.108,0x9f352c,M.metal)
    letters(m,'BIBLIOTECA',[x+.446,2.544,.093],[1,0],.611,.079,crema)
    letters(m,'F. VILLAESPESA',[x+.446,2.431,.093],[1,0],.613,.078,crema)
  })
}

function baranda(m,x,a,b,h1,h2){
  const n=Math.max(2,Math.ceil((b-a)/1.104))
  for(let i=0;i<=n;i++){
    const u=i/n,y=h1+(h2-h1)*u
    m.post(x,y-.209,a+(b-a)*u,1.191,.029,metal,M.metal,6)
  }
  for(const z of [.154,.861,.999])m.tube([x,h1+z,a],[x,h2+z,b],.029,.029,metal,M.metal,6,false)
  const k=Math.round((b-a)/.148)
  for(let i=1;i<k;i++){
    const u=i/k
    m.post(x,h1+(h2-h1)*u+.136,a+(b-a)*u,.729,.011,metal,M.metal,5)
  }
}

function escalera(m,w,d,l){
  for(let i=0;i<3;i++){
    const y=nivel-i*alto,z=l+huella*i
    m.box(0,y/2-.078,z+huella*.5,w,y+.146,huella,crema,M.marble)
    m.box(0,y-.012,z+huella-.038,w+.009,.024,.094,marfil,M.marble)
    for(const s of [-1,1]){
      paño(m,s*w*.247,y-.089,z+huella+.009,w*.427,.099,verde)
      letters(m,s<0?'SALIDA':'ENTRADA',[s*w*.253,y-.089,z+huella+.013],[1,0],.671,.085,marfil)
      const x=s*w*.387
      paño(m,x,y-.086,z+huella+.014,.008,.063,marfil)
      m.tri([x-.024,y-.087,z+huella+.014],[x+.024,y-.087,z+huella+.014],
        [x,y-.087-s*.034,z+huella+.014],marfil)
    }
  }
  m.box(0,.067,(l+d)/2,w+.051,.807,l-d+.018,crema,M.marble)
  m.box(0,nivel-.008,(l+d)/2,w-.064,.019,(l-d)*.75,0x786954,M.cloth)
}

// Tres contrahuellas de mármol y una rampa paralela que llega al
// mismo rellano. El nivel que pisan los personajes sigue cada huella.
export function entradaBiblioteca(site,forma){
  const {m,city,y,p}=site,{cota,pt,real,giro}=forma
  const w=real?3.664:2.332,d=real?1.478:.947,l=d+(real?1.518:1.324)
  const angulo=site.a+giro
  const rampa=real?1.672:1.333,x=w/2+rampa*.5
  const fin=real?8.151:5.984
  city.fixture(p(...pt(0,d+.271)),cota+2.826,.331)
  const tramo=(u,a,b,width,h,perfil)=>city.addStep(...p(...pt(u,(a+b)/2)),width,b-a,angulo,cota+h,perfil)
  const obstaculo=(u,a,b,width,h)=>city.solid(...p(...pt(u,(a+b)/2)),width,b-a,angulo,h)
  obstaculo(0,-.153,d+.071,w+.067,3.126)
  obstaculo(-w/2,d,l+3*huella,.08,1.374)
  obstaculo(w/2,l,fin,.08,1.314)
  obstaculo(w/2+rampa,d,fin,.08,1.391)
  tramo(rampa/2,d,l,w+rampa,nivel)
  for(let i=0;i<3;i++)tramo(0,l+i*huella,l+(i+1)*huella,w,nivel-i*alto)
  tramo(x,l,fin,rampa,0,(_,v)=>nivel*(.5-v/(fin-l)))
  m.at(pose(forma.puerta[0],cota-y,forma.puerta[1],giro),()=>{
    cancel(m,w,d)
    escalera(m,w,d,l)
    baranda(m,-w/2,d,l,nivel,nivel)
    baranda(m,-w/2,l,l+3*huella,nivel,0)
    baranda(m,w/2+rampa,d,l,nivel,nivel)
    m.box(x,.067,(l+d)/2,rampa,.806,l-d+.014,crema,M.marble)
    for(const s of [-1,1]){
      const u=x+s*rampa/2
      baranda(m,u,l,fin,nivel,0)
      m.quad([u,-.362,l],[u,-.362,fin],[u,0,fin],[u,nivel,l],0xb4a995,M.granito)
    }
    m.quad([w/2,.006,fin],[w/2+rampa,.006,fin],[w/2+rampa,nivel,l],[w/2,nivel,l],
      0xd7cbbd,M.granito,[0,0,rampa,fin-l])
  })
  // En el plano compacto hay que salir al centro del vano antes de
  // girar hacia la rampa, para librar la punta del pasamanos interior.
  const camino=real?[]:[pt(.614,fin+.778)]
  camino.push(pt(x,fin+.681),pt(x,l-.58))
  Object.assign(forma,{acceso:pt(0,d+.685),descanso:pt(0,l-.58),pie:pt(0,l+3*huella+.453),rampa:camino})
}
