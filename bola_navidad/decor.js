const TAU=Math.PI*2, rand=Math.random
const by=id=>document.getElementById(id)
for(let i=0;i<6;i++) by('flake').innerHTML+='<path transform="rotate('+60*i+')" d="M0 0V-14M-4-10L0-6L4-10M-2-13L0-11L2-13"/>'
function fade(g,...colors){
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function spot(ctx,x,y,r,...colors){
 ctx.fillStyle=fade(ctx.createRadialGradient(x,y,0,x,y,r),...colors)
 ctx.fillRect(x-r,y-r,2*r,2*r)
}
function star(ctx,x,y,r,color){
 ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.beginPath()
 for(let n=0;n<4;n++){ctx.lineTo(0,-r);ctx.quadraticCurveTo(0,0,r,0);ctx.rotate(TAU/4)}
 ctx.fill();ctx.restore()
}
function sky(){
 const el=by('sky'),c=el.getContext('2d'),w=innerWidth,h=innerHeight,D=Math.min(2,devicePixelRatio)
 el.width=w*D;el.height=h*D;c.scale(D,D)
 c.fillStyle=fade(c.createLinearGradient(0,0,0,h),'#020819','#0b2442','#123055','#061731','#020917');c.fillRect(0,0,w,h)
 spot(c,w/2,h*.46,h*.64,'#458ac6ab','#2168a53d','#081d3500')
 for(let i=0;i<w*h/1700;i++){
  const x=rand()*w,y=rand()*h,r=rand()**3
  c.globalAlpha=.16+rand()*.7
  spot(c,x,y,1+r*2,'#efffff','#def0ff00')
  if(i%18===0)star(c,x,y,2+rand()*5,i%36?'#ffdd92':'white')
 }
 for(let i=0;i<95;i++){
  const x=rand()*w,y=rand()*h,r=3+rand()**3*23
  if(Math.abs(x-w/2)<w*.23||y<h*.23)continue
  c.globalAlpha=.07+rand()*.28
  const col=i%3?'#ffc069':'#bddfff'
  spot(c,x,y,r*3,col+'77',col+'16',col+'00')
  spot(c,x,y,r,col+'ff',col+'b0',col+'00')
 }
 c.globalAlpha=1
 const box=by('stage').getBoundingClientRect()
 c.translate(box.x+box.width/2,box.y+box.height*.918);c.scale(1,.125)
 spot(c,0,0,box.width*1.35,'#386295','#1b416575','#10244200')
 spot(c,0,0,box.width*.62,'#000717','#010414ee','#00031300')
}
sky();addEventListener('resize',sky)
function layer(id){
 const el=by(id);el.width=1500;el.height=1660
 const c=el.getContext('2d');c.scale(5,5);c.translate(150,150);return c
}
function decorate(){
 const b=layer('glassBack'),c=layer('glass')
 b.beginPath();b.arc(0,0,144,0,TAU);b.clip()
 b.fillStyle=fade(b.createLinearGradient(0,-144,0,100),'#0a1e3c','#173e69','#4986ad','#bad5e4');b.fillRect(-145,-145,290,290)
 for(let i=0;i<280;i++)spot(b,rand()*290-145,rand()*260-145,.6+rand()*1.5,'#fff9','#fff0')
 c.save();c.beginPath();c.arc(0,0,144,0,TAU);c.clip()
 c.fillStyle=fade(c.createRadialGradient(0,0,107,0,0,144),'#c3efff00','#c3efff05','#b6e2fc15','#c9edff44','#619dc95c','#c6efff99')
 c.fillRect(-145,-145,290,290)
 function arc(r,a,end,width,color,blur=0){
  c.filter=blur?'blur('+blur*5+'px)':'none';c.strokeStyle=color;c.lineWidth=width;c.lineCap='round'
  c.beginPath();c.arc(0,0,r,a,end);c.stroke();c.filter='none'
 }
 arc(142.8,0,TAU,1,'#eaffff98')
 arc(141,3.2,4.7,1,'#fff9',.4);arc(142,5.1,6.6,1.3,'#fff9',.5)
 arc(134,3.51,4.32,10,'#c7ebff91',6);arc(134,5.71,6.5,8,'#daffff70',5)
 arc(139,2.4,2.98,3,'#fff9',2)
 function gleam(x,y,w,h,t,opacity,blur){
  c.save();c.filter='blur('+blur*5+'px)';c.translate(x,y);c.rotate(t);c.scale(w,h)
  c.globalAlpha=opacity;c.fillStyle=fade(c.createLinearGradient(-1,0,1,0),'#ffffff11','#fff','#fff5')
  c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()
 }
 gleam(-91,-89,42,10,-.78,.83,1.6);gleam(-117,-51,10,3,-1.16,.85,.7)
 gleam(108,-67,32,5,1,.65,1.1);gleam(128,28,29,4,-1.37,.64,1.6)
 arc(136,4.2,4.97,1,'#ffffff8a',.6)
 c.restore()
 // Turned walnut with brass inlays. Each contour follows the front ellipse.
 const wood=['#190e15','#63342a','#a45a37','#693022','#481c18','#652d1f','#301319','#130c14']
 const brass=['#61301b','#facc72','#fff3bd','#ce8135','#ffe198','#a05624','#ffda7c','#6a341f']
 const grad=colors=>fade(c.createLinearGradient(-121,0,121,0),...colors)
 function edge(r,y,reverse=false){
  c.ellipse(0,y,r,22,0,reverse?Math.PI:0,reverse?0:Math.PI,reverse)
 }
 function band(r,y,R,Y,colors,shade=0){
  c.beginPath();edge(r,y);edge(R,Y,true);c.closePath()
  c.fillStyle=grad(colors);c.fill()
  c.fillStyle='rgba(0,0,0,'+shade+')';c.fill()
 }
 band(121,132,120,139,wood,.55)
 band(124,130,121,136,wood,.24)
 band(123,128,124,131,brass,.15)
 band(113,119,124,128.6,wood)
 band(115,120,123,126,wood,.34)
 band(111,94,114,121,wood,.2)
 for(let i=0;i<155;i++){
  let y=95+rand()*24
  c.beginPath();edge(111+(y-94)*.11,y);c.strokeStyle=rand()<.6?'#15040918':'#ffb4650e';c.lineWidth=.05+rand()*.55;c.stroke()
 }
 band(114,117,115,119,brass);band(114,100,114,101,brass,.25)
 band(120,89,113,99,wood,.35);band(122,86,120,92,wood)
 band(122,85,122,88,brass)
 band(118,81,122,85.3,wood);band(118,80,119,82,brass)
 c.strokeStyle='#ffda89';c.lineWidth=.8
 for(let j=0;j<6;j++){
  c.save();c.translate(0,131);c.rotate(j*TAU/6);c.beginPath()
  c.moveTo(0,0);c.lineTo(0,-7);c.moveTo(-2,-5);c.lineTo(0,-3);c.lineTo(2,-5);c.stroke();c.restore()
 }
 for(let side of [-1,1]){
  c.save();c.scale(side,1);star(c,13,131,2.5,'#ffdb85')
  c.beginPath();c.moveTo(18,131);c.quadraticCurveTo(36,130.7,57,128);c.lineWidth=.5;c.stroke();c.restore()
 }
}
decorate()
