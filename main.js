{
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const NS='http://www.w3.org/2000/svg';
const store={get(k){try{return sessionStorage.getItem(k)}catch{return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}}};

/* 메뉴 */
const menu=$('#menu'),nav=$('#nav');
const openMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기')};
menu.onclick=()=>openMenu(!nav.classList.contains('open'));
nav.onclick=e=>e.target.closest('a')&&openMenu(false);
addEventListener('keydown',e=>e.key==='Escape'&&openMenu(false));

/* 첫 화면: 금속 링이 모여 부품이 되는 영상을 반복 */
const reel=$('#reel');
const tall=matchMedia('(max-aspect-ratio: 4/5)');
let heroOn=true;
const still=()=>`img/hero${tall.matches?'-m':''}.webp`;
const playHero=()=>{if(heroOn)reel.play().catch(()=>{reel.poster=still()})};
function setHero(){reel.src=`video/hero${tall.matches?'-m':''}.mp4`;playHero()}
tall.addEventListener('change',setHero);
/* 절전 모드 등으로 자동 재생이 막히거나 멈추면, 화면에 돌아오거나 처음 누를 때 다시 재생 */
const resume=()=>{playHero();loops.forEach(syncLoop)};
addEventListener('visibilitychange',()=>document.hidden||resume());addEventListener('pageshow',resume);addEventListener('pointerdown',resume,{passive:true});

/* 화면에 들어온 영상만 불러와 재생 */
const loops=$$('video[data-src]');
function syncLoop(v){if(v.dataset.on){if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}else v.pause()}
const seeLoop=new IntersectionObserver(es=>es.forEach(e=>{e.target.dataset.on=e.isIntersecting?'1':'';syncLoop(e.target)}),{rootMargin:'200px'});
loops.forEach(v=>seeLoop.observe(v));

/* G코드 그림 */
const holes=[...Array(12)].map((_,i)=>[40*Math.cos(i*Math.PI/6),40*Math.sin(i*Math.PI/6)]);
const n=x=>{x=Math.round(x*1000)/1000||0;return Number.isInteger(x)?x+'.':String(x)};
const code=['G90 G54','S3000 M03','G00 X50. Y0.','G03 I-50. F200','G00 X30.','G03 I-30.','G81 X40. Y0. Z-10. R2.',...holes.slice(1,6).map(h=>`X${n(h[0])} Y${n(h[1])}`),'…','G80','M30'];
$('#code').innerHTML=code.map(c=>`<li>${c}</li>`).join('');
const ring=(r,x=0,y=0)=>`M${x+r} ${y}A${r} ${r} 0 1 0 ${x-r} ${y}A${r} ${r} 0 1 0 ${x+r} ${y}`;
const svg=$('#path');
svg.innerHTML=`<path class="g" d="M-58 0H58M0-58V58"/><path class="t" pathLength="1" d="${ring(50)}"/><path class="t" pathLength="1" d="${ring(30)}"/>`+holes.map(h=>`<path class="t" pathLength="1" d="${ring(4.2,h[0],-h[1])}"/>`).join('')+'<circle class="head" r="1.6"/>';
const strokes=$$('.t',svg),head=$('.head',svg),lines=$$('#code li');
function drawPath(p){
  const parts=[[0,.34],[.36,.6],...holes.map((_,i)=>[.62+i*.03,.65+i*.03])];
  let at=[50,0];
  strokes.forEach((s,i)=>{const u=clamp((p-parts[i][0])/(parts[i][1]-parts[i][0]));s.style.strokeDashoffset=1-u;s.style.strokeDasharray=u<1?'':'none';s.style.visibility=u?'':'hidden';
    if(u>0){const a=u*2*Math.PI,[r,x,y]=i===0?[50,0,0]:i===1?[30,0,0]:[4.2,holes[i-2][0],-holes[i-2][1]];at=[x+r*Math.cos(a),y-r*Math.sin(a)]}});
  head.setAttribute('cx',at[0]);head.setAttribute('cy',at[1]);
  const l=p<.02?1:p<.36?3:p<.61?5:p<.98?6+Math.min(6,Math.floor((p-.62)/.03)):code.length-1;
  lines.forEach((e,i)=>e.className=i===l?'on':i<l?'ok':'');
}

/* 공정: 도면 그림 */
$('#draw').innerHTML=`<g transform="translate(-28 0)"><path class="c" d="M-56 0H56M0-56V56"/><path class="c" d="${ring(36)}"/>
<path class="o" pathLength="1" d="${ring(46)}"/><path class="o" pathLength="1" d="${ring(27)}"/>${holes.map(h=>`<path class="o" pathLength="1" d="${ring(3.6,h[0]*.9,h[1]*.9)}"/>`).join('')}
<path class="p" pathLength="1" d="${ring(46)}"/><path class="p" pathLength="1" d="${ring(27)}"/>${holes.map(h=>`<path class="p" pathLength="1" d="${ring(3.6,h[0]*.9,h[1]*.9)}"/>`).join('')}
<path class="d" d="M-46 0V62M46 0V62M-46 59H46M-46 59l4-1.6M-46 59l4 1.6M46 59l-4-1.6M46 59l-4 1.6"/><text x="0" y="56">외경</text>
<g class="n"><g transform="translate(-46 -30)"><circle r="6"/><text y="2">1</text></g><g transform="translate(0 -27)"><circle r="6"/><text y="2">2</text></g><g transform="translate(36 -26)"><circle r="6"/><text y="2">3</text></g></g></g>
<g transform="translate(66 0)"><path class="o" pathLength="1" d="M-9-46H4V-31H9V31H4V46H-9Z"/><path class="o" d="M-9-27H9M-9 27H9"/><path class="c" d="M-15 0H16M-13-36H9M-13 36H9"/><path class="d" d="M-9 46V62M9 31V62M-9 59H9"/><text x="0" y="56">폭</text></g>
<g class="m"><path pathLength="1" d="M-59-62V62"/><path pathLength="1" d="M59-62V62"/><path pathLength="1" d="M-59 58H59"/><circle cx="-59" cy="0" r="2.4"/><circle cx="59" cy="0" r="2.4"/></g>`;

/* 감속기 분해: 연속 이미지 */
const cv=$('#seq'),cx=cv.getContext('2d'),NF=64,frames=[];let shown=-1,want=0,asked=false;
const paint=()=>{let i=want;while(i>0&&!frames[i]?.ok)i--;if(!frames[i]?.ok||i===shown)return;shown=i;cx.drawImage(frames[i],0,0,1280,720)};
function loadSeq(){if(asked)return;asked=true;
  const order=[0,NF-1];for(let s=16;s;s>>=1)for(let i=0;i<NF;i+=s)if(!order.includes(i))order.push(i);
  let k=0;const next=()=>{if(k>=order.length)return;const i=order[k++],m=new Image();m.onload=()=>{m.ok=1;paint();next()};m.onerror=next;m.src=`seq/${String(i).padStart(2,'0')}.webp`;frames[i]=m};
  for(let i=0;i<6;i++)next()}
const red=$('.reducer'),rstage=$('.stage',red),track=document.createElement('div');track.className='track';red.prepend(track);track.append(rstage);
new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){loadSeq();o.disconnect()}},{rootMargin:'1500px'}).observe(red);

/* 스크롤 연출 */
const flow=$('.flow'),view=$('.view'),zoom=$('.zoom'),heroText=$('.hero-text'),steps=$$('.steps li'),screen=$('.screen'),asks=$$('.ask li'),bar=$('#top-bar'),home=$('#home');
const prog=el=>{const r=el.getBoundingClientRect();return clamp(-r.top/(r.height-innerHeight))};
let queued=false;
function onScroll(){queued=false;const H=innerHeight;
  bar.classList.toggle('on',zoom.getBoundingClientRect().bottom<H);
  const on=scrollY<H;if(on!==heroOn){heroOn=on;on?playHero():reel.pause()}
  /* 둘째 화면: 첫 화면 글이 사라지고 → 사진이 디졸브 → 반복영상이 디졸브 */
  const z=prog(zoom),d=clamp((z-.07)/.21);
  heroText.style.opacity=1-clamp((z-.01)/.09);heroText.inert=z>.08;
  zoom.style.setProperty('--d',d);zoom.classList.toggle('live',d>.5);
  zoom.style.setProperty('--l',clamp((z-.38)/.16));zoom.style.setProperty('--p',calm?0:clamp((z-.34)/.5));
  asks.forEach(l=>l.classList.toggle('in',l.getBoundingClientRect().top<H*.72));
  /* G코드 그림: 보이기 시작할 때부터 화면을 지나가는 거리의 47%까지 천천히 그려 절반 전에 완성 */
  const f=svg.getBoundingClientRect(),from=H,to=H-(H+f.height)*.47;drawPath(calm?1:clamp((from-f.top)/(from-to)));
  /* 공정: PC는 단계가 화면 중간에 오면 재생, 모바일은 단계마다 스크롤 절반이 되기 전에(45%) 완성 */
  const wide=innerWidth>900,line=H*(wide?.5:.74);let s=0;steps.forEach((l,i)=>{if(l.getBoundingClientRect().top<line)s=i});
  if(screen.dataset.step!==String(s))screen.dataset.step=s;steps.forEach((l,i)=>l.classList.toggle('in',i===s));
  if(!wide){const r=steps[s].getBoundingClientRect();screen.style.setProperty('--e',calm?1:clamp((line-r.top)/(r.height*.45)));flow.style.setProperty('--view',view.offsetHeight+'px')}
  const q=calm?1:prog(track);want=Math.round(clamp(q/.82)*(NF-1));red.style.setProperty('--e',clamp((q-.68)/.14));paint();
}
const req=()=>{if(!queued){queued=true;requestAnimationFrame(onScroll)}};
addEventListener('scroll',req,{passive:true});addEventListener('resize',req);

/* 문의 */
const form=$('#ask-form'),fnote=$('#form-note'),MAIL='gcodetech20@gmail.com';
const fields=$$('input,textarea',form);
fields.forEach(f=>{const v=store.get('gct-'+f.id);if(v)f.value=v;f.addEventListener('input',()=>store.set('gct-'+f.id,f.value))});
const text=()=>fields.map(f=>`${f.name}: ${f.value.trim()||'-'}`).join('\n');
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);fnote.textContent=ok}catch{fnote.textContent=`복사하지 못했습니다. ${MAIL}로 직접 보내주세요.`}};
form.onsubmit=e=>{e.preventDefault();location.href=`mailto:${MAIL}?subject=${encodeURIComponent('[가공 문의] '+fields[0].value.trim())}&body=${encodeURIComponent(text())}`;fnote.textContent=`메일 창이 열리지 않으면 ‘내용 복사’를 눌러 ${MAIL}로 보내주세요.`};
$('#copy-form').onclick=()=>copy(text(),`문의 내용을 복사했습니다. ${MAIL}로 보내주세요.`);
$('[data-copy]').onclick=async e=>{const b=e.currentTarget;await copy(b.dataset.copy,'메일 주소를 복사했습니다.');b.textContent=/못했/.test(fnote.textContent)?'직접 복사해 주세요':'복사했습니다'};

setHero();onScroll();
}
