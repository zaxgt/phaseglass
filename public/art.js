const palettes=[
 ['Ultraviolet','#4234ff','#bb63ff','#ff82bd','#92edff'],
 ['Solar','#c52412','#ff6321','#ffbf4a','#fff3b0'],
 ['Glacier','#1842ff','#009fff','#27e2cb','#ccfff4'],
 ['Candy','#9821df','#ff1972','#ff9965','#ffdfec'],
 ['Chrome','#4a5164','#8492a8','#d4e4ff','#ffffff']
]
const names=['Flux knot','Echo field','Supernova']
const {sin,cos,PI}=Math, tau=2*PI
function paint(canvas,scene,palette,t,bass,mid,high,spectrum){
 const ctx=canvas.getContext('2d'),colors=palettes[palette]
 ctx.save()
 ctx.scale(canvas.width/1280,canvas.height/720)
 ctx.fillStyle='#030309';ctx.fillRect(0,0,1280,720)
 ctx.translate(640,360)
 ctx.globalCompositeOperation='lighter'
 function glow(x,y,r,color,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,'transparent')
  ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 glow(-160,60,510,colors[1],.21+bass*.14)
 glow(175,-44,415,colors[2],.1+mid*.12)
 for(let i=0;i<680;i++){
  const x=sin(i*723.42)*680,y=cos(i*48.37)*380
  ctx.globalAlpha=(.28+.22*sin(t+i))*(.48+high)
  ctx.fillStyle=colors[1+i%4];ctx.fillRect(x+14*sin(i+t*.24),y+9*cos(t*.4+i),i%4===0?2:1,1.5)
 }
 function thread(index,opacity,width){
  ctx.strokeStyle=colors[1+index%4];ctx.globalAlpha=Math.min(1,opacity)
  ctx.lineWidth=width;ctx.stroke()
 }
 const fft=(n)=>spectrum?spectrum[Math.floor(Math.abs(n)*240)%240]/255:0
 if(scene===0){
  // A (2,3) torus knot framed by a twisting bundle of filaments.
  const turn=.32*sin(t*.4),tilt=.43*cos(t*.5)
  ctx.rotate(t*.14)
  const steps=360
  const path=[]
  for(let j=0;j<=steps;j++){
   const a=j*tau/steps,b=3*a+t*.34,r=179+63*cos(b)+bass*26
   path.push([a,b,r,cos(2*a),sin(2*a),fft(sin(2*a))])
  }
  for(let i=0;i<108;i++){
   const p=i*tau/108
   ctx.beginPath()
   for(const [a,b,r,c,s,amp] of path){
    const q=p+4*a+.8*sin(b*2+t)+t*.7
    const radius=(45+15*sin(3*p+2*a+t)+mid*25+amp*18)*(1+.23*sin(5*a-t))
    const f=r+radius*cos(q),x=f*c,y=f*s,z=91*sin(b)+radius*sin(q)
    const X=x*cos(turn)-z*sin(turn),Z=x*sin(turn)+z*cos(turn)
    const scale=965/(1060+Z*cos(tilt)-y*sin(tilt))
    ctx.lineTo(X*scale,(y*cos(tilt)+Z*sin(tilt))*scale)
   }
   ctx.closePath()
   const band=Math.floor(i/27)
   thread(band,.29+.16*cos(p*7)+high*.14,i%7?1.05:2.1)
   if(i%4===0)thread(band,.045,10)
  }
 }else if(scene===1){
  for(let i=0;i<100;i++){
   const v=i/100
   ctx.beginPath()
   for(let j=0;j<=360;j++){
    const u=j/360,x=(u-.5)*1400
    const amp=sin(u*PI)*(130+100*bass+55*fft(u))
    const y=amp*(sin(9*u+v*3+t)*.74+cos(18*u-v*4-t*.6)*.5+sin(28*u+t*2+v*7)*(.15+mid*.3))
    ctx.lineTo(x,y+(v-.5)*160)
   }
   thread(Math.floor(i/25),.33,1.25)
   if(i%4===0)thread(Math.floor(i/25),.06,9)
  }
 }else{
  ctx.rotate(t*.12)
  for(let i=0;i<940;i++){
   const a=i/940*tau,k=.5+.5*sin(a*12+t),amp=fft(sin(a*3))
   const r=121+35*bass+12*sin(7*a+t*2)+7*cos(17*a-t)
   const length=32+115*k+amp*130+66*high+40*sin(129*a+t)
   ctx.beginPath()
   for(let j=0;j<=22;j++){
    const v=j/22,d=r+v*length,angle=a+v*.32*sin(a*6+t)+v*v*.14
    ctx.lineTo(d*cos(angle),d*sin(angle))
   }
   thread(Math.floor(i/235),.16+.5*k,i%11?1:2.5)
  }
  glow(0,0,186,colors[1],.35)
 }
 ctx.restore()
}
