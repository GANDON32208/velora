export const elements=['Красный шёлк','Глубины океана','Расплавленное золото','Изумрудный туман','Лунная поверхность','Вулканический песок','Северное сияние','Металлическая пыль','Коралловые рифы','Тёмный лес'];
// Deterministic silhouettes and particles: reversing a scroll restores the same frame.
export function atmosphere(canvas){
 const c=canvas.getContext('2d');
 const rand=n=>Math.abs(Math.sin(n*17.341)*45321)%1;
 const tau=Math.PI*2;
 function wave(y,a,f,t){
  c.beginPath();c.moveTo(0,600);
  for(let x=0;x<=1000;x+=5)c.lineTo(x,y+a*Math.sin(x*f+t)+a*.3*Math.cos(x*.017-t));
  c.lineTo(1000,600);c.closePath();
 }
 function branch(x,y,r,angle,d){
  const u=x+r*Math.sin(angle),v=y-r*Math.cos(angle);
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=d*1.6;c.stroke();
  if(d>1)for(const side of [-1,1])branch(u,v,r*.73,angle+side*(.25+rand(x)*.52),d-1);
 }
 return (id,t,deep=null,eco=false)=>{
  const width=eco?640:Math.min(1400,innerWidth),height=Math.round(width*innerHeight/innerWidth);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  c.setTransform(width/1000,0,0,height/600,0,0);c.clearRect(0,0,1000,600);
  c.save();
  if(deep!==null||id===1){
   const f=deep??.36;
   const water=c.createLinearGradient(0,0,0,600);
   water.addColorStop(0,`rgba(17,180,206,${.46-f*.38})`);water.addColorStop(1,`rgba(0,15,50,${.3+f*.4})`);c.fillStyle=water;c.fillRect(0,0,1000,600);
   for(let i=0;i<22;i++){
    const x=rand(i)*1200+32*Math.sin(t*.5+i);
    c.fillStyle=`rgba(164,243,255,${.057*(1-f)})`;c.beginPath();c.moveTo(x,0);c.lineTo(x+rand(i+5)*100,0);c.lineTo(x-240,600);c.fill();
   }
   for(let i=0;i<65;i++){
    const x=rand(i+4)*1000+6*Math.sin(t+i),y=615-((rand(i)*640+t*(12+rand(i)*41)+f*1000)%640);
    const r=rand(i+30)**3*8+1;c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle='#cdffff72';c.lineWidth=.8;c.stroke();c.beginPath();c.arc(x,y,.72*r,3.6,4.9);c.strokeStyle='#fff9';c.stroke();
   }
  }else if([0,2,5].includes(id)){
   for(let i=0;i<7;i++){
    const y=175+i*72;wave(y,58,.006,t*.36+i*.64);
    const g=c.createLinearGradient(0,y-60,0,y+120);
    g.addColorStop(0,['#ffd6cd52','','#ffc044ae','','','#75636177'][id]);g.addColorStop(.53,'#16030665');g.addColorStop(1,'#0000');c.fillStyle=g;c.fill();
    if(id===2){c.strokeStyle='#ffe0a1aa';c.lineWidth=2;c.stroke()}
   }
  }else if(id===3){
   for(let j=0;j<14;j++){
    const x=rand(j)*1000+100*Math.sin(.4*t+j),y=rand(j+6)*600;
    const g=c.createRadialGradient(x,y,1,x,y,240);g.addColorStop(0,'#a2ffcd37');g.addColorStop(1,'#bfffda00');c.fillStyle=g;c.fillRect(x-240,y-240,480,480);
   }
  }else if(id===4){
   c.fillStyle='#a7bed55c';c.beginPath();c.ellipse(530,851,804,491,0,0,tau);c.fill();c.clip();
   for(let i=0;i<95;i++){
    const x=rand(i)*1000,y=350+rand(i+9)*260,r=rand(i+1)**4*45+1;
    c.beginPath();c.ellipse(x,y,r,r*.29,0,0,tau);c.fillStyle='#19274155';c.fill();c.strokeStyle='#fff5';c.lineWidth=1;c.stroke();
   }
  }else if(id===6){
   for(let x=0;x<1000;x+=3){const y=155+Math.sin(x*.009+t*.4)*85+Math.sin(x*.018+t)*26;
    const g=c.createLinearGradient(0,y-160,0,y+45);g.addColorStop(0,'#aa62ff00');g.addColorStop(.79,'#76ffe668');g.addColorStop(1,'#a77bff00');c.fillStyle=g;c.fillRect(x,y-160,3,205)}
  }else if(id===8){
   c.strokeStyle='#ff988755';for(let i=0;i<13;i++)branch(rand(i)*1000,620,30+rand(i+1)*65,.15*Math.sin(t+i),6);
  }else if(id===9){
   for(let i=0;i<66;i++){const x=rand(i)*1000,h=80+rand(i+1)*285;c.fillStyle='#02141183';for(let j=0;j<9;j++){
    const y=620-h+j*h*.1,r=(j+4)*h*.017;c.beginPath();c.moveTo(x,y);c.lineTo(x-r,y+h*.35);c.lineTo(x+r,y+h*.35);c.fill()}}
  }
  if([2,5,6,7].includes(id)&&deep===null)for(let i=0;i<(id===5?1800:210);i++){
    const r=rand(i+3)*2;c.fillStyle=id===2?'#ffda82ab':'#fffae98a';c.fillRect((rand(i)*1000+t*r*4)%1000,id===5?380+rand(i+7)*220:600-(rand(i+7)*600+t*r*10)%600,r,r);
  }
  c.restore();
 };
}
