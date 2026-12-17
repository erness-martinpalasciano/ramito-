'use strict';
const $=s=>document.querySelector(s),stage=$('#stage');
const S={t:0,a:0,flip:1,hop:0,bow:0,slow:0,fo:1,wl:0};
let state='idle',sound=true,raining=false;
const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,lin=x=>x;
const tween=(ms,fn,e=ease)=>new Promise(r=>{const s=performance.now();(function f(n){const p=Math.min(1,(n-s)/ms);fn(e(p),p);p<1?requestAnimationFrame(f):r()})(s)});
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- audio (archivos en assets/audio) ---------- */
const F={rain:'lluvia/lluvia.wav',thunder:'lluvia/trueno.wav',rustle:'efectos/flores.wav',yes:'efectos/aceptar.wav',sob:'efectos/llanto.wav',jump:'efectos/salto.wav',pick:'efectos/elegir.wav',place:'efectos/colocar.wav',click:'efectos/boton.wav',music:'musica/ambiente.wav'},A={};
for(const k in F){A[k]=new Audio('assets/audio/'+F[k]);A[k].preload='auto'}
A.rain.loop=A.music.loop=true;A.music.volume=.06;A.rain.volume=.7;
function sfx(k,rate=1,vol=1){if(!sound)return;const a=A[k];a.playbackRate=rate;a.volume=vol;a.currentTime=0;a.play().catch(()=>{})}
function loopOn(k,rate=1){if(!sound)return;A[k].playbackRate=rate;A[k].play().catch(()=>{})}
$('#snd').addEventListener('click',e=>{e.stopPropagation();sound=!sound;$('#snd').textContent=sound?'🔊':'🔇';
 if(!sound)Object.values(A).forEach(a=>a.pause());else{loopOn('music');if(raining)loopOn('rain');}});

/* ---------- mapache (sprite frontal) ---------- */
const rac=$('#rac'),spr=$('#spr'),head=$('#head');
function loop(ms){const k=ms/1000,ph=k*(S.slow?5.5:9),t=S.t,W=28+97*t,a=S.a;
 const bob=a*Math.abs(Math.sin(ph))*W*.035,rot=a*Math.sin(ph)*(S.slow?2.2:3.8),sq=1+a*Math.sin(ph*2)*.015;
 rac.style.width=W+'cqw';rac.style.left=(50-W/2)+'cqw';rac.style.bottom=(75-83*t+S.hop)+'cqw';rac.style.opacity=S.fo*(S.wl?Math.min(1,t*6):1);
 spr.style.transform=`translateY(${-bob}cqw) rotate(${rot}deg) scale(${S.flip},${sq})`;
 head.style.transform=`rotate(${S.bow*17+a*Math.sin(ph+1.2)*2.5+Math.sin(k*1.7)*.8}deg) translateY(${S.bow*5}%)`;
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);

/* ---------- utilidades ---------- */
const deco=$('#deco');for(let i=0;i<28;i++){const d=document.createElement('i');d.className='dot';d.style.cssText=`left:${Math.random()*96}cqw;top:${100+Math.random()*75}cqw;background:${['#fff','#ffd24a','#ff8fa3','#c7a2ff'][i%4]};opacity:.85`;deco.append(d)}
function burst(x,y,ch,n){for(let i=0;i<n;i++){const s=document.createElement('span');s.className='pt';s.textContent=ch[i%ch.length];s.style.cssText=`left:${x}cqw;top:${y}cqw;--dx:${(Math.random()-.5)*70}cqw;--dy:${-8-Math.random()*40}cqw;font-size:${4+Math.random()*5}cqw;animation-delay:${Math.random()*.25}s`;stage.append(s);setTimeout(()=>s.remove(),1900)}}
const dlg=$('#dlg'),bq=$('#bq'),paws=document.querySelectorAll('.paw');
const flash=(o=.55)=>{const f=$('#flash');f.style.transition='none';f.style.opacity=o;setTimeout(()=>{f.style.transition='opacity .6s';f.style.opacity=0},60)};

/* ---------- 1) acercamiento frontal ---------- */
stage.addEventListener('pointerdown',async()=>{
 if(sound&&A.music.paused)loopOn('music');
 if(state!=='idle')return;state='walk';$('#hint').style.opacity=0;
 S.a=1;await tween(6000,e=>S.t=e);await tween(500,e=>S.a=1-e);   // camina de frente hacia el espectador
 // 2) el ramo sale de DETRÁS del mapache
 const c=bq.style;c.transition='none';c.zIndex=4;c.left='54cqw';c.top='98cqw';c.width='46cqw';c.transform='rotate(18deg) scale(.6)';c.opacity=0;void bq.offsetWidth;c.transition='';
 await wait(300);sfx('rustle');c.opacity=1;c.top='70cqw';c.left='60cqw';c.width='50cqw';c.transform='rotate(14deg) scale(.85)';   // asoma por el hombro
 tween(900,e=>S.bow=-.25*Math.sin(e*Math.PI));await wait(1000);
 c.zIndex=6;paws.forEach(p=>p.style.opacity=1);c.top='112cqw';c.left='19cqw';c.width='62cqw';c.transform='rotate(-5deg)';  // lo trae al frente
 await wait(1300);c.transform='rotate(2deg)';await wait(500);
 dlg.classList.add('show');state='ask'});

/* ---------- 3a) RECHAZAR ---------- */
$('#no').addEventListener('click',async()=>{
 if(state!=='ask')return;state='no';sfx('click');dlg.classList.remove('show');rac.classList.add('sad');sfx('sob');
 bq.style.transform='rotate(14deg) translateY(8cqw)';await tween(1400,e=>S.bow=e);
 $('#dim').style.opacity=.62;$('#storm').classList.add('on');await wait(1500);
 const R=$('#rain');for(let i=0;i<90;i++){const d=document.createElement('i');d.className='drop';d.style.cssText=`left:${Math.random()*110}cqw;animation-duration:${.55+Math.random()*.4}s;animation-delay:${-Math.random()}s`;R.append(d)}
 R.classList.add('on');raining=true;loopOn('rain');
 const fl=()=>{if(state!=='no')return;flash();sfx('thunder');setTimeout(fl,4200+Math.random()*3000)};setTimeout(fl,900);
 await wait(3200);sfx('sob');bq.style.top='200cqw';await wait(900);
 await tween(600,e=>S.flip=1-2*e);S.a=.7;S.slow=1;S.wl=1;await tween(8000,e=>S.t=1-e,lin);S.a=0;S.fo=0;   // se da vuelta y se aleja cabizbajo
 await wait(1000);const b=$('#again');b.textContent='Reintentar';b.style.display='block'});

/* ---------- 3b) ACEPTAR ---------- */
$('#ok').addEventListener('click',async()=>{
 if(state!=='ask')return;state='yes';sfx('click');dlg.classList.remove('show');rac.classList.add('happy');sfx('yes');
 paws.forEach(p=>p.style.opacity=0);burst(50,95,['💛','✨','🌼','💖'],18);
 const c=bq.style;c.transform='none';c.top='22cqw';c.left='21cqw';c.width='58cqw';bq.classList.add('fl');
 for(let i=0;i<2;i++){sfx('jump');await tween(520,e=>S.hop=Math.sin(e*Math.PI)*10,lin)}
 S.hop=0;S.flip=-1;S.a=1;S.wl=1;await tween(5000,e=>{S.t=1-e;S.hop=Math.abs(Math.sin(e*Math.PI*7))*4*(1-e*.6)},lin);S.a=0;S.hop=0;S.fo=0;
 bq.classList.add('ready');$('#tapq').style.opacity=1;state='bq'});

/* ---------- 4) floreros (imágenes PNG) ---------- */
const V=[['florero1.png',.04],['florero2.png',.03],['florero3.png',.08],['florero4.png',.06],['florero5.png',.04]];
const pos=[[17,64],[50,64],[83,64],[17,104],[50,104],[83,104]];
const COLS=[['Original','none','#e8e8e8'],['Rosa','sepia(.9) hue-rotate(295deg) saturate(2.4)','#f19ab8'],['Celeste','sepia(.9) hue-rotate(160deg) saturate(2.4)','#8fd0f2'],['Verde','sepia(.9) hue-rotate(85deg) saturate(2.2)','#8fd49a'],['Violeta','sepia(.9) hue-rotate(235deg) saturate(2.2)','#b69af0'],['Rojo','sepia(.9) hue-rotate(325deg) saturate(3)','#e15a5a'],['Dorado','sepia(1) hue-rotate(-10deg) saturate(2.6)','#e9b84a']];
const PATS=[['Sin diseño',''],['Rayas','stripes'],['Lunares','dots'],['Floral','floral'],['Corazones','hearts'],['Estrellas','stars'],['Ondas','waves']];
const PHR=['Sin frase','Te amo','Para vos','Mi lugar feliz','Siempre juntos'];
const DROP='drop-shadow(0 1.2cqw 1.2cqw rgba(0,0,0,.25))';
function mk(i,h){const w=document.createElement('div');w.className='vimg';w.style.setProperty('--vh',h+'cqw');w.style.setProperty('--fs',h*.1+'cqw');
 w.innerHTML=`<img class="vb" src="assets/images/floreros/${V[i][0]}" alt=""><img class="ov" alt=""><div class="vtxt"></div>`;w._i=i;return w}
function applyCfg(w,c){const f=COLS[c.col][1],ov=w.querySelector('.ov'),k=PATS[c.pat][1];w.querySelector('.vb').style.filter=(f==='none'?'':f+' ')+DROP;
 if(k){ov.src=`assets/images/floreros/disenos/florero${w._i+1}_${k}.png`;ov.style.display='block'}else ov.style.display='none';w.querySelector('.vtxt').textContent=c.txt}
let shelfEl=null,chosenI=0,customEl=null,draft,tab='base',pv;
const cuSlot=pos[5],cust=$('#custom'),pill=$('#cpill');
cust.style.left=cuSlot[0]+'cqw';cust.style.top=cuSlot[1]+'cqw';
bq.addEventListener('click',async()=>{
 if(state!=='bq')return;state='vases';sfx('click');bq.classList.remove('ready');$('#tapq').style.opacity=0;
 bq.style.top='4cqw';bq.style.left='27cqw';bq.style.width='46cqw';sfx('rustle');flash(.7);burst(50,30,['✨','🌸','💫'],14);await wait(900);
 V.forEach((v,i)=>{const d=document.createElement('div');d.className='vase a';d.style.left=pos[i][0]+'cqw';d.style.top=pos[i][1]+'cqw';
  d._i=i;d._cfg={col:0,pat:0,txt:''};d.append(mk(i,32));d.querySelector('.vimg').style.animationDelay=-i*.5+'s';d.addEventListener('click',()=>choose(d));stage.append(d);setTimeout(()=>d.classList.add('in'),120*i)});
 setTimeout(()=>{cust.style.display='block';pill.style.display='block'},700);
 await wait(900);$('#pick').style.opacity=1;state='pick'});

/* ---------- 5) colocar el ramo ---------- */
async function choose(el){
 if(state!=='pick')return;state='place';shelfEl=el;sfx('pick');$('#pick').style.opacity=0;cust.style.display='none';pill.style.display='none';
 document.querySelectorAll('.vase').forEach(v=>{if(v!==el){v.classList.add('out');v.style.pointerEvents='none'}});el.classList.add('pop');
 const i=el._i;burst(parseFloat(el.style.left),parseFloat(el.style.top)+14,['✨','💛','⭐'],12);await wait(800);
 $('#shelfScene').style.opacity=1;$('#garden').style.opacity=0;el.classList.remove('pop');el.classList.add('chosen');el.style.cursor='default';
 el.style.left='50cqw';el.style.top='88cqw';const w=el.querySelector('.vimg');w.style.setProperty('--vh','42cqw');w.style.setProperty('--fs','4.2cqw');
 await wait(1600);sfx('place');
 bq.style.zIndex=6;bq.style.left='13cqw';bq.style.width='74cqw';bq.style.top=(88+V[i][1]*42-.76*74)+'cqw';   // desciende dentro del florero
 await wait(2000);burst(50,60,['💛','🌼','✨'],16);bq.classList.add('fl');
 await wait(1200);const b=$('#again');b.textContent='Volver a jugar';b.style.display='block';state='done'}

/* ---------- 6) personalización dentro del catálogo ---------- */
function render(){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 const o=$('#opts');o.innerHTML='';$('#txtin').style.display=tab==='txt'?'block':'none';
 const add=(label,on,fn,sw,img)=>{const b=document.createElement('button');b.className='o'+(sw?' sw':'')+(img?' th':'')+(on?' on':'');if(sw)b.style.background=sw;else if(img)b.innerHTML=`<img src="assets/images/floreros/${img}" alt="">`;else b.textContent=label;b.title=label;b.onclick=()=>{sfx('click');fn();render()};o.append(b)};
 if(tab==='base')V.forEach((v,i)=>add('Florero '+(i+1),draft.base===i,()=>{draft.base=i;rebuild()},0,v[0]));
 if(tab==='col')COLS.forEach((c,i)=>add(c[0],draft.col===i,()=>{draft.col=i;upd()},c[2]));
 if(tab==='pat')PATS.forEach((p,i)=>add(p[0],draft.pat===i,()=>{draft.pat=i;upd()}));
 if(tab==='txt')PHR.forEach((p,i)=>add(p,draft.txt===(i?p:''),()=>{draft.txt=i?p:'';$('#own').value='';upd()}))}
const upd=()=>applyCfg(pv,draft);
function rebuild(){$('#prevbox').innerHTML='';pv=mk(draft.base,29);pv.style.animation='none';$('#prevbox').append(pv);upd()}
function openPanel(){if(state!=='pick')return;state='panel';sfx('click');draft=customEl?{...customEl._cfg,base:customEl._i}:{col:0,pat:0,txt:'',base:0};
 $('#own').value=draft.txt&&!PHR.includes(draft.txt)?draft.txt:'';tab='base';rebuild();render();$('#panel').classList.add('show')}
cust.addEventListener('click',openPanel);pill.addEventListener('click',openPanel);
document.querySelectorAll('#tabs button').forEach(b=>b.addEventListener('click',()=>{sfx('click');tab=b.dataset.t;render()}));
$('#own').addEventListener('input',e=>{draft.txt=e.target.value;upd()});
function closePanel(){$('#panel').classList.remove('show');state='pick'}
$('#panel').addEventListener('click',e=>{if(e.target.id==='panel'&&state==='panel')closePanel()});
$('#done').addEventListener('click',()=>{if(state!=='panel')return;
 if(customEl)customEl.remove();
 const d=document.createElement('div');d.className='vase a in';d.style.left=cuSlot[0]+'cqw';d.style.top=cuSlot[1]+'cqw';d._i=draft.base;d._cfg={col:draft.col,pat:draft.pat,txt:draft.txt};
 const w=mk(draft.base,32);applyCfg(w,d._cfg);d.append(w);d.addEventListener('click',()=>choose(d));stage.append(d);customEl=d;
 cust.style.display='none';sfx('place');burst(cuSlot[0],cuSlot[1]+14,['✨','💛'],10);closePanel()});
$('#again').addEventListener('click',()=>location.reload());
