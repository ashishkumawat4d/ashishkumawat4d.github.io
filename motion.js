(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const progress = document.querySelector('#progress');
  const hero = document.querySelector('.hero');
  const photo = document.querySelector('.hero-media img');
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    root.classList.add('js');
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    }, {threshold: 0.10});
    reveals.forEach(el => io.observe(el));
  }
  const nav = [...document.querySelectorAll('nav a')];
  const sections = nav.map(a => document.querySelector(a.getAttribute('href')));
  let ticking = false;
  function updateScroll() {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1,y/max) : 0) + ')';
    if (!reduced && y < hero.offsetHeight) photo.style.setProperty('--parallax', Math.min(y * 0.18, 100) + 'px');
    let active = -1;
    for (let i=0;i<sections.length;i++) if (sections[i].getBoundingClientRect().top <= window.innerHeight * 0.35) active=i;
    nav.forEach((a,i) => {a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
    ticking=false;
  }
  window.addEventListener('scroll', () => {if (!ticking) {requestAnimationFrame(updateScroll);ticking=true;}}, {passive:true});
  window.addEventListener('resize',updateScroll,{passive:true});
  updateScroll();
  if(!reduced && matchMedia('(pointer: fine)').matches) hero.addEventListener('pointermove', e=>{
    const r=hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (e.clientX-r.left)/r.width*100+'%');
    hero.style.setProperty('--my', (e.clientY-r.top)/r.height*100+'%');
  },{passive:true});
  const filters = [...document.querySelectorAll('[data-filter]')];
  const repos=[...document.querySelectorAll('.repo')];
  filters.forEach(button => button.addEventListener('click',()=>{
    const filter=button.dataset.filter;
    filters.forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
    repos.forEach(repo=>repo.hidden=filter!=='all'&&repo.dataset.category!==filter);
  }));

  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const cursor = document.querySelector('.ash-cursor');
  if (!reduced && fine.matches && cursor) {
    let lastX=null,lastY=null,settle=0;
    document.addEventListener('pointermove', e => {
      if(e.pointerType !== 'mouse') return;
      root.classList.add('cursor-ready');
      cursor.classList.add('on');
      cursor.style.transform = 'translate3d('+e.clientX+'px,'+e.clientY+'px,0)';
      const target = e.target.closest('a,button');
      cursor.classList.toggle('hovering', !!target);
      const dx=lastX===null?0:e.clientX-lastX, dy=lastY===null?0:e.clientY-lastY;
      const tilt=Math.max(-9,Math.min(9,dx*.45));
      cursor.style.setProperty('--tilt',tilt+'deg');
      cursor.style.setProperty('--arrow-scale',String(1+Math.min(.07,Math.hypot(dx,dy)*.003)));
      lastX=e.clientX;lastY=e.clientY;
      clearTimeout(settle);settle=setTimeout(()=>{cursor.style.setProperty('--tilt','0deg');cursor.style.setProperty('--arrow-scale','1');},100);
    }, {passive:true});
    document.addEventListener('pointerleave', () => {cursor.classList.remove('on');root.classList.remove('cursor-ready');});
    document.addEventListener('pointerdown',()=>cursor.classList.add('pressed'),{passive:true});
    document.addEventListener('pointerup',()=>cursor.classList.remove('pressed'),{passive:true});
    window.addEventListener('blur',()=>{cursor.classList.remove('on');root.classList.remove('cursor-ready');});
    document.querySelectorAll('.feature,.skill,.journal-card,.repo').forEach(card=>card.addEventListener('pointermove',e=>{
      const r=card.getBoundingClientRect();
      card.style.setProperty('--card-x',e.clientX-r.left+'px');
      card.style.setProperty('--card-y',e.clientY-r.top+'px');
    },{passive:true}));
  }
  repos.forEach((repo,i)=>repo.style.setProperty('--row-delay',String(i*35)+'ms'));
  filters.forEach(button=>button.addEventListener('click',()=>{
    repos.filter(repo=>!repo.hidden).forEach((repo,i)=>{
      if(!reduced && typeof repo.animate==='function')repo.animate([{opacity:.2,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:350,delay:i*35,fill:'backwards'});
    });
  }));
})();
