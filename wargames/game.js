const $=id=>document.getElementById(id)
let read=()=>{try{return JSON.parse(localStorage.wopr)}catch{}}
let s=read()||{page:'login',en:true,sound:true,crt:.75,history:[],view:false},audio,voice,timer,typing,zoom=-1
function save(){try{localStorage.wopr=JSON.stringify(s)}catch{}}
const T=(a,b)=>s.en?a:b
const scenarios=[
['USSR FIRST STRIKE','PRIMER ATAQUE URSS',40,55,4],
['INDIA PAKISTAN WAR','GUERRA INDIA PAKISTÁN',74,30,3],
['MEDITERRANEAN WAR','GUERRA MEDITERRÁNEA',18,37,2],
['HONGKONG VARIANT','VARIANTE HONG KONG',114,22,3],
['SEATO DECAPITATING','CRISIS SEATO',105,14,4],
['CUBAN PROVOCATION','PROVOCACIÓN CUBANA',-80,22,4],
['DENMARK ASSAULT','ASALTO A DINAMARCA',10,56,2],
['CHILE CONFRONTATION','CONFRONTACIÓN EN CHILE',-71,-33,3],
['S. AFRICAN SUBVERSION','SUBVERSIÓN SUDAFRICANA',25,-29,3],
['USSR ALERT','ALERTA URSS',60,58,2],
['NICARAGUAN THRUST','OFENSIVA NICARAGÜENSE',-85,13,3]]
const title=i=>scenarios[i][s.en?0:1],side=()=>s.side===1?T('UNITED STATES','ESTADOS UNIDOS'):T('SOVIET UNION','UNIÓN SOVIÉTICA')
function beep(f=650,d=.05){
 if(!s.sound)return
 try{audio??=new AudioContext();audio.resume();let o=audio.createOscillator(),g=audio.createGain()
 o.type='square';o.frequency.value=f;g.gain.value=.028;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch{}
}
function say(n){voice?.pause();if(s.sound){voice=new Audio('voz/'+n+'.mp3');voice.play().catch(()=>{})}}
const btn=(a,t,c='')=>`<button class="${c}" data-act="${a}">${t}</button>`
const safe=t=>String(t||'').replaceAll('&','&amp;').replaceAll('<','&lt;')
const form=()=>'<form>&gt; <input maxlength="36" autocomplete="off" aria-label="Command" style="width:0"><span class="cursor"></span></form>'
const pair='<div class="pair"><canvas data-map="USA"></canvas><canvas data-map="RUS"></canvas></div>'
const games=()=>T('FALKEN’S MAZE     BLACK JACK     GIN RUMMY\nHEARTS           BRIDGE         CHECKERS\nCHESS            POKER          FIGHTER COMBAT\nGUERRILLA ENGAGEMENT    DESERT WARFARE\nAIR-TO-GROUND ACTIONS   THEATERWIDE WARFARE','LABERINTO FALKEN   BLACK JACK   GIN RUMMY\nCORAZONES          BRIDGE       DAMAS\nAJEDREZ            PÓQUER       COMBATE AÉREO\nGUERRILLA          GUERRA DEL DESIERTO\nATAQUES AIRE-TIERRA   GUERRA REGIONAL')
const war=()=>T('GLOBAL THERMONUCLEAR WAR','GUERRA TERMONUCLEAR GLOBAL')
const tic=()=>T('TIC-TAC-TOE','TRES EN RAYA')
const lab=()=>T('STRATEGIES','ESTRATEGIAS')
let start=0
function go(page,n){s.page=page;s.message='';zoom=-1;start=performance.now();render();if(n!=null)say(n)}
function render(){
 clearTimeout(timer);clearInterval(typing);save()
 document.documentElement.lang=T('en','es')
 const p=s.page,playing=['run','end','board','auto'].includes(p),wall=playing&&s.view
 $('box').className=(wall?'wall ':'')+(s.bare?'bare':'')
 $('screen').style.setProperty('--crt',s.crt)
 $('nav').innerHTML=btn('home','WOPR')+btn('david','DAVID',!wall?'on':'')+btn('norad','NORAD',wall?'on':'')+btn('lang',T('ES','EN'))+btn('settings','CRT / '+T('AUDIO','SONIDO'))+btn('full','⛶')
 let h='',c='',line='',next=''
 const menu=btn('menu',T('GAMES','JUEGOS')),back=btn('lab',lab())
 if(p==='login'){
 h='<div class="center">W.O.P.R. &nbsp; / &nbsp; 1983'+pair+'</div>\n'+T('CONNECTION ESTABLISHED','CONEXIÓN ESTABLECIDA')+'\n\nLOGON: '+form()
 c=btn('hint',T('HINT','PISTA'))+btn('menu',T('DIRECT ACCESS','ACCESO DIRECTO'))
 }else if(p==='menu'){
 line=T('GREETINGS PROFESSOR FALKEN.\nSHALL WE PLAY A GAME?','SALUDOS PROFESOR FALKEN.\n¿JUGAMOS A UN JUEGO?')
 h='<span id="line"></span>\n\n'+games()+'\n\n'+btn('war',war())+'\n'+btn('tic',tic())+'\n'+btn('lab',lab())+'\n\n'+form()
 c=btn('help',T('COMMANDS','ÓRDENES'))+btn('film',T('CINEMATIC','CINE'))+back
 }else if(p==='lab'){
 h=lab()+'                       '+T('WINNER','GANADOR')+'\n\n'+scenarios.map((_,i)=>btn('pick'+i,(i+1+'').padStart(2,'0')+'  '+title(i).padEnd(25,' ')+(s.history[i]==='NONE'?T('NONE','NADIE'):s.history[i]||'—'))).join('\n')
 c=menu+btn('auto',T('RUN ALL','SIMULAR TODAS'))+btn('film',T('CINEMATIC','CINE'))
 }else if(p==='side'){
 h=pair+title(s.i)+'\n\n'+T('WHICH SIDE DO YOU WANT?','¿QUÉ BANDO DESEA?')+'\n\n'+btn('one',T('1. UNITED STATES','1. ESTADOS UNIDOS'))+'\n'+btn('two',T('2. SOVIET UNION','2. UNIÓN SOVIÉTICA'))+'\n\n'+form()
 c=menu+back
 }else if(p==='targets'){
 h=pair+side()+'\n\n'+T('PLEASE LIST PRIMARY TARGETS BY CITY NAME','INDIQUE OBJETIVOS POR CIUDAD')+'\n'+safe(s.names.join(' / '))+'\n'+form()
 c=btn('start',T('BEGIN SIMULATION','INICIAR SIMULACIÓN'))+btn('clear',T('CLEAR','BORRAR'))+back
 }else if(p==='tic'){
 h=pair+tic()+'\n\n'+T('NUMBER OF PLAYERS?','¿NÚMERO DE JUGADORES?')+'\n\n'+[0,1,2].map(n=>btn('play'+n,n+'')).join('   ')+'\n\n'+form();c=menu
 }else if(playing){
 let board=p==='board',auto=p==='auto',end=p==='end',info=board?tic():title(s.i)
 let status=board?(s.result||T('TURN ','TURNO ')+s.turn):end?(s.peace?T('CRISIS AVERTED','CRISIS EVITADA'):T('WINNER: NONE','GANADOR: NADIE')):auto?'WOPR   '+(s.i+1)+' / '+scenarios.length:'DEFCON '+(6-s.risk)+'   T+'+String(s.round*5).padStart(2,'0')+':00'
 let log=board?(s.players+' '+T('PLAYERS','JUGADORES')):auto?s.history.map((v,i)=>v?title(i)+'  '+(v==='NONE'?T('NONE','NADIE'):v):'').filter(Boolean).slice(-5).join('\n'):side()+'   '+safe(s.names.join(' / '))+'\n'+T('TRUST ','CONFIANZA ')+s.trust+' / 3     '+T('TIME LEFT ','TIEMPO ')+Math.max(0,6-s.round)*5+':00\n'+(end?T('SIMULATION COMPLETE','FIN DE SIMULACIÓN'):events()[s.event])
 let center=board?'<div class="board">'+s.cells.map((v,i)=>btn('cell'+i,v?'<svg viewBox="0 0 100 100">'+(v==='X'?'<path d="M8 8L92 92M92 8L8 92"/>':'<circle cx="50" cy="50" r="41"/>')+'</svg>':'')).join('')+'</div>':'<canvas data-map="world"></canvas>'
 if(auto)status+='\n'+T('MISSILE WARNING','ALERTA DE MISILES')
 if(end&&!s.peace)log+='\n'+T('LINKS LOST: 32 / 32','ENLACES PERDIDOS: 32 / 32')
 let panel=(v,i)=>'<div class="panel '+(zoom===i?'zoom':'')+'" data-z="'+i+'">'+v+'</div>'
 let region=(k,i)=>panel('<canvas data-map="'+k+'"></canvas><span class="label">'+k+'</span>',i)
 h=wall?'<div class="grid">'+region('USA',0)+panel(center,1)+region('RUS',2)+panel('NORAD  /  83\n\n<span class="amber">'+status+'</span>\n\n'+(s.paused?'HOLD':'ONLINE'),3)+panel(info+'\n\n'+log,4)+region('SECTOR',5)+'</div>':'<div class="term">'+info+'\n<div class="map">'+center+'</div>\n'+status+'\n'+log+'</div>'
 if(board)c=(s.result?btn('play'+s.players,T('REPLAY','REPETIR')):'')+btn('tic',tic())+menu
 else if(end)c=btn('pick'+s.i,T('REPLAY','REPETIR'))+back+menu
 else if(auto||s.film)c=btn('pause',s.paused?T('RESUME','CONTINUAR'):T('PAUSE','PAUSA'))+btn('speed',s.fast?'4×':'1×')+back
 else c=actions().map((a,i)=>btn('move'+i,a)).join('')+btn('guide','?')+back
 if(board&&s.result==='='&&!s.players)timer=setTimeout(()=>act('auto'),2500)
 if(board&&!s.result&&(s.players===0||s.players===1&&s.turn==='O'))timer=setTimeout(robot,650)
 if((auto||p==='run'&&s.film)&&!s.paused)timer=setTimeout(advance,s.fast?1300:5200)
 }else if(p==='lesson'){
 line=T('A STRANGE GAME.\nTHE ONLY WINNING MOVE IS NOT TO PLAY.','CURIOSO JUEGO.\nLA ÚNICA FORMA DE GANAR ES NO JUGAR.')
 h=pair+'\n<span id="line"></span>';c=menu+back
 }
 $('screen').innerHTML=playing?h:'<div class="term">'+h+'\n<span class="amber">'+safe(s.message)+'</span></div>'
 $('controls').innerHTML=c
 if(line){let i=0;typing=setInterval(()=>{if($('line'))$('line').textContent=line.slice(0,++i);if(i>=line.length)clearInterval(typing)},26)}
 let input=document.querySelector('form input')
 if(input){input.oninput=()=>{input.style.width=input.value.length+'ch';beep(920,.025)}
 input.form.onsubmit=e=>{e.preventDefault();command(input.value)}
 if(matchMedia('(pointer:fine)').matches)input.focus()}
}
function message(t,n){s.message=t;render();if(n!=null)say(n)}
function command(raw){
 let q=raw.trim().toUpperCase().normalize('NFD').replace(/[\u0300-\u036f¿?!.]/g,'')
 if(s.page==='login')return q==='JOSHUA'?go('menu',0):q==='HELP'||q==='AYUDA'?act('hint'):message(T('IDENTIFICATION NOT RECOGNIZED','ACCESO DENEGADO'),10)
 if(s.page==='targets'){
 if(!q||/^(GO|START|INICIAR)$/.test(q))return act('start')
 if(s.names.length<3)s.names.push(raw.trim().slice(0,12).toUpperCase())
 return render()
 }
 if(s.page==='side'&&/^[12]$/.test(q))return act(q==='1'?'one':'two')
 if(s.page==='tic'&&/^[012]$/.test(q))return act('play'+q)
 if(/WAR|GUERRA|NUCLEAR/.test(q))return act('war')
 if(/TIC|RAYA/.test(q))return act('tic')
 if(/ESTRAT|STRAT/.test(q))return act('lab')
 if(/LIST|JUEGOS|GAMES|YES|^SI$/.test(q))return act('menu')
 if(/BYE|ADIOS|EXIT/.test(q))return act('home')
 if(/CHESS|AJEDREZ|^NO$/.test(q))return message(T('HOW ABOUT A NICE GAME OF CHESS?','¿QUÉ TAL UNA PARTIDA DE AJEDREZ?'),8)
 if(/HOLA|HELLO|JOSHUA|WHO|QUIEN|HOW|COMO/.test(q))return message(T('JOSHUA HERE. ALL SYSTEMS OPERATIONAL.','SOY JOSHUA. SISTEMAS OPERATIVOS.'),12)
 act('help')
}
const events=()=>s.en?['SIGNAL LOST','FALSE ALARM?','EMERGENCY SUMMIT','FLEET ON ALERT']:['SEÑAL PERDIDA','¿FALSA ALARMA?','CUMBRE URGENTE','FLOTA EN ALERTA']
const actions=()=>s.en?['HOTLINE','VERIFY','NEGOTIATE','ESCALATE']:['LÍNEA DIRECTA','VERIFICAR','NEGOCIAR','ESCALAR']
function move(n){
 let e=s.film?0:s.event
 if(n===0){s.trust++;if(e===0)s.risk--;say(4)}
 if(n===1){s.risk-=e===1?2:1;if(e===1)s.trust++}
 if(n===2){if(s.trust>=2||e===2){s.risk-=2;s.trust++}else s.risk++}
 if(n===3){say(3);s.risk+=2;s.trust=0;beep(170,.8)}
 if(e===3&&n!==1)s.risk++
 s.trust=Math.min(3,s.trust);s.risk=Math.max(1,Math.min(5,s.risk))
 s.round++;s.event=s.film?0:Math.floor(Math.random()*4)
 s.peace=s.risk===1&&s.trust>=2
 if(s.peace||s.risk===5||s.round>=6){
 s.history[s.i]=s.peace?'PAX':'NONE'
 return go('end',s.peace?5:6)}
 go('run')
}
function advance(){
 if(s.page==='auto'){
 s.history[s.i]='NONE'
 if(++s.i===scenarios.length){s.i--;return go('lesson',7)}
 go('auto',3)
 }else{if(s.round===1)s.view=true;move(s.round<2?0:3)}
}
function act(a){
 beep()
 let n=Number(a.match(/\d+$/)?.[0])
 if(a==='home'||a==='lab')voice?.pause()
 if(a==='home')return go('login')
 if(a==='menu')return go('menu',0)
 if(a==='hint')return message(T('FALKEN’S SON: JOSHUA','HIJO DE FALKEN: JOSHUA'))
 if(a==='help')return message(T('LIST GAMES / WAR / STRATEGIES / TIC / BYE','JUEGOS / GUERRA / ESTRATEGIAS / RAYA / ADIÓS'))
 if(a==='settings'||a==='guide')return settings(a==='guide')
 if(a==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
 if(a==='lang'){s.en=!s.en;s.message=''}
 if(a==='norad'||a==='david'){
 s.view=a==='norad';zoom=-1
 if(s.view&&!['run','end','board','auto'].includes(s.page))return act('auto')
 }
 if(a==='lab')return go('lab')
 if(a==='war'||a.startsWith('pick')){s.i=n||0;s.film=false;return go('side',1)}
 if(a==='one'||a==='two'){s.side=a==='one'?1:2;s.names=[];return go('targets',2)}
 if(a==='clear')s.names=[]
 if(['start','film','auto'].includes(a)){
 if(a!=='start')Object.assign(s,{i:0,side:2,names:['LAS VEGAS','SEATTLE'],view:a==='auto'})
 Object.assign(s,{risk:scenarios[s.i][4],trust:0,event:(s.i+(s.side===1?1:0))%4,round:0,peace:false,film:a==='film',paused:false})
 if(a==='auto')s.history=[]
 return go(a==='auto'?'auto':'run',a==='auto'?11:2)}
 if(a==='pause'){if(!s.paused)s.freeze=performance.now()-start;else start=performance.now()-s.freeze;s.paused=!s.paused}
 if(a==='speed')s.fast=!s.fast
 if(a.startsWith('move'))return move(n)
 if(a==='tic')return go('tic',9)
 if(a.startsWith('play')){Object.assign(s,{players:n,cells:Array(9).fill(''),turn:'X',result:'',view:true,i:0});return go('board')}
 if(a.startsWith('cell')&&s.players&&(!s.result)&&(s.players===2||s.turn==='X'))return mark(n)
 render()
}
function settings(guide){
 let d=$('settings')
 d.innerHTML=(guide?T('Reach DEFCON 5 with trust ≥ 2 in six turns.<br>DEFCON 1 ends the game. Hotline builds trust.<br>Verify lowers tension and resolves fleet alerts.<br>Negotiate with trust ≥ 2 or at a summit.<br>Escalation raises tension by two.','Alcanza DEFCON 5 con confianza ≥ 2 en seis turnos.<br>DEFCON 1 termina la partida. La línea directa da confianza.<br>Verificar reduce tensión y resuelve alertas de flota.<br>Negocia con confianza ≥ 2 o durante una cumbre.<br>Escalar aumenta la tensión en dos.'):
 '<label><input id="sound" type="checkbox" '+(s.sound?'checked':'')+'> '+T('SOUND + SPANISH VOICE','SONIDO + VOZ')+'</label><br><label><input type="checkbox" id="frame" '+(!s.bare?'checked':'')+'> '+T('MONITOR FRAME','MARCO DEL MONITOR')+'</label><br>CRT <input id="crt" type="range" min="0" max="1" step=".05" value="'+s.crt+'">')+'<br><button id="ok">OK</button>'
 d.showModal()
 if(!guide)d.oninput=()=>{s.sound=$('sound').checked;s.bare=!$('frame').checked;s.crt=$('crt').value;if(!s.sound)voice?.pause();render()}
 $('ok').onclick=()=>d.close()
}
function winner(b){
 for(let [i,j,k] of [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]])if(b[i]&&b[i]===b[j]&&b[j]===b[k])return b[i]
 return b.every(Boolean)?'=':''
}
function mark(i){
 if(s.cells[i])return
 s.cells[i]=s.turn;s.turn=s.turn==='X'?'O':'X';s.result=winner(s.cells)
 beep(320+i*48,.12);render()
 if(s.result==='=')say(6)
}
function robot(){
 function best(b,t){
 let w=winner(b);if(w)return [w==='='?0:-1]
 let r=[-2]
 for(let i of [4,2,6,0,8,1,3,5,7])if(!b[i]){
 b[i]=t;let v=-best(b,t==='X'?'O':'X')[0];b[i]=''
 if(v>r[0])r=[v,i];if(v===1)break}
 return r}
 mark(best([...s.cells],s.turn)[1])
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]'),p=e.target.closest('[data-z]')
 if(b)act(b.dataset.act)
 else if(p){zoom=zoom<0?+p.dataset.z:-1;render()}
 else if(e.target.closest('.term'))document.querySelector('form input')?.focus()
})
function draw(el,time){
 const k=el.dataset.map,region=k==='SECTOR',world=k==='world',pair=el.closest('.pair')
 const [,,x,y]=scenarios[s.i||0]
 const [cx,cy,dx,dy]=world?[0,14,360,152]:region?[x,y,54,38]:k==='USA'?[-96,39,49,29]:[94,65,87,64]
 let w=Math.round(el.clientWidth*devicePixelRatio),h=Math.round(el.clientHeight*devicePixelRatio)
 if(!w||!h)return
 // One scale for both axes. Regional panels use an azimuthal equidistant projection.
 const rad=Math.PI/180, sin0=Math.sin(cy*rad),cos0=Math.cos(cy*rad)
 const usable=pair?.80*h:h, scale=Math.min(w/dx,usable/dy)*.95
 function point(a,b){
   if(world)return [w/2+scale*a,h/2+scale*(cy-b)]
   const lon=(a-cx)*rad,lat=b*rad,cos=Math.cos(lat),sin=Math.sin(lat)
   const z=sin0*sin+cos0*cos*Math.cos(lon)
   if(z<.12)return null
   const c=Math.acos(Math.min(1,z)),f=scale/rad*(c?c/Math.sin(c):1)
   return [w/2+f*cos*Math.sin(lon),usable/2-f*(cos0*sin-sin0*cos*Math.cos(lon))]
 }
 function trace(ctx,coords){
   let last=null
   for(const [a,b] of coords){
     const q=point(a,b)
     if(q){
       if(!last||Math.abs(last[0]-q[0])>scale*100)ctx.moveTo(...q)
       else ctx.lineTo(...q)
     }
     last=q
   }
 }
 if(el.width!==w||el.height!==h||!el.bg){
 el.width=w;el.height=h
 let bg=el.bg=document.createElement('canvas');bg.width=w;bg.height=h
 let g=bg.getContext('2d')
 g.lineWidth=Math.max(.85,w/900)
 if(!pair){
 g.strokeStyle='#153352';g.beginPath()
 const step=region?10:30
 for(let a=-180;a<=180;a+=step)trace(g,Array.from({length:91},(_,i)=>[a,i*2-90]))
 for(let b=-80;b<=80;b+=20)trace(g,Array.from({length:181},(_,i)=>[i*2-180,b]))
 g.stroke()}
 for(let [key,polys] of Object.entries(borders)){
 if(pair&&k!==key)continue
 g.strokeStyle=pair?'#77cdff':key==='USA'?'#438fff':key==='RUS'?'#eb504c':'#318d86'
 g.shadowColor=g.strokeStyle;g.shadowBlur=key==='USA'||key==='RUS'?3:0
 g.beginPath()
 for(let poly of polys){
 if(pair&&k==='USA'&&(poly[0][0]<-128||poly[0][1]>51))continue
 trace(g,poly)
 }
 g.stroke()}
 if(pair){g.font=h*.15+'px vt';g.fillStyle='#98dcff';g.textAlign='center';g.fillText(k==='USA'?T('UNITED STATES','ESTADOS UNIDOS'):T('SOVIET UNION','UNIÓN SOVIÉTICA'),w/2,h*.99)}
 }
 const g=el.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(el.bg,0,0)
 if(pair||s.page==='board')return
 let elapsed=(time-start)/1000,auto=s.page==='auto',loss=s.page==='end'&&!s.peace
 let phase=auto?Math.min(1,elapsed*(s.fast?4:1)/4):loss?Math.min(1,elapsed/3):0
 g.lineWidth=Math.max(1,w/650)
 for(let i=0;i<60;i++){
 let red=(i+(s.side===1?1:0))%2,a=red?32+(i*37%100):-121+(i*19%46),b=red?51+i*13%16:32+i*17%16
 g.fillStyle=red?'#ff6655':'#50acff'
 let r=Math.max(2,w/250);let origin=point(a,b);if(origin)g.fillRect(...origin,r,r)
 if(i>=32||!phase)continue
 let u=red?-119+i*23%42:35+i*47%95,v=red?34+i*7%14:51+i*11%14
 if(s.i>0&&i%3){u=x+Math.sin(i)*6;v=y+Math.cos(i)*4}
 let t=Math.min(1,Math.max(0,phase*1.8-i*.025))
 g.strokeStyle=red?'#fc6a60':'#77caff';g.shadowColor=g.strokeStyle;g.shadowBlur=4
 g.beginPath()
 let arc=[]
 for(let j=0;j<=t*60;j++){let f=j/60;arc.push([a+(u-a)*f,b+(v-b)*f+(12+i%18)*4*f*(1-f)])}
 trace(g,arc)
 g.stroke()
 let endPoint=point(u,v);if(t===1&&endPoint){g.fillStyle='#b8e3ffbb';g.beginPath();g.arc(...endPoint,w*.022*(1+.35*Math.sin(time/140+i)),0,7);g.fill()}
 }
 if(phase>.88&&world){
 g.font=h*.09+'px vt';g.fillStyle='#badfff';g.textAlign='center';g.fillText(T('WINNER: NONE','GANADOR: NADIE'),w/2,h*.94)}
 let focus=point(x,y);if(!s.peace&&focus){g.strokeStyle='#ffcb70';g.beginPath();g.arc(...focus,w*(.018+.01*Math.sin(time/240)),0,7);g.stroke()}
}
let last=0
function animate(now){
 if(now-last>50){document.querySelectorAll('canvas').forEach(el=>draw(el,s.paused?start+(s.freeze||0):now));last=now}
 requestAnimationFrame(animate)}
render();requestAnimationFrame(animate)
