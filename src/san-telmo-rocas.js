import { boulder } from './coast.js'
import { along, distance, heading, offset, pick, random, TAU } from './math.js'
import { M, tint } from './mesh.js'
import { agave } from './nature.js'

const piedra=[0xb79877,0x927966,0xb08865,0xa88770,0xb29b85,0xc3a17d]

// La roca aflora en bloques de cima quebrada, con lajas que se inclinan
// en la misma dirección al romperse. Reservar los cantos simples al pie.
function bloque(m,x,y,z,w,h,d,r){
  const c=pick(r,piedra),a=TAU*r(),n=8
  const hilada=(k,b,t)=>Array.from({length:n},(_,i)=>{
    const ang=a+(i+.29*r())*TAU/n,f=k*(.778+.251*r())
    return [x+w*(f*Math.cos(ang)+t),y+h*(b+.191*r()-.134*Math.cos(ang)),z+d*f*Math.sin(ang)]
  })
  const base=hilada(1.11,-.541,0),medio=hilada(1.082,.295,-.113),alto=hilada(.703,.838,-.144)
  for(let i=0;i<n;i++){
    const j=(i+1)%n
    for(const [p,q] of [[base,medio],[medio,alto]]){
      m.tri(p[i],q[i],p[j],tint(c,.799+.234*r()),M.rock)
      m.tri(q[i],q[j],p[j],tint(c,.928+.161*r()),M.rock)
    }
    m.tri(alto[i],[x-.13*w,y+h,z],alto[j],tint(c,.943+.227*r()),M.rock)
  }
}

// El talud de la costa sintética empieza bajo la batería. Darle un
// espolón rocoso hasta que interseque la ladera, siempre tierra adentro.
export function cantil(m,contorno){
  const r=random(24657),perfil=[]
  for(let i=1;i<7;i++){
    const a=contorno[i],b=contorno[i+1],n=Math.ceil(distance(a,b)/1.69)
    for(let k=0;k<n;k++)perfil.push(along(a,b,k/n))
  }
  perfil.push(contorno[7])
  const color=perfil.map(()=>pick(r,piedra))
  let p=perfil.map(([x,z])=>[x,-.649,z])
  for(const [h,d] of [[-2.94,.518],[-7.61,1.58],[-15,2.369],[-28,3.456],[-46,4.745],[-64,5.854]]){
    const q=perfil.map(([x,z])=>{
      const a=Math.atan2(z+4.22,x-7)+(r()-.5)*.255
      const l=d*(.87+.158*r())+.48*r()
      return [x+l*Math.cos(a),h+r()*1.315,z+l*Math.sin(a)]
    })
    for(let i=1;i<q.length;i++){
      const c=color[i]
      m.tri(p[i-1],p[i],q[i-1],tint(c,.87+.159*r()),M.rock)
      m.tri(q[i-1],p[i],q[i],tint(c,.928+.169*r()),M.rock)
    }
    p=q
  }
}

// La cumbre tiene costillas rotas de piedra tostada y vegetación baja.
// Las rocas grandes tienen colisión y dejan paso a los senderos y al banco.
export function roquedo(city,m,centro,camino){
  const r=random(6877),{hasta}=camino
  const matorral=random(3246)
  function mata(x,z){
    if(city.stepAt(x,z)!=null || city.net.surface(x,z,.521))return
    for(let i=0;i<3;i++){
      const u=x+(matorral()-.5)*.695,v=z+(matorral()-.5)*.638
      const h=.154+.236*matorral()
      m.ellipsoid(u,city.land.triangleHeight(u,v)-.077,v,h*1.478,h,h*1.16,
        pick(matorral,[0x777146,0x69734b,0x85805b,0x636442]),M.cloth,6,3)
    }
  }
  const roca=(p,talla,altura,ancho=1)=>{
    if(city.stepAt(...p)!=null || city.net.surface(...p,talla*.87) || city.land.water(...p))return
    const y=city.land.triangleHeight(...p)-.217
    if(altura>.637){
      for(let k=0;k<8;k++){
        const q=offset(p,talla*Math.cos(k*TAU/8),talla*ancho*Math.sin(k*TAU/8),0)
        if(city.stepAt(...q)!=null)return
      }
      city.solid(...p,talla*1.231,talla*ancho*1.231,0,altura)
    }
    bloque(m,p[0],y,p[1],talla,altura+.192,talla*ancho,r)
    for(let k=0;k<5;k++){
      const [x,z]=offset(p,talla*(r()-.5)*1.785,talla*ancho*(r()-.5)*1.785,0)
      if(city.stepAt(x,z)!=null)continue
      const u=talla*(.168+r()*.36),h=city.land.triangleHeight(x,z)-.153
      boulder(m,x,h,z,u,Math.min(altura*.736,.261+u*.591*r()),u*.859,r,false,pick(r,piedra))
    }
    if(r()>.72 && altura<1.6){
      const [x,z]=offset(p,talla*.707,0,0)
      if(city.stepAt(x,z)==null)agave(m,x,city.land.triangleHeight(x,z)-.118,z,.66+.481*r(),r,true)
    }
    mata(p[0]-talla*.813,p[1]+talla*.707)
  }
  for(const [u,v,t,h,w] of [
    [-4.26,-3.85,2.866,3.42,.96],[-6.9,-1.62,2.427,2.163],[-4.45,1.52,2.363,2.728],
    [-2.336,3.157,2.02,1.429],[-7.69,2.86,1.833,1.284],[-1.147,-5.725,2.158,2.712],
    [1.052,-6.69,2.072,2.169],[3.32,-5.149,1.956,2.516],[4.914,-6.58,1.37,1.621],
    [7.074,-8.655,1.327,1.679],[9.037,-9.244,1.122,1.126],[10.25,-9.986,.863,.521],
    [1.662,4.028,2.181,1.797],[5.16,4.567,2.237,1.336],[8.93,5.749,1.813,1.647],
    [12.26,5.951,2.526,1.856],[14.928,7.028,1.949,1.445],[16.487,8.589,.991,.748],
    [-5.768,-7.486,1.45,.916],[4.547,-9.571,.834,.53],[1.618,-9.317,.933,.53]
  ])roca([centro[0]+u,centro[1]+v],t,h,w)
  if(city.survey)for(const [u,v,t,h] of [
    [19.367,-9.142,1.283,1.164],[21.742,-9.206,1.651,1.228],[20.412,-11.774,1.112,1.033],
    [22.473,-13.95,1.387,1.324],[17.683,-10.052,.748,.736],[23.527,-5.98,1.592,1.784],
    [25.243,-3.294,1.687,1.533],[28.227,-.251,1.665,1.312],[29.085,3.154,1.464,1.343],
    [29.632,5.883,1.283,1.349],[9.853,-21.665,2.563,1.741],[6.184,-16.286,2.131,1.481]
  ])roca([centro[0]+u,centro[1]+v],t,h)
  // Los afloramientos junto a los cambios de dirección se apoyan a la
  // altura del terreno, no en la barandilla de la parte alta del muro.
  for(let i=city.survey?1:0;i<(city.survey?20:4);i++){
    const a=hasta[i],b=hasta[i+1],giro=heading(a,b)
    for(const s of [-1,1]){
      const p=along(a,b,.38+.44*r()),talla=.58+1.681*r()
      const q=offset(p,s*(1.736+talla),0,giro)
      if(city.collision(...q,talla) || city.stepAt(...q)!=null)continue
      const y=city.land.triangleHeight(...q)-.186
      bloque(m,q[0],y,q[1],talla,1.078*talla,talla*.867,r)
      city.solid(...q,talla*1.132,talla*1.131,0,talla)
      if(s>0)mata(q[0]+talla*.716,q[1]+talla*.703)
      if(i%3===0)agave(m,q[0]+.426,y,q[1]+talla*.79,1.017,r,false)
    }
  }
}
