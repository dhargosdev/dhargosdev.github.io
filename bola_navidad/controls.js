const stage=by('stage'),about=by('about'),motion=by('motion')
let pointer=null,startX=0,startAngle=0
stage.onpointerdown=e=>{
 if(pointer!==null)return
 pointer=e.pointerId;stage.setPointerCapture(pointer)
 startX=e.clientX;startAngle=angle
}
stage.onpointermove=e=>{
 if(e.pointerId===pointer){
  angle=startAngle+(e.clientX-startX)*5/stage.clientWidth
  dirty=true
 }
}
stage.onlostpointercapture=()=>pointer=null
function agitate(){
 shake()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
  stage.animate([0,-3,3,-2,2,-1,0].map(a=>({transform:'rotate('+a+'deg) translateX('+a+'%)'})),{duration:540})
}
by('shake').onclick=agitate
by('info').onclick=()=>about.showModal()
by('closeAbout').onclick=()=>about.close()
onkeydown=e=>{
 if(about.open||e.target.tagName==='BUTTON')return
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)agitate()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){angle+=e.key==='ArrowRight'?.16:-.16;dirty=true}
}
const expand=by('expand')
expand.hidden=!document.fullscreenEnabled
expand.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{expand.hidden=true}
}
document.onfullscreenchange=()=>expand.setAttribute('aria-label',document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa')
let previous,peak=-1000,cooldown=0
function sense(e){
 const a=e.accelerationIncludingGravity?.x!=null?e.accelerationIncludingGravity:e.acceleration
 if(a?.x==null||about.open)return
 const now=performance.now()
 // Compare across a short interval even on high-frequency accelerometers.
 if(previous&&now-previous.time<60)return
 if(previous&&now>cooldown&&now-previous.time<220){
  const delta=Math.hypot(a.x-previous.x,a.y-previous.y,a.z-previous.z)
  if(delta>8&&now-peak>55){
   if(now-peak<520){agitate();cooldown=now+1200}
   peak=now
  }
 }
 previous={x:a.x,y:a.y,z:a.z,time:now}
}
const Motion=window.DeviceMotionEvent
if(Motion&&isSecureContext&&navigator.maxTouchPoints){
 if(typeof Motion.requestPermission==='function'){
  motion.hidden=false
  motion.onclick=async()=>{
   try{
    if(await Motion.requestPermission()!=='granted')throw Error()
    addEventListener('devicemotion',sense)
    motion.textContent='Movimiento activado'
   }catch{motion.textContent='Sin permiso de movimiento. Usa el botón.'}
   motion.disabled=true
  }
 }else{
  addEventListener('devicemotion',sense)
  if(navigator.maxTouchPoints)addEventListener('devicemotion',e=>{
   if(e.accelerationIncludingGravity?.x!=null||e.acceleration?.x!=null){
    motion.hidden=false;motion.disabled=true;motion.textContent='También puedes agitar el móvil'
   }
  },{once:true})
 }
}

// If autoplay is blocked, retry from a user gesture until playback starts.
const music=by('music'),sound=by('sound')
let waitingForGesture=true
function showPlayback(){
 const playing=!music.paused
 if(playing)waitingForGesture=false
 sound.classList.toggle('playing',playing)
 sound.title=playing?'Pausar música':'Reproducir música'
 sound.setAttribute('aria-label',sound.title)
}
async function playMusic(){
 try{await music.play()}
 catch{showPlayback()}
}
music.addEventListener('playing',showPlayback)
music.addEventListener('pause',showPlayback)
sound.onclick=()=>{
 waitingForGesture=false
 if(music.paused)playMusic()
 else music.pause()
}
function tryMusic(e){
 if(!waitingForGesture||sound.contains(e.target)||e.key==='Tab')return
 if(music.paused)playMusic()
}
for(const type of ['click','pointerup','keydown'])document.addEventListener(type,tryMusic,true)
playMusic()
