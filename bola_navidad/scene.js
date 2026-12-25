const T=THREE,world=by('world'),scene=new T.Scene(),camera=new T.OrthographicCamera(-150,150,150,-150,1,1000)
camera.position.set(0,104,500);camera.lookAt(0,0,0)
const renderer=new T.WebGLRenderer({canvas:world,alpha:true,antialias:true})
function resize(){
 const s=Math.min(1500,Math.round(world.clientWidth*Math.max(1.65,devicePixelRatio)))
 renderer.setSize(s,s,false)
}
resize();addEventListener('resize',resize)
const group=new T.Group()
scene.add(group)
group.position.y=3
let angle=-.54
scene.add(new T.HemisphereLight(0xfff6ea,0x899ac8,1.35))
function sun(x,y,z,color,intensity){
 const light=new T.DirectionalLight(color,intensity)
 light.position.set(x,y,z);scene.add(light)
}
sun(-4,7,3,0xffe6bf,2.1);sun(3,3,-4,0xb7e1ff,1.8)
const N=600,heights=new Float32Array(N*N).fill(-200)
function height(x,z){return heights[Math.floor(z*2+300)*N+Math.floor(x*2+300)]??-200}
// Rasterize the highest triangle at every half unit for particle contacts.
function capture(p){
 for(let i=0;i<p.length;i+=9){
  const x=p[i],z=p[i+2],a=p[i+3]-x,b=p[i+5]-z,c=p[i+6]-x,d=p[i+8]-z,D=a*d-b*c
  if(Math.abs(D)<.001)continue
  for(let l=Math.floor(2*(z+Math.min(0,b,d)));l<=2*(z+Math.max(0,b,d));l++)
  for(let k=Math.floor(2*(x+Math.min(0,a,c)));k<=2*(x+Math.max(0,a,c));k++){
   const X=k*.5+.25-x,Z=l*.5+.25-z,u=(X*d-Z*c)/D,v=(Z*a-X*b)/D,index=(l+300)*N+k+300
   if(u>=0&&v>=0&&u+v<=1)heights[index]=Math.max(heights[index],p[i+1]+u*(p[i+4]-p[i+1])+v*(p[i+7]-p[i+1]))
  }
 }
}
function mesh(pos,col){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
 const obj=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.89}))
 group.add(obj);capture(pos);return obj
}
function chapel(){
 const bytes=Uint8Array.from(salvador,x=>x.charCodeAt(0)),data=new DataView(bytes.buffer)
 const p=[],colors=[]
 for(let i=0;i<bytes.length;i+=22){
  const kind=bytes[i+21],base=new T.Color([0xf3d5ab,0xbc4418,0xff9525,0x512417][kind])
  for(let j=0;j<3;j++){
   const off=i+6*j
   let x=data.getInt16(off,true)/320,z=-data.getInt16(off+2,true)/320-7
   if(kind===2){
    if(Math.abs(x)<9)z+=2.95
    else x+=2.9*Math.sign(x)
   }
   p.push(x,data.getInt16(off+4,true)/320-16,z)
   const light=kind===2?7:.16+.89*bytes[i+18+j]/255
   colors.push(base.r*light,base.g*light,base.b*light)
  }
 }
 const building=mesh(p,colors)
 building.material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 stone;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n stone=position;')
  shader.fragmentShader='varying vec3 stone;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if (vColor.r>4.0) totalEmissiveRadiance=vec3(1.,.51,.10);
   else if(vColor.g>vColor.r*.4){
    vec2 wall=vec2(stone.x+stone.z,stone.y);
    float row=floor(wall.y/3.);
    vec2 block=floor(vec2(wall.x/7.+.5*mod(row,2.),row));
    float tone=fract(sin(dot(block,vec2(12.37,7.53)))*1345.);
    diffuseColor.rgb*=.92+.16*tone;
   }
  `)
 }
}
chapel()
const trees=[[-89,4,91],[-71,47,63],[-94,-43,60],[-62,-79,84],[-24,-98,50],[34,-97,73],[71,-62,104],[91,-25,64],[85,21,79],[75,59,46],[-58,83,36]]
const lights=[]
function forest(){
 const p=[],col=[]
 function triangle(a,b,c,color,v){
  p.push(...a,...b,...c)
  for(let k=0;k<3;k++)col.push(color.r*v,color.g*v,color.b*v)
 }
 function ground(r,t){
  const x=r*Math.cos(t),z=r*Math.sin(t)
  let y=-81.2+Math.sin(.14*x)*Math.cos(.13*z)*.7+Math.sin(.06*x+.1*z)*1.1
  let l=Math.min(1,.34+Math.max(Math.abs(x)-47,Math.abs(z+7)-78,0)/20)
  for(const [a,b,h] of trees) l=Math.min(l,.37+Math.hypot(a-x,b-z)/(.5*h))
  return [[x,y,z],l]
 }
 const snow=new T.Color(0xe4f4ff)
 for(let r=0;r<120;r+=3)for(let i=0;i<140;i++){
  const t=i*TAU/140,u=(i+1)*TAU/140
  const [a,l]=ground(r,t),[b]=ground(r+3,t),[c]=ground(r+3,u),[d]=ground(r,u)
  triangle(a,c,b,snow,l);triangle(a,d,c,snow,l)
 }
 for(const [x,z,h] of trees){
  for(let i=0;i<9;i++){
   const f=i/10,y=-81+h*f,r=h*(.222-.20*f),green=new T.Color(i%2?0x095048:0x0b443d)
   function tip(t,j){
    const R=r*(j%2?.77:1)*(.91+rand()*.16)
    return [x+R*Math.cos(t),y+h*(rand()*.038+(j%2?.05:0)),z+R*Math.sin(t)]
   }
   const peak=[x,Math.min(h-81,y+h*.32),z],parts=36
   let first=tip(i,0),a=first
   for(let j=1;j<=parts;j++){
    const b=j===parts?first:tip(i+j*TAU/parts,j)
    triangle(a,peak,b,green,.72+rand()*.42)
    function cap(v,k){return v.map((w,m)=>w+(peak[m]-w)*k+(m===1?h*.026:0))}
    triangle(cap(a,.05+rand()*.28),cap(peak,0),cap(b,.05+rand()*.28),snow,.8+rand()*.2)
    a=b
   }
   if(i%2===1)for(let k=0;k<Math.ceil(r*.7);k++){
    const t=k*TAU/Math.ceil(r*.7)+i
    lights.push(x+r*Math.cos(t),y+h*(.04+.033*Math.sin(t*3)),z+r*Math.sin(t))
   }
  }
 }
 mesh(p,col)
}
forest()
function lamp(x,z){
 function part(geo,y,color){
  const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color}))
  obj.position.set(x,y,z);group.add(obj);return obj
 }
 part(new T.CylinderGeometry(.63,1,20,8),-72,0x30251e)
 part(new T.CylinderGeometry(1.3,2,4,8),-80,0x31251e)
 part(new T.CylinderGeometry(2.2,1.6,5,6),-60,0xffbc47).material.emissive.set(0xffdf83)
 part(new T.ConeGeometry(3.4,4,8),-56,0x403128)
 lights.push(x,-60,z)
 const light=new T.PointLight(0xffa235,7,48,1.5)
 light.position.set(x,-61,z);group.add(light)
}
lamp(-24,91);lamp(24,91);lamp(66,16)
function points(p,size,color,glow=false){
 const el=document.createElement('canvas');el.width=el.height=64
 const c=el.getContext('2d')
 if(glow)spot(c,32,32,32,'#fff','#ffbd4685','#ffa73020','#ffa73000')
 else spot(c,32,32,32,'white','white','#ffffffe0','#fff0')
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const cloud=new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(el),color,size,transparent:true,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending}))
 cloud.frustumCulled=false;group.add(cloud)
 return cloud
}
const halos=points(lights,10,0xffb346,true),bulbs=points(lights,2.5,0xffed96)
const count=2200,flakes=points(new Float32Array(count*3),2,0xffffff)
const attr=flakes.geometry.attributes.position,xyz=attr.array
const speed=Float32Array.from({length:count},()=>10+rand()*18)
let time=0,storm=0,dirty=true
function release(i,initial=false){
 for(let j=0;j<80;j++){
  const x=rand()*264-132,z=rand()*264-132,cap=Math.sqrt(139**2-x*x-z*z)
  const floor=Math.max(-cap,height(x,z)+1)
  if(cap>floor+5&&(i<170||x*x+z*z<118*118)){
   attr.setXYZ(i,x,floor+(cap-floor)*(initial?rand():.75+rand()*.24),z);return
  }
 }
}
for(let i=0;i<count;i++)if(i<410)release(i,true);else attr.setXYZ(i,0,-500,0)
function shake(){
 storm=1
 for(let i=0;i<count;i++)release(i,true)
 dirty=true
}
function update(dt){
 time+=dt;storm=Math.max(0,storm-dt*.42)
 for(let i=0;i<count;i++){
  let x=xyz[3*i],y=xyz[3*i+1],z=xyz[3*i+2]
  if(y<-160)continue
  if(i>=170&&!storm&&y<=height(x,z)+.61)continue
  const a=dt*storm*3.6,s=Math.sin(a),c=Math.cos(a)
  const X=x*c-z*s+dt*5*Math.sin(i+time*1.6),Z=z*c+x*s+dt*4*Math.cos(i+time)
  y+=dt*(storm*(55+85*Math.sin(i*12+time*3))-speed[i])
  const H=height(X,Z)+.6
  if(X*X+Z*Z+y*y>141**2||y<-87){if(i<170||storm)release(i);else attr.setXYZ(i,0,-500,0)}
  else if(y<=H){
   if(i<170||storm||H>y+3)release(i)
   else attr.setXYZ(i,X,H,Z)
  }else attr.setXYZ(i,X,y,Z)
 }
 attr.needsUpdate=true
 group.rotation.y=angle

 const size=world.width/300
 flakes.material.size=size*1.95;halos.material.size=size*8;bulbs.material.size=size*2.1
 halos.material.opacity=.86+.14*Math.sin(time*2)
 renderer.render(scene,camera)
}
let last=0
function frame(now){
 requestAnimationFrame(frame)
 if(!dirty&&now-last<31)return
 update(Math.min(.12,(now-last)/1000));last=now;dirty=false
}
requestAnimationFrame(frame)
