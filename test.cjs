const test=require('node:test'),assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const api=vm.runInNewContext(['art','demo'].map(n=>fs.readFileSync('public/'+n+'.js','utf8')).join('\n')+'\n;({demo,paint})',{Blob})
test('demo contains one minute of audible PCM',()=>{
 const [file,data]=api.demo()
 assert.equal(file.size,44+60*24000*2)
 assert(data.some(v=>Math.abs(v)>.2));assert(data.every(Number.isFinite))
})
test('all scenes and palettes draw finite coordinates',()=>{
 let vertices=0
 const ctx=new Proxy({lineTo(x,y){assert(Number.isFinite(x+y));vertices++},createRadialGradient:()=>({addColorStop(){}})},{get:(t,p)=>t[p]||(()=>{})})
 for(let i=0;i<3;i++)for(let j=0;j<5;j++)api.paint({width:1280,height:720,getContext:()=>ctx},i,j,4,.9,.7,.5,new Uint8Array(512).fill(128))
 assert(vertices>100000)
})
