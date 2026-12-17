// One minute of original 128 BPM synth music. Generate PCM locally.
function demo(){
 const rate=24000,n=rate*60,data=new Float32Array(n),step=60/128/4
 let seed=76
 const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5)
 for(let i=0;i<n;i++){
  const t=i/rate,q=t/step,s=Math.floor(q),beat=t%(4*step),u=t%step
  const root=[38,34,41,36][Math.floor(s/32)%4]
  const hz=m=>440*2**((m-69)/12)
  const arp=[0,7,12,15,19,15,12,7][s%8]
  const p=tau*u*hz(root+24+arp),b=tau*beat*hz(root)
  const kick=.54*sin(tau*(49*beat+2.7*(1-Math.exp(-beat*34))))*Math.exp(-beat*12)
  const hat=noise()*Math.exp(-u*69)*(s%4===2?.37:.11)
  const clap=s%8===4?noise()*.42*Math.exp(-u*23):0
  const bass=.31*(sin(b)+.22*sin(2*b))*sin(PI*beat/(4*step))
  const lead=.16*sin(p+1.6*sin(p*2)*Math.exp(-u*28))*Math.exp(-u*17)*Math.min(u*500,1, (step-u)*500)
  data[i]=(kick+hat+clap+bass+lead+(data[i-8438]||0)*.21)*.72*Math.min(1,(60-t)*2)
 }
 const buffer=new ArrayBuffer(44+n*2),v=new DataView(buffer)
 const str=(i,s)=>[...s].forEach((a,j)=>v.setUint8(i+j,a.charCodeAt(0)))
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 for(const [i,x] of [[4,36+n*2],[16,16],[24,rate],[28,rate*2],[40,n*2]])v.setUint32(i,x,true)
 for(const [i,x] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,x,true)
 data.forEach((x,i)=>v.setInt16(44+2*i,Math.max(-1,Math.min(1,x))*32767,true))
 return [new Blob([buffer],{type:'audio/wav'}),data]
}
