const $=id=>document.getElementById(id)
const say=message=>$('status').textContent=message
const player=new Audio()
const [song,pcm]=demo()
player.src=URL.createObjectURL(song)
let ctx,fft,out,monitor,recorder,scene=0,color=0,muted=false
const spectrum=new Uint8Array(512)
async function init(){
 if(!ctx){
  ctx=new AudioContext()
  fft=ctx.createAnalyser();fft.fftSize=1024;fft.smoothingTimeConstant=.75
  ctx.createMediaElementSource(player).connect(fft)
  monitor=ctx.createGain();fft.connect(monitor);monitor.connect(ctx.destination)
  monitor.gain.value=muted?0:1
  out=ctx.createMediaStreamDestination();fft.connect(out)
 }
 await ctx.resume()
}
function ui(){
 for(const [id,index] of [['scenes',scene],['colors',color]]){
  Array.from($(id).children).forEach((btn,i)=>{
   btn.setAttribute('aria-pressed',String(i===index))
   if(id==='scenes')paint(btn.firstChild,i,color,1,.3,.2,.1)
  })
 }
 $('sceneName').textContent='0'+(scene+1)+'   /   '+names[scene].toUpperCase()
 $('colorName').textContent=palettes[color][0]
 document.body.style.setProperty('--accent',palettes[color][4])
 for(const key of ['speed','react'])$(key+'Out').textContent=$(key).value+'%'
}
names.forEach((name,i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas')
 c.width=192;c.height=108;b.append(c,name);b.onclick=()=>{scene=i;ui()};$('scenes').append(b)
})
palettes.forEach(([label,...colors],i)=>{
 const b=document.createElement('button')
 b.title=label;b.setAttribute('aria-label',label)
 b.style.background='linear-gradient(115deg,'+colors.join(',')+')'
 b.onclick=()=>{color=i;ui()};$('colors').append(b)
})
function apply(){
 const match=location.hash.match(/^#([0-2])-([0-4])-(100|\d{1,2})-(100|\d{1,2})$/)
 const [,s,c,r,v]=match||['',0,0,75,45]
 scene=+s;color=+c;$('react').value=r;$('speed').value=v;ui()
}
window.onhashchange=apply;apply()
$('reset').onclick=()=>{history.replaceState(null,'',location.pathname);apply()}
$('speed').oninput=$('react').oninput=ui
$('random').onclick=()=>{
 scene=(scene+1+Math.floor(Math.random()*2))%3;color=(color+1+Math.floor(Math.random()*4))%5
 $('speed').value=20+Math.random()*70;$('react').value=40+Math.random()*60;ui()
}
$('share').onclick=async()=>{
 const url=location.origin+location.pathname+'#'+[scene,color,$('react').value,$('speed').value].join('-')
 try{await navigator.clipboard.writeText(url);say('Preset link copied. Only visual settings are shared.')}
 catch{prompt('Copy your visual preset',url)}
}
let peaks=[]
function analyze(data){
 peaks=Array.from({length:220},(_,j)=>{
  let peak=0
  for(let i=Math.floor(j*data.length/220);i<(j+1)*data.length/220;i+=7)peak=Math.max(peak,Math.abs(data[i]))
  return peak
 })
}
analyze(pcm)
function stamp(v){return Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')}
function drawWave(){
 const w=$('wave'),g=w.getContext('2d'),duration=player.duration||0
 g.clearRect(0,0,w.width,w.height)
 peaks.forEach((v,i)=>{
  const h=4+Math.min(89,v*112)
  g.fillStyle=i/peaks.length<player.currentTime/duration?palettes[color][4]:'#666879'
  g.fillRect(i*w.width/peaks.length,(96-h)/2,4.7,h)
 })
 w.setAttribute('aria-valuenow',Math.floor(player.currentTime));w.setAttribute('aria-valuemax',Math.floor(duration))
 $('time').textContent=stamp(player.currentTime)+' / '+stamp(duration)
}
$('wave').onpointerdown=e=>{
 const r=$('wave').getBoundingClientRect()
 if(player.duration)player.currentTime=(e.clientX-r.left)/r.width*player.duration
}
$('wave').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();player.currentTime+=e.key==='ArrowRight'?5:-5}
}
async function toggle(){
 try{if(player.paused){await init();await player.play()}else player.pause()}
 catch{say('Cannot play this file. Try an MP3 or WAV.')}
}
$('play').onclick=toggle
function state(){
 $('play').textContent=player.paused?'▶':'Ⅱ'
 $('play').setAttribute('aria-label',player.paused?'Play':'Pause')
 $('mode').textContent=recording()?'RECORDING':player.paused?'PREVIEW':'LIVE'
}
player.onplay=state
player.onpause=()=>{if(recording())recorder.stop();state()}
$('mute').onclick=()=>{
 muted=!muted;if(monitor)monitor.gain.value=muted?0:1
 $('waves').style.display=muted?'none':''
 $('mute').setAttribute('aria-label',muted?'Unmute':'Mute')
 say(muted?'Speakers muted. Recordings still include audio.':'Speakers on.')
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=e=>{loadTrack(e.target.files[0]);e.target.value=''}
let generation=0
async function loadTrack(file){
 if(!file)return
 if(recording())return say('Stop recording before switching tracks.')
 if(file.size>150*1024*1024)return say('Choose an audio file under 150 MB.')
 const id=++generation
 try{
  say('Reading waveform…');await init()
  const decoded=await ctx.decodeAudioData(await file.arrayBuffer())
  if(id!==generation||recording())return
  player.pause();URL.revokeObjectURL(player.src)
  player.src=URL.createObjectURL(file)
  analyze(decoded.getChannelData(0));$('track').textContent=file.name;$('source').textContent='Local audio'
  say('Loaded locally. Press play or record.')
 }catch{say('Could not decode this track. Try an MP3 or WAV.')}
}
window.ondragover=e=>{e.preventDefault();document.body.classList.add('over')}
window.ondragleave=()=>document.body.classList.remove('over')
window.ondrop=e=>{e.preventDefault();document.body.classList.remove('over');loadTrack(e.dataTransfer.files[0])}
async function fullscreen(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await $('stage').requestFullscreen()}
 catch{say('Fullscreen unavailable in this browser.')}
}
$('full').onclick=fullscreen
window.onkeydown=e=>{
 if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.code==='Space'&&!e.target.matches('button,input')){e.preventDefault();toggle()}
 if(e.key==='f')fullscreen()
 if(['1','2','3'].includes(e.key)){scene=+e.key-1;ui()}
}
function recording(){return recorder?.state==='recording'}
$('rec').onclick=async()=>{
 if(recording()){recorder.stop();return}
 if(!window.MediaRecorder||!$('view').captureStream)return say('Recording needs a browser with MediaRecorder and canvas capture.')
 $('rec').disabled=true
 let stream
 try{
  await init()
  stream=$('view').captureStream(30)
  stream.addTrack(out.stream.getAudioTracks()[0].clone())
  const mimeType=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))
  if(!mimeType)throw Error('format')
  recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:6500000})
  const chunks=[]
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  recorder.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop())
   const link=$('download')
   if(link.href)URL.revokeObjectURL(link.href)
   const blob=new Blob(chunks,{type:mimeType})
   link.href=URL.createObjectURL(blob);link.download='phaseglass.'+(mimeType.includes('mp4')?'mp4':'webm')
   link.hidden=!blob.size
   say(blob.size?'Recording ready · '+(blob.size/1048576).toFixed(1)+' MB':'No video captured. Try a longer clip.')
   $('rec').innerHTML='<span class="dot"></span>Record';$('rec').classList.remove('active');state()
  }
  await player.play();recorder.start(1000)
  $('rec').textContent='■ Stop';$('rec').classList.add('active');state()
  say('Recording video and sound. Keep this tab visible. Pause or stop to finish.')
 }catch{stream?.getTracks().forEach(t=>t.stop());say('Recording unavailable. Try a current desktop browser.')}
 finally{$('rec').disabled=false}
}
let t=0,last=0,prevWave=-100
function frame(now){
 requestAnimationFrame(frame)
 if(now-last<1000/55)return
 const dt=Math.min(.09,(now-last)/1000);last=now
 if(now-prevWave>90){drawWave();prevWave=now}
 const scale=$('react').value/70
 let bass=.16+.08*sin(t*3),mid=.12,high=.12
 if(!player.paused&&fft){
  fft.getByteFrequencyData(spectrum)
  function band(lo,hi){let v=0;for(let i=lo;i<hi;i++)v+=spectrum[i];return v/((hi-lo)*255)}
  bass=band(1,5)*scale;mid=band(6,43)*scale;high=band(44,190)*scale
 }
 t+=dt*($('speed').value/50)*(.5+bass*.85)
 paint($('view'),scene,color,t,bass,mid,high,player.paused||!scale?null:spectrum)
}
requestAnimationFrame(frame)
