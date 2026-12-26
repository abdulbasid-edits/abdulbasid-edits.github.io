const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const films=all('.stage video'),names=['Coca-Cola','Red Bull','Canva','The Fall of Nalanda'],dlg=$('dialog'),motion=matchMedia('(prefers-reduced-motion: reduce)').matches
let active=0,paused=motion,visible=true
function update(){
 const v=films[active]
 $('#pause').textContent=paused?'▶':'Ⅱ'
 $('#pause').setAttribute('aria-label',paused?'Play previews':'Pause previews')
 if(paused||dlg.open||document.hidden||!visible)v.pause()
 else v.play().catch(e=>{if(e.name==='NotAllowedError'){paused=true;update()}})
}
function select(i){
 films[active].pause()
 active=(i+films.length)%films.length
 films.forEach((v,n)=>v.classList.toggle('active',n===active))
 films[active].currentTime=0
 $('#count').textContent='0'+(active+1)+' / 0'+films.length
 $('#label').textContent=names[active]
 if(!motion)$('#label').animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],450)
 update()
}
films.forEach(v=>v.onended=()=>select(active+1))
function progress(){const v=films[active];$('.track div').style.transform='scaleX('+(v.currentTime/v.duration||0)+')';requestAnimationFrame(progress)}
select(0);progress()
$('#next').onclick=()=>select(active+1)
$('#prev').onclick=()=>select(active-1)
$('#pause').onclick=()=>{paused=!paused;update()}
document.addEventListener('visibilitychange',update)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;update()}).observe($('.stage'))
function show(i){
 dlg.querySelector('strong').textContent=names[i]
 dlg.querySelector('a').hidden=i!==films.length
 dlg.showModal();update()
 const player=document.createElement(i===films.length?'iframe':'video')
 if(i===films.length){player.src='https://www.youtube-nocookie.com/embed/9b6N12FyB6s?autoplay=1';player.title=names[i];player.allow='autoplay; encrypted-media; picture-in-picture';player.allowFullscreen=true}
 else{player.controls=true;player.playsInline=true;player.autoplay=true;player.src=films[i].src}
 $('.screen').replaceChildren(player)
}
$('.open').onclick=()=>show(active)
all('[data-film]').forEach(b=>b.onclick=()=>show(+b.dataset.film))
dlg.querySelector('button').onclick=()=>dlg.close()
dlg.onclose=()=>{$('.screen').replaceChildren();update()}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
const shots=[22,60,112,156,290,322,377]
function frame(i){
 $('#still').src='shot'+shots[i]+'.jpg'
 $('#note').textContent='Frame 0'+(i+1)+' / 07'
 all('.frames button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 if(!motion)$('#still').animate([{opacity:.3,transform:'scale(.97)'},{opacity:1,transform:'none'}],500)
}
shots.forEach((n,i)=>{let b=document.createElement('button');b.setAttribute('aria-label','Show frame '+(i+1));b.innerHTML='<img alt="" loading="lazy" src="shot'+n+'.jpg">';b.onclick=()=>frame(i);$('.frames').append(b)})
frame(4)
if(!motion){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('wait');io.unobserve(e.target)}}),{rootMargin:'0px 0px -3%'})
 all('.reveal').forEach(el=>{el.classList.add('wait');io.observe(el)})
}
if(!motion) all('.cover').forEach(el=>{
 el.onpointermove=e=>{if(e.pointerType!=='mouse')return;const r=el.getBoundingClientRect();el.style.transform='perspective(1300px) rotateX('+((.5-(e.clientY-r.top)/r.height)*5)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*6)+'deg)'}
 el.onpointerleave=()=>el.style.transform=''
})
