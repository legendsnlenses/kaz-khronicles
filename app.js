'use strict';
const $ = query => document.querySelector(query);
const icon = (name, style='') => '<svg aria-hidden="true" class="'+style+'"><use href="#'+name+'"/></svg>';
const picture = (id,alt='') => '<img loading="lazy" src="assets/'+id+'.webp" alt="'+alt+'">';
const crew = [
 ['kaz','Kaz Emberlin','Ranger','The voice behind the Khronicles. Kaz reads tracks, keeps his own counsel and carries a family musket called the Ledger. He learned all three habits from his grandfather.','Ash · OpenAI',0],
 ['frank','Frank','Barbarian','Frank stands six foot two and is fairly certain he’s a gnome. If you hear someone laughing as he runs headlong into trouble, you’ve found him.','Harry · ElevenLabs',1],
 ['taci','Taci Tidybell','Scribe','A gnome with a pack full of scrolls, pencils in her hair and a particular flair for fire. Taci can find the right spell even with her hands tangled in a web.','Maya June · ElevenLabs',1],
 ['elias','Elias Vey','Druid of the Stars','Elias wears a map of the heavens on his sleeve. In the middle of a fight he has a way of making a short command carry clear across a crowded wharf.','Fred · ElevenLabs',1],
 ['tasha','Tasha','Guide','A local guide with a sharp eye and the unsettling ability to read minds. Tasha knows how to find a way through Steelroof, and when to stop and look closer.','Claudia Woods · ElevenLabs',1]
];
const stills=[
 ['valley','The road to Steelroof'],['storm','Fire on the wharf'],['aim','The first shot'],
 ['wharf','An empty dock'],['hearth','Coming of age'],['embers','Out of the smoke'],
 ['forest','The old trail'],['spell','Side by side'],['fire','Through the fog'],
 ['empty','Back at the hearth'],['kaz-cover','Above the valley'],['raven','Frank’s charge']
];
const popup=$('dialog'), panel=$('#panel'), music=$('#music'), sound=$('#sound'), menu=$('#menu'), nav=$('nav');
let ambience=false, selected=0, galleryStart=0;
music.volume=.21;
function syncMusic(){
 const play = ambience && popup.dataset.kind!=='movie' && !document.hidden;
 sound.setAttribute('aria-pressed',ambience);
 sound.title=ambience?'Pause the Ashkalar theme':'Play the Ashkalar theme';
 if(!play) music.pause();
 else if(music.paused) music.play().catch(error=>{if(error.name!=='AbortError'){ambience=false;syncMusic()}});
}
sound.onclick=()=>{ambience=!ambience;syncMusic()};
document.addEventListener('visibilitychange',syncMusic);
function menuState(open){
 nav.classList.toggle('open',open);
 menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>menuState(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target)) menuState(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape') menuState(false);
 if(!popup.open) return; if(popup.dataset.kind==='scenes'){ if(e.key==='ArrowLeft') stepScene(-1); if(e.key==='ArrowRight') stepScene(1);return } if(popup.dataset.kind!=='gallery')return;
 if(e.key==='ArrowLeft') lightbox(selected-1);
 if(e.key==='ArrowRight') lightbox(selected+1);
});
const links=[...nav.querySelectorAll('a')];
function highlight(){
 const visible=links.filter(a=>$(a.hash).getBoundingClientRect().top<=innerHeight*.36);
 const current=scrollY+innerHeight>=document.documentElement.scrollHeight-3?links.at(-1):visible.at(-1)||links[0];
 for(const a of links){ if(a===current) a.setAttribute('aria-current','location');else a.removeAttribute('aria-current') }
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
window.addEventListener('load',highlight);
for(let n=0;n<39;n++){
 const spark=document.createElement('i');
 spark.style.cssText='left:'+Math.random()*99+'%;--speed:'+(5+Math.random()*10)+'s;--delay:-'+Math.random()*12+'s';
 $('#sparks').append(spark);
}
function show(kind,title,markup){
 const existing=popup.open;
 popup.dataset.kind=kind;
 $('#topic').textContent=title;
 panel.innerHTML=markup;
 if(!existing) popup.showModal();
 popup.scrollTop=0;
 syncMusic();
 if(existing) $('#dismiss').focus({preventScroll:true});
}
$('#dismiss').onclick=()=>popup.close();
popup.addEventListener('click',e=>{
 if(e.target!==popup) return;
 const r=popup.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) popup.close();
});
popup.onclose=()=>{panel.replaceChildren();popup.removeAttribute('data-kind');syncMusic()};
function library(){
 let order=films.map((film,i)=>i);
 if($('#order').value==='new') order.reverse();
 $('#library').innerHTML=order.map(i=>{
  const f=films[i];
  return '<button class="film" data-film="'+i+'" aria-label="'+verb(f)+' '+f.chapter+' · '+f.title+'">'+picture(f.image)+
  '<span class="runtime">'+f.time+'</span><span class="circle">'+filmIcon(f)+'</span><span class="filmtitle"><span class="chapter">'+f.chapter+'</span>'+f.title+'</span></button>';
 }).join('');
}
$('#order').onchange=library;
library();
$('#latest').onclick=()=>watch(films.length-1);
$('#prologue').onclick=()=>watch(0);
// A chapter can have a stills preview before the corresponding YouTube premiere.
function verb(f){return f.youtube?'Watch':'Preview'}
function filmIcon(f){return icon(f.youtube?'play':'zoom')}
if(!films.at(-1).youtube) $('#latest').innerHTML=filmIcon(films.at(-1))+'Preview latest';
if(!films[0].youtube) $('#prologue').innerHTML=icon('book')+'Preview prologue';
if(channel.url){
 const link=$('#channel');
 link.innerHTML=icon('youtube')+'@'+channel.name;
 link.onclick=()=>window.open(channel.url,'_blank','noopener,noreferrer');
}else $('#channel').remove();
const frames={
 ledger:[['forest','Grandfather could read a trail in the rain.'],['hearth','The night I came of age, he lit the family hearth.'],['aim','The first time I fired it, I thought it was soot.'],['valley','His trail leads to Steelroof.']],
 books:[['wharf','I’d come up from the south looking for Rulik Fen.'],['raven','“It’s Cowabunga time!”'],['spell','“Tasha! Drop the web!”'],['fire','Mighty kind of ’em to clear the fog. Now we could see the fire.']]
};
let filmIndex=0, sceneIndex=0;
function stepScene(delta){
 const f=films[filmIndex], scenes=frames[f.id];
 sceneIndex=(sceneIndex+delta+scenes.length)%scenes.length;
 const [image,line]=scenes[sceneIndex];
 show('scenes',f.chapter+' · Film stills · '+(sceneIndex+1)+' / '+scenes.length,
 '<img class="large" src="assets/'+image+'.webp" alt="'+f.title+' · Scene '+(sceneIndex+1)+'">'+
 '<div class="turn"><button id="prevScene" aria-label="Previous scene">'+icon('arr','reverse')+'</button><div aria-live="polite"><h3>'+f.title+'</h3><p>'+line+'</p></div><button id="nextScene" aria-label="Next scene">'+icon('arr')+'</button></div>');
 $('#prevScene').onclick=()=>stepScene(-1);
 $('#nextScene').onclick=()=>stepScene(1);
}
function watch(i){
 const f=films[i], next=(i+1)%films.length;
 if(!f.youtube){filmIndex=i;sceneIndex=0;stepScene(0);return}
 const title=f.title+(f.id==='books'?' · 11.ai':'');
 const player='<iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(f.youtube)+'?autoplay=1" title="'+title+'"></iframe>';
 show('movie',f.chapter+' · '+f.time,player+'<div class="dialogfoot"><div><h3>'+f.title+(f.id==='books'?' <small>· 11.ai</small>':'')+'</h3><p>'+f.description+'</p><a class="read" href="https://youtu.be/'+encodeURIComponent(f.youtube)+'" target="_blank" rel="noopener noreferrer">'+icon('youtube')+'Watch on YouTube</a></div><button data-film="'+next+'">'+films[next].chapter+icon('arr')+'</button></div>');
}

$('#portraits').innerHTML=crew.map(([id,name,role],i)=>'<button class="face" data-person="'+i+'">'+picture(id)+'<span class="person">'+name+'<span class="small">'+role+'</span></span></button>').join('');
function profile(i){
 const [id,name,role,text,voice,film]=crew[i];
 show('profile','The Company','<div class="profile">'+picture(id,name)+'<div class="prose"><span class="small">'+role+'</span><h3>'+name+'</h3><p>'+text+'</p><p class="by">'+voice+'</p><button data-film="'+film+'">'+filmIcon(films[film])+verb(films[film])+' '+films[film].chapter+'</button></div></div>');
}
$('#entries').innerHTML=films.map((f,i)=>'<button class="entry" data-entry="'+i+'">'+picture(i?'wharf':'forest')+'<span class="small">'+f.chapter+'</span><strong>'+f.entry+'</strong><span class="excerpt">'+f.paragraphs[0]+'</span><span class="read">Read entry'+icon('arr')+'</span></button>').join('');
function journal(i){
 const f=films[i];
 show('entry','Kaz’s journal · '+f.chapter,'<article class="prose"><span class="small">'+f.place+'</span><h3>'+f.entry+'</h3>'+f.paragraphs.map(p=>'<p class="letter">'+p+'</p>').join('')+'<p class="letter by">— Kaz Emberlin</p><button data-film="'+i+'">'+filmIcon(f)+verb(f)+' '+f.title+'</button></article>');
}
function gallery(delta=0){
 galleryStart=(galleryStart+delta+stills.length)%stills.length;
 $('#stills').innerHTML=Array.from({length:6},(_,i)=>{
  const k=(i+galleryStart)%stills.length;
  return '<button class="still" data-still="'+k+'" aria-label="Enlarge '+stills[k][1]+'">'+picture(stills[k][0])+icon('zoom')+'</button>';
 }).join('');
}
gallery();
$('#back').onclick=()=>gallery(-6);$('#forward').onclick=()=>gallery(6);
function lightbox(i){
 selected=(i+stills.length)%stills.length;
 const [id,name]=stills[selected];
 show('gallery','Gallery · '+(selected+1)+' / '+stills.length,'<img class="large" src="assets/'+id+'.webp" alt="'+name+'"><div class="turn"><button data-still="'+(selected-1)+'" aria-label="Previous image">'+icon('arr','reverse')+'</button><h3 aria-live="polite">'+name+'</h3><button data-still="'+(selected+1)+'" aria-label="Next image">'+icon('arr')+'</button></div>');
}
document.addEventListener('click',e=>{
 const hit=e.target.closest('button');
 if(!hit) return;
 for(const [name,action] of Object.entries({film:watch,person:profile,entry:journal,still:lightbox})){
  if(hit.dataset[name]!=null) action(Number(hit.dataset[name]));
 }
});
$('#credits').onclick=()=>show('info','Credits','<div class="prose"><h3>Kaz Khronicles</h3><p>Stories from the Navia campaign, retold by LegendsNLenses. The dialogue and first-person journal entries are dramatized.</p><p>Kaz Emberlin is voiced by OpenAI Ash. The party voices are generated with ElevenLabs (11.ai). Harry plays Frank, Maya June plays Taci Tidybell, Fred plays Elias Vey and Claudia Woods plays Tasha.</p><p>Music · Ashkalar<br>Artwork · Campaign portraits and AI-assisted illustrations<br>Type · Cinzel, Manrope and Cormorant Garamond</p></div>');
