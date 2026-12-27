import { M } from './mesh.js'

// Las piezas largas de mármol claro continúan hasta Jovellanos. Las
// juntas, la franja y las losas rojizas comparten cota y bisectrices.
export function losasTiendas(e,start,end,detail,plane){
  const n=Math.ceil(e.len/(detail?2.45:5)),paso=e.len/n
  for(let i=0;i<n;i++){
    const a=Math.max(start,i*paso),b=Math.min(end,(i+1)*paso)
    if(b-a<.0001)continue
    const losa=(x,y,c)=>plane(x,y,a,b,-.052,c,M.tile,3.8,null,[x/2.39,b/2.67,y/2.39,a/2.67])
    if(!detail){
      losa(-e.anden,e.anden,0xd4aba0)
      continue
    }
    for(const s of [-1,1]){
      const lado=(x,y,c)=>s<0?losa(-y,-x,c):losa(x,y,c)
      lado(.254,.304,0x76504b)
      lado(.304,1.836,0xdaaa95)
      lado(1.836,1.932,0xb17e73)
      lado(1.932,e.anden,0xd4a08c)
    }
    // Los insertos oscuros interrumpen la hilera de piezas blancas.
    const hasta=i%3===1?i*paso+.354:a
    if(hasta>a)plane(-.254,.254,a,Math.min(hasta,b),-.052,0x655f60,M.marble,1.8)
    if(hasta<b)plane(-.254,.254,Math.max(a,hasta),b,-.052,0xfff9ea,M.marble,1.8)
  }
}
