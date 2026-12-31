// Comportements du carnet : tranche, loupe, recherche, autocollants, page qui tourne. Les pages se lisent aussi sans ce script.
{
const $=i=>document.getElementById(i),B=document.body,R=B.dataset.r,L=window.ZA||[],ici=+B.dataset.i,N=L.length-1;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
const memo={lire(){try{return JSON.parse(sessionStorage.getItem('carnet'))}catch{return null}},mettre(v){try{sessionStorage.setItem('carnet',JSON.stringify(v))}catch{}}};
const plat=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,' ');
// tranche : un trait par article
const fil=$('fil'),b=$('bulle');
$('tr').innerHTML=L.map((a,k)=>`<i class="${a[3]}${k==ici?' on':''}"></i>`).join('');fil.max=N;if(ici>=0)fil.value=ici;
const bulle=v=>{const a=L[v];b.textContent=`${a[0]} (${a[1]})`;b.classList.add('on');b.style.setProperty('--bx',Math.max(8,Math.min(innerWidth-b.offsetWidth-8,v/N*innerWidth-b.offsetWidth/2))+'px')},cache=()=>b.classList.remove('on');
fil.addEventListener('input',()=>bulle(fil.value));
// au clavier, Entrée ouvre l'article choisi ; à la souris ou au doigt, relâcher suffit
let doigt=0;fil.addEventListener('pointerdown',()=>doigt=1);fil.addEventListener('change',()=>{if(doigt)location.href=R+L[fil.value][2]+'/index.html';doigt=0});
fil.addEventListener('keydown',e=>{doigt=0;if(e.key=='Enter')location.href=R+L[fil.value][2]+'/index.html'});fil.addEventListener('blur',cache);
fil.addEventListener('pointermove',e=>{if(e.pointerType=='mouse'&&!e.buttons)bulle(Math.max(0,Math.min(N,Math.round(e.clientX/innerWidth*N))))});fil.addEventListener('pointerleave',cache);
// page qui tourne, selon le sens dans lequel on avance dans le carnet
const rang=+B.dataset.o,av=memo.lire();memo.mettre({o:rang,c:getComputedStyle(B).getPropertyValue('--c')});
if(av&&av.o!=rang&&!calme){const s=rang>av.o?1:-1,f=$('feuille');f.style.setProperty('--fc',s>0?'#fff':av.c);f.style.visibility='visible';const a=f.animate([{transform:'perspective(2200px) rotateY(0deg)'},{transform:'perspective(2200px) rotateY(-178deg)'}],{duration:520,easing:'cubic-bezier(.45,.05,.4,1)',direction:s>0?'normal':'reverse'});a.onfinish=a.oncancel=()=>{f.style.visibility='hidden'}}
const on=document.querySelector('#ong [aria-current]');if(on)$('ong').scrollLeft=on.offsetLeft-60;
const g=$('g'),colle=()=>{if(g){const ok=innerWidth>820&&g.offsetHeight<innerHeight-190;g.style.position=ok?'sticky':'';g.style.top=ok?'76px':''}};colle();addEventListener('resize',colle);
// photos en grand
const V=[...document.querySelectorAll('[data-v]')];let vu=0;
const loupe=k=>{vu=(k+V.length)%V.length;const a=V[vu],m=a.querySelector('img'),i=new Image,l=a.parentNode.querySelector('figcaption')?.textContent||'';i.src=a.href;i.alt=m.alt;i.width=m.getAttribute('width');i.height=m.getAttribute('height');i.style.setProperty('--ar',i.width/i.height);$('lp').replaceChildren(i);$('lc').textContent=l;$('l1').hidden=$('l2').hidden=V.length<2;if(!$('loupe').open)$('loupe').showModal()};
$('l0').onclick=()=>$('loupe').close();$('l1').onclick=()=>loupe(vu-1);$('l2').onclick=()=>loupe(vu+1);$('loupe').onclick=e=>{if(e.target==$('loupe'))$('loupe').close()};
// recherche
const cartes=[...document.querySelectorAll('#gr .vg')],F={g:'',q:'',w:'',e:'',f:0},T=window.ZT;
const presse=()=>document.querySelectorAll('.gom button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f?!!F.f:x.dataset.g==F.g));
const trie=()=>{const m=plat(F.q).split(/\s+/).filter(Boolean);let n=0;for(const c of cartes){const k=c.dataset.i,a=L[k],ok=(!F.g||c.dataset.g.split(' ').includes(F.g))&&(!F.w||a[4]==F.w)&&(!F.e||a[3]==F.e)&&(!F.f||a[5])&&(!T||m.every(x=>T[k].includes(x)));c.hidden=!ok;n+=ok}
if($('nb'))$('nb').textContent=n?n+' page'+(n>1?'s':''):'Aucune page. Essayez un autre mot, ou retirez une gommette.';presse()};
if($('outils')){$('outils').hidden=false;const lire=()=>{const[t,v]=decodeURIComponent(location.hash.slice(1)).split('-');Object.assign(F,{g:'',q:'',w:'',e:'',f:0});if(t=='theme')F.g=v;else if(t=='etape')F.e=v;else if(t=='plume')F.w=v;else if(t=='favoris')F.f=1;$('q').value='';$('et').value=F.e;$('au').value=F.w;trie()};
addEventListener('hashchange',lire);lire();$('q').oninput=e=>{F.q=e.target.value;trie()};$('et').onchange=e=>{F.e=e.target.value;trie()};$('au').onchange=e=>{F.w=e.target.value;trie()}}
document.addEventListener('click',e=>{const x=e.target.closest('[data-v],[data-video],.gom button,#plus');if(!x||e.metaKey||e.ctrlKey||e.shiftKey)return;
if(x.dataset.v){e.preventDefault();loupe(+x.dataset.v)}
else if(x.dataset.video){e.preventDefault();const f=document.createElement('iframe');f.className='vid';f.src='https://player.vimeo.com/video/'+x.dataset.video;f.title='Vidéo Vimeo';f.allow='fullscreen';x.replaceWith(f)}
else if(x.id=='plus'){$('pits').classList.add('tout');x.remove()}
else{const q=x.getAttribute('aria-pressed')!='true';x.dataset.f?F.f=q:F.g=q?x.dataset.g:'';trie()}});
// flèches du clavier : photo ou page suivante
addEventListener('keydown',e=>{const s=e.key=='ArrowRight'?1:e.key=='ArrowLeft'?-1:0;if(!s||e.altKey||e.metaKey||e.ctrlKey||/INPUT|SELECT/.test(e.target.tagName))return;if($('loupe').open)return loupe(vu+s);const a=document.querySelector(s>0?'a[rel=next]':'a[rel=prev]');if(a)location.href=a.href});
// autocollants : à la souris on les déplace, un simple clic ouvre la page
let D=null;document.addEventListener('pointerdown',e=>{const s=e.target.closest('.couv .st');if(s&&e.pointerType=='mouse'&&!e.button)D={s,x:e.clientX,y:e.clientY,a:s._x||0,b:s._y||0,m:0}});
addEventListener('pointermove',e=>{if(!D)return;const x=e.clientX-D.x,y=e.clientY-D.y;if(Math.hypot(x,y)>5)D.m=1;if(D.m){D.s._x=D.a+x;D.s._y=D.b+y;D.s.style.translate=`${D.s._x}px ${D.s._y}px`;D.s.style.zIndex=4}});
addEventListener('pointerup',()=>{if(D?.m)D.s.addEventListener('click',e=>e.preventDefault(),{once:true});D=null});document.addEventListener('dragstart',e=>{if(e.target.closest('.st'))e.preventDefault()});
}
