import {photo} from './assets.js';
import {atmosphere,elements} from './atmosphere.js';

const $=s=>document.querySelector(s);
const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const tau=Math.PI*2;
const modes=['Галерея 360°','Свои часы','Сквозь механизм','Погружение','Ручной завод','Стихии','Студийный свет','Автопоказ'];
const fields={metal:['Корпус',{'':'Оригинал','#dadce0':'Сталь','#fec067':'Золото','#e59986':'Розовое золото','#42464b':'Титан'}],face:['Циферблат',{'':'Оригинал',0:'Рубин',1:'Океан',2:'Шампань',3:'Изумруд',5:'Оникс',6:'Аметист'}],band:['Браслет',{'':'Оригинал',links:'Звенья',rubber:'Каучук'}],color:['Стрелки',{'':'Оригинал','#f8c74c':'Золото','#dc2545':'Кармин','#40bbee':'Лазурь','#f3f5ff':'Серебро'}]};

export function atelier({models,render,update,current,go,motion}){
 const shell=$('#workshop'),root=document.documentElement,trigger=$('#atelier'),stage=$('#stage canvas');
 const wrap=i=>(i%models.length+models.length)%models.length;
 const query=new URLSearchParams(location.search);
 let mode=-2,index=0,eco=motion.matches||navigator.deviceMemory<=2,paused=false;
 let value=0,elapsed=0,previous=0,phase=0,power=0,target=0,position=0,drag,lamp=[-.45,.45],back=false,options={},editing,awake,ownFull=false;
 let fx,scene,copy,controls,slider,reading,orbit,designTimer,starting,travel=0;
 try{eco=JSON.parse(localStorage.getItem('velora.eco'))??eco}catch{}
 const state={get active(){return mode!==-2},draw};
 if(!render.design)return state;
 trigger.hidden=false;
 const button=(parent,label,fn,cls='')=>{
   const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;parent.append(b);return b;
 };
 function stopSensor(){removeEventListener('deviceorientation',gyro)}
 function close(chosen){
   clearTimeout(designTimer);clearTimeout(awake);stopSensor();mode=-2;drag=null;
   if(ownFull&&document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   ownFull=false;shell.hidden=true;shell.replaceChildren();$('main').inert=false;
   root.classList.remove('working','submerged','gallery');trigger.focus({preventScroll:true});
   if(typeof chosen==='number')go(chosen);
   if(query.has('custom')){const url=new URL(location.href);url.searchParams.delete('custom');history.replaceState(null,'',url)}
   update();
 }
 function select(i){index=wrap(i);root.style.setProperty('--tone',models[index][6][0]);}
 function title(a,b,text=''){copy.innerHTML=`<small>${a}</small><h2>${b}</h2><p>${text}</p>`}
 function range(max,label){
   slider=document.createElement('input');slider.type='range';slider.min=0;slider.max=max;slider.step=.01;slider.value=value;
   slider.setAttribute('aria-label',label);slider.oninput=()=>{value=+slider.value;update()};controls.append(slider);
 }
 let aiming=false,customLight;
 function portrait(){
   return {custom:true,lamp:customLight,yaw:(back?Math.PI:-.36)+value,roll:back?0:-.32,
     pitch:back?0:.14,scale:back?.17:.098,work:{back,phase:0,charge:0}};
 }
 function configure(){
   aiming=false;
   title('Индивидуальная сборка',models[index][0]);
   if(editing!==index){editing=index;options={}}
   const form=document.createElement('div');form.className='settings';copy.append(form);
   function rebuild(){clearTimeout(designTimer);render.design(index,options);update()}
   for(const [key,[label,choices]] of Object.entries(fields)){
     const row=document.createElement('label');row.textContent=label;const input=document.createElement('select');
     for(const [v,name] of Object.entries(choices))input.add(new Option(name,v));
     input.value=options[key]??'';
     input.onchange=()=>{if(input.value==='')delete options[key];else options[key]=key==='face'?Number(input.value):input.value;back=false;value=0;rebuild()};row.append(input);form.append(row);
   }
   const row=document.createElement('label');row.textContent='Гравировка';const text=document.createElement('input');text.maxLength=20;text.placeholder='До 20 символов';text.value=options.text||'';
   text.oninput=()=>{options.text=text.value;back=true;value=0;clearTimeout(designTimer);designTimer=setTimeout(rebuild,240)};row.append(text);form.append(row);
   reading=document.createElement('p');reading.className='status';reading.role='status';copy.append(reading);
   const light=button(controls,'Свет',()=>{
     aiming=!aiming;
     light.setAttribute('aria-pressed',String(aiming));
     reading.textContent=aiming?'Проведите по часам, чтобы направить свет.':'';
   });
   light.setAttribute('aria-pressed','false');
   button(controls,'Перевернуть',()=>{value=0;back=!back;update()});
   button(controls,'Ссылка',async()=>{
     const url=new URL(location.href);url.hash=models[index][0].toLowerCase();
     url.searchParams.set('custom',JSON.stringify({...options,back,angle:value%tau,light:customLight}));
     const notice=reading;
     try{
       await navigator.clipboard.writeText(url.href);
       notice.textContent=url.protocol==='file:'?'Скопировано для этого файла':['127.0.0.1','localhost'].includes(url.hostname)?'Ссылка работает на этом устройстве':'Ссылка скопирована';
     }catch{
       const field=document.createElement('input');field.value=url.href;field.readOnly=true;field.ariaLabel='Ссылка на сборку';notice.replaceChildren(field);field.select();
     }
   });
   button(controls,'PNG 4K',()=>{
     rebuild();paint(index,portrait(),true);
     const result=document.createElement('canvas');result.width=3840;result.height=2160;const ctx=result.getContext('2d');
     const bg=ctx.createRadialGradient(1920,1000,0,1920,1080,2030);bg.addColorStop(0,models[index][6][0]);bg.addColorStop(1,'#08080c');ctx.fillStyle=bg;ctx.fillRect(0,0,3840,2160);ctx.drawImage(stage,0,0);
     const filename=`Velora-${models[index][0]}.png`;
     result.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)});update();
   },'primary');rebuild();
 }
 function show(next){
   shell.style.backgroundColor='';
   clearTimeout(designTimer);clearTimeout(awake);stopSensor();
   if(mode===-2){select(current());$('main').inert=true;shell.hidden=false;root.classList.add('working')}
   if(mode===7&&next!==7&&ownFull&&document.fullscreenElement){document.exitFullscreen().catch(()=>{});ownFull=false}
   mode=next;starting=index;previous=elapsed=phase=power=value=travel=0;position=target=index;paused=back=false;drag=null;slider=reading=null;
   root.classList.toggle('gallery',mode===0);root.classList.toggle('submerged',mode===3&&!eco);
   shell.innerHTML=`<canvas aria-hidden="true"></canvas><div class="scene"></div><div class="bar"><button class="brand bare">VELORA</button></div><div class="copy"></div><div class="controls"></div>`;
   scene=$('.scene');copy=$('.copy');controls=$('.controls');fx=atmosphere($('#workshop canvas'));
   const bar=$('.bar');bar.firstChild.onclick=()=>show(-1);
   if(mode>=0)button(bar,'Ателье',()=>show(-1));
   else button(bar,'Лёгкий режим',()=>{
     eco=!eco;render.economy=eco;
     try{localStorage.setItem('velora.eco',JSON.stringify(eco))}catch{}
     show(-1);
   }).setAttribute('aria-pressed',String(eco));
   const exit=button(bar,'×',()=>close());exit.setAttribute('aria-label','Закрыть ателье');exit.focus({preventScroll:true});
   const name=models[index][0];
   if(mode===-1){
     title('Velora / '+name,'Ателье');const list=document.createElement('div');list.className='list';copy.append(list);
     modes.forEach((m,i)=>button(list,m,()=>show(i),'bare'));
     button(controls,'‹',()=>{select(index-1);show(-1)}).ariaLabel='Предыдущие часы';
     button(controls,name,()=>close(index));button(controls,'›',()=>{select(index+1);show(-1)}).ariaLabel='Следующие часы';
   }else if(mode===0){
     scene.classList.add('orbit');copy.remove();orbit=models.map(([n],i)=>{
       const b=button(scene,'',()=>{if(drag?.moved)return;if(i===index)close(i);else target+=wrap(i-wrap(target)+5)-5;update()},'bare');b.ariaLabel=n;
       const image=new Image();image.src=photo(i);image.alt='';image.draggable=false;b.append(image);return b;
     });
     reading=document.createElement('div');reading.className='modelName';shell.append(reading);
     button(controls,'←',()=>{target--;update()}).ariaLabel='Назад';button(controls,'Открыть модель',()=>close(index),'primary');button(controls,'→',()=>{target++;update()}).ariaLabel='Вперёд';
   }else if(mode===1)configure();
   else if(mode===2||mode===3){
     title(name,mode===2?'Сквозь механизм':'Погружение',mode===2?'Прокрутите колёсико или проведите вверх, чтобы пройти сквозь циферблат.':`Водозащита ${models[index][3]} м · визуализация`);
     if(mode===3)shell.insertAdjacentHTML('beforeend','<svg class="optics"><filter id="ripples"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.034" numOctaves="1" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
     reading=document.createElement('p');reading.className='status';copy.append(reading);range(mode===2?100:Number(models[index][3]),mode===2?'Пролёт':'Глубина');
     button(controls,mode===2?'Дальше':'К поверхности',()=>{
       if(mode===2)travel=(Math.floor(travel/100)+1)*100;
       else slider.value=value=0;
       update();
     });
     if(mode===2)slider.oninput=()=>{travel=value=+slider.value;update()};
   }else if(mode===4){
     title(name,'Ручной завод','Проведите вверх или нажмите «Завести». Запас хода показан в ускоренном времени.');
     reading=document.createElement('p');reading.className='status';copy.append(reading);
     button(controls,'Завести',()=>{power=clamp(power+.25);update()},'primary');button(controls,'Разобрать',e=>{back=!back;e.currentTarget.textContent=back?'Собрать':'Разобрать';update()});
   }else if(mode===5){
     title(name,elements[index]);
     button(controls,'←',()=>shift(-1)).ariaLabel='Предыдущая стихия';
     button(controls,'К модели',()=>close(index));
     button(controls,'→',()=>shift(1)).ariaLabel='Следующая стихия';
   }else if(mode===6){
     title(name,'Свет','Двигайте мышью или пальцем, чтобы направить свет на часы.');
     if(window.DeviceOrientationEvent)button(controls,'Наклон телефона',async e=>{
       try{const permission=await DeviceOrientationEvent.requestPermission?.();if(permission==='denied')throw Error();if(mode===6){addEventListener('deviceorientation',gyro);e.target.textContent='Датчик включён'}}catch{e.target.textContent='Датчик недоступен'}
     });
     button(controls,'Сбросить',()=>{stopSensor();lamp=[-.45,.45];show(6)});
     button(controls,'В конструктор',()=>{customLight=lamp;show(1)},'primary');
   }else{
     if(!document.fullscreenElement)root.requestFullscreen?.().then(()=>{ownFull=true}).catch(()=>{});
     copy.remove();reading=document.createElement('div');reading.className='legend';shell.append(reading);
     button(controls,'Пауза',e=>{paused=!paused;e.target.textContent=paused?'Продолжить':'Пауза';update()});
     bar.classList.add('cinema');controls.classList.add('cinema');exit.blur();wake();
   }
   update();
 }
 function wake(){shell.classList.add('awake');clearTimeout(awake);awake=setTimeout(()=>shell.classList.remove('awake'),2300)}
 function gyro(e){if(e.gamma!=null){lamp=[clamp(e.gamma/35,-1,1),clamp((45-e.beta)/35,-1,1)];update()}}
 function shift(delta){
   if(mode===2)travel+=delta;
   else if(slider)slider.value=value=clamp(value+delta,0,+slider.max);
   else if(mode===4)power=clamp(power+Math.abs(delta)/180);
   else if(mode===0||mode===5)target+=Math.sign(delta);
   update();
 }
 let wheelAt=-Infinity;
 shell.onwheel=e=>{
   if(e.target.closest('input,select,.settings')||e.ctrlKey)return;
   e.preventDefault();
   if(mode===5||mode===0){const gap=e.timeStamp-wheelAt;wheelAt=e.timeStamp;if(gap<120)return}
   shift(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)*.045);
 };
 shell.onpointerdown=e=>{if(mode===7)wake();if(!e.target.closest('.scene'))return;drag={x:e.clientX,y:e.clientY,start:target};if(mode!==0)scene.setPointerCapture(e.pointerId)};
 shell.onpointermove=e=>{
   if(mode===7)wake();
   if(mode===6&&e.target.closest('.scene')){lamp=[e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2];update()}
   if(!drag)return;
   if(mode===1&&aiming){
     customLight=[clamp(e.clientX/innerWidth*2-1,-1,1),clamp(1-e.clientY/innerHeight*2,-1,1)];
     update();return;
   }
   const dx=e.clientX-drag.x,dy=drag.y-e.clientY;
   if(mode===0){if(Math.abs(dx)>5)drag.moved=true;target=drag.start-dx/Math.min(190,innerWidth*.32)}
   else if(mode===5){if(!drag.moved&&Math.abs(dx)>44){drag.moved=true;shift(-dx)}}
   else {drag.x=e.clientX;drag.y=e.clientY;if(mode===1)value+=dx*.01;else shift((dy+dx)*(mode===2?.115:.32))}update();
 };
 shell.onpointerup=shell.onpointercancel=()=>{if(mode===0)target=Math.round(target);const old=drag;setTimeout(()=>{if(drag===old)drag=null},0);update()};
 shell.onkeydown=e=>{if(e.key==='Escape')close();else if(!e.target.matches('input,select')&&['ArrowLeft','ArrowRight'].includes(e.key))shift(e.key==='ArrowLeft'?-4:4)};
 function paint(i,params={},exporting=false){
   const w=exporting?3840:innerWidth,h=exporting?2160:innerHeight,phone=!exporting&&(w<=800||w<=h)&&h>610;
   const {yaw=-.36,pitch=.15,roll=-.38,scale=.102,spread=0,night=0,winding=0,work,custom,lamp,focus=0,clock=new Date()}=params;
   const unit=scale*(phone?Math.min(w*1.57,h*(mode===1?.42:mode===-1?.49:.62)):Math.min(h,w/1.52));
   const ride={w,h,roll,focus,unit:unit*(1-.115*spread),work,custom,lamp,exporting,x:w*(exporting?.5:phone?.5+.046*spread:mode===7?.5:.68),y:h*(phone?(mode===1?.285:mode===-1?.3:mode===7?.47:.36):.5)};
   if(params.flight){
     ride.flight=params.flight;
     ride.x+=(w/2-ride.x)*params.flight.center;
     ride.y+=(h/2-ride.y)*params.flight.center;
   }
   render(i,0,clock,i,0,{ride,yaw,pitch,spread,night,winding});
 }
 function draw(now){
   const dt=previous?clamp((now-previous)/1000,0,.08):0;previous=now;
   if(!paused)elapsed+=dt;
   const t=motion.matches?0:elapsed;
   let animate=false;
   if(mode===0){
     position+=motion.matches?target-position:(target-position)*(1-Math.exp(-dt*11));
     animate=Math.abs(target-position)>.001;
     select(Math.round(position));reading.textContent=models[index][0];
     const radius=Math.min(innerWidth*.56,560);
     orbit.forEach((b,i)=>{
       const a=(i-position)*tau/models.length,f=(1-Math.cos(a))/2;
       b.style.transform=`translate3d(${Math.sin(a)*radius}px,${f*-100}px,${-f*radius*2}px) rotateY(${-Math.sin(a)*44}deg) scale(${1-f*.46})`;
       b.style.filter=`blur(${eco?0:f*6}px)`;b.style.opacity=1-f*.79;b.style.zIndex=Math.round((1-f)*100);
     });
   }else if(mode===1)paint(index,portrait());
   else if(mode===2){
     value+=motion.matches?travel-value:clamp(travel-value,-28,28)*(1-Math.exp(-dt*10));
     if(Math.abs(value-travel)<.025)value=travel;
     const cycle=Math.floor(value/100),p=value/100-cycle,d=Math.min(p,1-p);
     const from=wrap(starting+cycle),to=wrap(from+1);
     select(p<.5?from:to);
     if(value===travel&&cycle!==0){
       starting=from;travel=value=p*100;
     }
     slider.value=p*100;
     copy.querySelector('small').textContent=`${models[from][0]} → ${models[to][0]}`;
     const center=smooth(d/.28),opacity=smooth((d-.21)/.1),turn=smooth((p-.77)/.23);
     const flight={center,opacity:eco||motion.matches?0:opacity,progress:clamp((p-.21)/.58),time:t};
     const cut=!flight.opacity&&d>.26;
     const zoom=motion.matches?.11:cut?.28:.098+.67*center**2;
     paint(index,{flight,yaw:motion.matches||cut?-.25:p<.5?-.35*(1-center):Math.PI+(Math.PI-.35)*turn,
       pitch:0,roll:-.34*(1-center),scale:zoom,work:{cut,back:p>.5&&p<.88,phase:p*6+t*.28,charge:0}});
     copy.style.opacity=1-smooth((d-.075)/.1);
     reading.textContent=models[index][0];
     animate=travel!==value||(!motion.matches&&d>.21);
   }else if(mode===3){
     const depth=value/+slider.max;fx(1,t,depth,eco);reading.textContent=`${Math.round(value)} м`;
     paint(index,{night:depth*.89,yaw:-.4+depth*.65,roll:-.35+.1*Math.sin(t),pitch:.2-depth*.4});animate=!motion.matches;
   }else if(mode===4){
     power=clamp(power-dt/50);if(power>0)phase+=dt*2;
     reading.textContent=`Запас хода · ${Math.ceil(power*100)} %`;
     paint(index,{spread:back?1:0,yaw:back?-1.06:-.49,roll:-.19,scale:back?.089:.116,winding:power*tau*5,work:{phase,charge:power},clock:new Date(2026,0,1,10,8,phase*3)});animate=power>0;
   }else if(mode===5){
     const step=clamp(target-position,-1,1);
     position+=motion.matches?target-position:Math.sign(step)*Math.min(Math.abs(step),dt*1.25);
     const nearest=Math.round(position),offset=position-nearest;
     if(wrap(nearest)!==index){select(nearest);title(models[index][0],elements[index])}
     const fade=smooth(Math.abs(offset)*2);
     shell.style.backgroundColor=`rgba(6,5,8,${fade})`;
     shell.querySelector('canvas').style.opacity=1-fade;
     copy.style.opacity=1-fade;
     fx(index,t,null,eco);
     paint(index,{yaw:-.3+.32*Math.sin(t*.8)+offset*3,scale:.097+.05*fade});
     animate=!motion.matches;
   }
   else if(mode===6)paint(index,{lamp,scale:.111});
   else if(mode===7){
     const p=elapsed%18/18;select(starting+Math.floor(elapsed/18));
     const pulse=(a,b)=>smooth((p-a)/.09)*(1-smooth((p-b)/.09));
     const spread=pulse(.48,.71),zoom=pulse(.24,.39);
     fx(index,t,null,eco);reading.textContent=models[index][0];
     shell.style.backgroundColor=`rgba(5,5,8,${1-smooth(Math.min(p,1-p)*20)})`;
     paint(index,{yaw:motion.matches?-.35:-.35+tau*smooth(p/.27)-spread*.77,spread,scale:.1+.17*zoom-.018*spread,night:pulse(.8,.91),work:{charge:.7,phase:t*2}});animate=!paused;
   }else paint(index);
   if(animate){if(eco||motion.matches)setTimeout(update,45);else update()}
 }
 trigger.onclick=()=>show(-1);
 render.economy=eco;
 if(query.has('custom'))requestAnimationFrame(()=>{
   try{
     const data=JSON.parse(query.get('custom'));editing=current();
     for(const [key,[,choices]] of Object.entries(fields))if(data[key]!==''&&Object.hasOwn(choices,data[key]))options[key]=key==='face'?Number(data[key]):String(data[key]);
     if(typeof data.text==='string')options.text=data.text.slice(0,20);
     if(Array.isArray(data.light)&&data.light.length===2&&data.light.every(Number.isFinite))
       customLight=data.light.map(x=>clamp(x,-1,1));
     show(1);
     back=data.back===true;
     value=Number.isFinite(data.angle)?data.angle%tau:0;
   }catch{}
 });
 return state;
}
