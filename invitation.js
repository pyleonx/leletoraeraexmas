/* Works offline. All replies and game moves stay on this device. */
(() => {
  'use strict';
  const main = document.querySelector('main');
  const solo = document.body.classList.contains('standalone');
  const pages = Array.from(main.querySelectorAll('section[id]'));
  const viewer = document.querySelector('.viewer');
  const game = document.querySelector('.game');
  const photos = ['beach', 'dinner', 'photobooth'];
  const captions = {
    beach: 'Our silly faces by the sea',
    dinner: 'A kiss on the cheek over dinner',
    photobooth: 'The two of us at the photo booth'
  };
  const source = key => {
    const original = document.querySelector('[data-photo="' + key + '"] img');
    return original ? original.src : 'images/' + key + '.jpg';
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = root => [...root.querySelectorAll('button[data-image]')];
  const markChoice = (root, key) => {
    buttons(root).forEach(b => b.setAttribute('aria-pressed',String(b.dataset.image === key)));
  };

  function celebrate() {
    if (reduced.matches || !Element.prototype.animate) return;
    const layer = document.createElement('div');
    layer.className = 'celebration';
    layer.setAttribute('aria-hidden','true');
    (game?.open ? game : document.body).append(layer);
    for (let i=0; i<34; i++) {
      const bit = document.createElement('i');
      layer.append(bit);
      bit.textContent = i%3 ? '✦' : '♥';
      bit.style.left = Math.random()*100 + '%';
      bit.style.color = ['#ffda84','#d1263e','#fff0cc','#f89991'][i%4];
      bit.style.fontSize = 11 + Math.random()*13 + 'px';
      const x = Math.round(Math.random()*70-35);
      bit.animate([
        {transform:'translate(0,-40px) rotate(0)',opacity:0},
        {opacity:1,offset:.12},
        {opacity:.85,offset:.7},
        {transform:'translate('+x+'px,105vh) rotate('+(x*11)+'deg)',opacity:0}
      ], {duration:1700+Math.random()*1400,delay:Math.random()*500,fill:'both'});
    }
    setTimeout(()=>layer.remove(),3700);
  }

  // The portable invitation keeps the same five pages in a single document.
  let previous = 'home';
  const returnLink = document.querySelector('#no .actions a');
  function route(focusTitle) {
    const id = location.hash.slice(1);
    const next = pages.find(section=>section.id===id) || pages[0];
    if (next.id==='no' && previous!=='no') {
      returnLink.href = previous==='plans' ? '#plans' : '#note';
    }
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    main.classList.add('is-routed');
    pages.forEach(section=>{ section.hidden = section!==next; });
    if (previous!=='yes' && next.id==='yes') celebrate();
    previous = next.id;
    const title = next.querySelector('h1');
    if (focusTitle) title.focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  if (solo) {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    route(false);
    addEventListener('hashchange',()=>route(true));
    addEventListener('load',()=>window.scrollTo(0,0),{once:true});
  } else {
    const noLink = document.querySelector('#plans .quiet');
    if (noLink) noLink.href='pagereturn.html#from-plans';
    if (returnLink && location.hash==='#from-plans') returnLink.href='page3.html';
    if (game) celebrate();
  }

  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) dialog.close();
    });
  }
  if (viewer) {
    const image = viewer.querySelector('.large-photo');
    let index = 0, startX = null;
    function showPhoto(key) {
      index = photos.indexOf(key);
      image.src = source(key);
      image.alt = captions[key];
      markChoice(viewer,key);
    }
    const step = d => showPhoto(photos[(index+d+photos.length)%photos.length]);
    document.querySelectorAll('[data-photo]').forEach(b=>{
      b.addEventListener('click',()=>{
        showPhoto(b.dataset.photo);
        viewer.showModal();
      });
    });
    buttons(viewer).forEach(b=>b.addEventListener('click',()=>showPhoto(b.dataset.image)));
    viewer.addEventListener('keydown', e=>{
      if(e.key==='ArrowRight') step(1);
      if(e.key==='ArrowLeft') step(-1);
    });
    image.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;},{passive:true});
    image.addEventListener('touchend',e=>{
      if (startX===null) return;
      const dx=e.changedTouches[0].clientX-startX;
      if(Math.abs(dx)>46) step(dx<0 ? 1 : -1);
      startX=null;
    });
  }

  if (!game) return;
  const board = game.querySelector('.board');
  const peekButton = game.querySelector('[data-peek]');
  const shuffleButton = game.querySelector('[data-mix]');
  const status = game.querySelector('.status');
  const models = new Map();
  let active = 'beach';
  let peeking = false;
  const state = () => models.get(active);
  const solved = () => state().tiles.every((v,i)=>v===i);
  const squares = [];

  // Both people start with the same arrangement for any given photo.
  // The position numbers stay put, so they can call out swaps over video.
  function makeRound(round) {
    let seed = 1127*(photos.indexOf(active)+1) + 257*round;
    let tiles;
    do {
      tiles = [0,1,2,3,4,5,6,7,8];
      for (let i=8; i>0; i--) {
        seed = (Math.imul(seed,1664525)+1013904223)>>>0;
        const j = Math.floor(seed/4294967296*(i+1));
        [tiles[i],tiles[j]]=[tiles[j],tiles[i]];
      }
    } while (tiles.filter((v,i)=>v===i).length>1);
    return {round,tiles,moves:0,first:-1};
  }

  function render() {
    const model=state(), done=solved();
    board.classList.toggle('complete',done);
    board.classList.toggle('preview',peeking);
    peekButton.hidden=done;
    peekButton.textContent=peeking ? 'Back to puzzle' : 'Peek at photo';
    peekButton.setAttribute('aria-pressed',String(peeking));
    shuffleButton.textContent=done?'Play again':'Shuffle';
    squares.forEach(({button,image},i)=>{
      const tile=peeking?i:model.tiles[i];
      image.style.left=(-(tile%3)*100)+'%';
      image.style.top=(-Math.floor(tile/3)*100)+'%';
      button.disabled=done || peeking;
      button.setAttribute('aria-pressed',String(!peeking && i===model.first));
      button.setAttribute('aria-label','Position '+(i+1)+', piece '+(tile+1)+' of 9'+(i===tile?', correct':''));
    });
    const count = model.moves+(model.moves===1?' swap':' swaps');
    if (done) status.textContent='We did it in '+count+'! Movie and dinner time ♥';
    else if (peeking) status.textContent=captions[active];
    else if (model.first>=0) status.textContent='Tile '+(model.first+1)+' selected. Pick another tile.';
    else status.textContent=count+' · '+model.tiles.filter((v,i)=>i===v).length+' of 9 in place';
  }

  function selectSquare(i) {
    if (peeking || solved()) return;
    const m=state();
    const j=m.first;
    if (j<0) m.first=i;
    else {
      if(j!==i) {
        [m.tiles[i],m.tiles[j]]=[m.tiles[j],m.tiles[i]];
        m.moves++;
      }
      m.first=-1;
    }
    render();
    if(solved()) {
      celebrate();
      shuffleButton.focus({preventScroll:true});
    }
  }

  for(let i=0;i<9;i++) {
    const button=document.createElement('button');
    const image=document.createElement('img');
    const label=document.createElement('span');
    button.className='tile';
    button.type='button';
    image.alt='';
    image.draggable=false;
    label.textContent=i+1;
    button.append(image,label);
    button.addEventListener('click',()=>selectSquare(i));
    button.addEventListener('keydown',e=>{
      const d={ArrowRight:1,ArrowLeft:-1,ArrowUp:-3,ArrowDown:3}[e.key];
      if(d===undefined) return;
      e.preventDefault();
      squares[(i+d+9)%9].button.focus();
    });
    board.append(button);
    squares.push({button,image});
  }
  function choosePhoto(key) {
    active=key;
    peeking=false;
    if(!models.has(key)) models.set(key,makeRound(0));
    markChoice(game,key);
    board.classList.toggle('portrait',key==='photobooth');
    const url = source(key);
    squares.forEach(({image})=>{ if(image.getAttribute('src')!==url) image.src=url; });
    render();
  }
  buttons(game).forEach(b=>b.addEventListener('click',()=>choosePhoto(b.dataset.image)));
  peekButton.addEventListener('click',()=>{peeking=!peeking;render();});
  shuffleButton.addEventListener('click',()=>{
    peeking=false;
    models.set(active,makeRound(state().round+1));
    render();
  });
  document.querySelector('[data-play]').addEventListener('click',()=>{
    choosePhoto(active);
    game.showModal();
    game.scrollTop=0;
  });
})();
