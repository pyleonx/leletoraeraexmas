/* Illustrated Christmas stationery, shared by every page. */
(() => {
  'use strict';
  const scenery = document.querySelector('.scenery');
  if (!scenery) return;
  let seed = 191225;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const rad = degrees => degrees * Math.PI / 180;
  const n = num => Math.round(num * 10) / 10;
  const turns = (n, path) => Array.from({length:n}, (_,i) =>
    '<g transform="rotate('+i*360/n+')">'+path+'</g>').join('');
  const flake = '<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">'+
    turns(6,'<path d="M0 0V-22M-5.5-16.5 0-11l5.5-5.5M-3-8l3 3 3-3"/><circle cx="0" cy="-24" r="1.35" fill="currentColor" stroke="none"/>')+'</g>';
  const star = '<path fill="currentColor" stroke="none" d="M0-16C1.2-3.9 3.6-1.5 12 0 3.5 1.8 1 3.4 0 16-1 3.6-3.2 1.7-12 0-3.6-1.4-1.2-3.6 0-16Z"/>';
  const at = (x,y,scale,s,angle=0)=>'<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+')">'+s+'</g>';

  function bauble(x,y,scale,angle,kind) {
    const bands = '<path d="M-42-13Q0 3 42-13M-44-7Q0 9 44-7M-44 8Q0 23 44 8M-41 15Q0 29 41 15"/>'+
      '<path d="M-44 0l6 7 9-4 6 8 9-5 5 8 9-5 8 5 6-8 9 5 7-8 9 4 5-7" stroke-width="2.2"/>'+
      at(0,-23,.65,star)+at(-20,-21,.34,star)+at(20,-21,.34,star)+at(0,32,.45,star)+
      '<path d="M-30-31q30-12 60 0M-26 34q26 12 52 0"/>';
    const snow = at(0,0,1.15,flake)+
      turns(12,'<path d="M0-32V-38" stroke-width="2.3"/><circle cx="10" cy="-36" r="1.2" fill="currentColor" stroke="none"/>');
    const swirl = '<path d="M0-44C-19-36-40-13-38 20M1-44C-10-21-33 10-23 37M1-44C10-18-14 10-5 43M1-44C30-24 4 20 15 41M1-44C46-29 23 12 31 30M1-44C25-41 43-27 43 4"/>'+
      '<path d="M-22-37q-15 8-20 29M-12 41l-4-10M27 35l-3-10M7-39l8 9" stroke-width="2.6"/>';
    const ornament =
      '<g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55" fill="none">'+
      '<circle cy="-58" r="4"/><circle r="44" fill="#990f22"/>'+
      '<path d="M-10-43v-9q10-4 20 0v9m-21 0q10-3 22 0M-6-46v-6m4 6v-6m4 6v-6m4 6v-6" stroke-width="2"/>'+
      [bands,snow,swirl][kind]+'</g>';
    const string='<path d="M'+x+' -3V'+(y-61*scale)+'" fill="none" stroke="currentColor" stroke-width="1.35"/>';
    const bow = '<path d="M0 0C-8-11-26-16-22-7-19 0-1 0 1 0 15 0 27-7 23-12 17-17 3-6 0 0-7 7-17 12-19 26M1 0C6 13 18 13 21 19" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>';
    return string+at(x,y,scale,ornament,angle)+at(x,y-61*scale,scale,bow,angle);
  }
  function twig(x,y,length,deg,count,bend) {
    let d='';
    for(let i=1;i<count;i++){
      const t=i/count;
      for(const side of [-1,1]){
        const start=t*length+random()*2;
        const h=bend*t*t;
        const len=(.55+.60*Math.sin(t*3.05)+random()*.45)*length*.20;
        const a=side*(.86-.53*t+random()*.34)+bend*t/length;
        const end=start+Math.cos(a)*len;
        const tip=h+Math.sin(a)*len;
        d+='M'+n(start)+' '+n(h)+'Q'+n((start+end)/2)+' '+n((h+tip)/2+side*2)+' '+n(end)+' '+n(tip);
      }
    }
    return at(x,y,1,'<g stroke="currentColor" fill="none" stroke-linecap="round"><path d="M0 0Q'+length*.5+' 0 '+length+' '+bend+'" stroke-width="2.2"/><path d="'+d+'" stroke-width="1.2"/></g>',deg);
  }
  function corner(right) {
    const leftSet=bauble(111,206,1,-7,1)+bauble(225,105,.62,6,2);
    const rightSet=bauble(100,176,.65,4,2)+bauble(188,249,.94,-6,0);
    const bough=twig(-16,8,177,9,28,10)+twig(-2,8,158,50,23,8)+
      twig(21,25,106,66,18,6)+twig(13,11,119,31,21,-11)+twig(73,21,93,23,18,-7)+
      twig(12,-4,130,21,23,12)+twig(101,9,104,6,16,-12);
    return '<svg aria-hidden="true" class="bough '+(right?'right':'left')+'" viewBox="0 0 310 330">'+
      '<g class="needles">'+bough+'</g><g class="ornaments">'+(right?rightSet:leftSet)+'</g></svg>';
  }
  function fir(x,y,height) {
    let branches='', snow='';
    const layers=14;
    for(let i=1;i<=layers;i++) {
      const u=i/layers;
      const start=-100+81*u;
      for(const side of [-1,1]){
        const w=(2+u*20+random()*4)*side;
        const y2=start+5+random()*5+6*u;
        branches+='M0 '+n(start)+'q'+n(w*.38)+' '+n(y2-start-2)+' '+n(w)+' '+n(y2-start);
        for(let j=1;j<7;j++) {
          const t=j/7;
          const xx=w*t, yy=start+(y2-start)*(1-(1-t)**1.5);
          const endX=xx+side*(1+2*u+random()*2), endY=yy+(1+u*2+random()*3);
          branches+='M'+n(xx)+' '+n(yy)+'L'+n(endX)+' '+n(endY);
        }
        if(i%2===0) snow+='M'+n(w*.33)+' '+n(start+5+3*u)+'q'+n(w*.4)+' '+n(5*u+2)+' '+n(w*.74)+' '+n(y2-start-5-3*u);
      }
    }
    return at(x,y,height/100,'<g stroke-linecap="round" stroke="currentColor" fill="none"><path d="M0 0V-100" stroke-width="1.5"/><path d="'+branches+'" stroke-width="1"/><path d="'+snow+'" stroke-width="1.7"/></g>');
  }
  function woods(right) {
    const forest= right ?
      fir(39,182,171)+fir(179,202,82)+fir(99,192,115)+fir(227,208,52)+fir(149,208,53) :
      fir(29,177,124)+fir(99,207,183)+fir(183,205,104)+fir(157,218,62)+fir(245,229,50);
    return '<svg aria-hidden="true" class="woods '+(right?'right':'left')+'" viewBox="0 0 490 265">'+
      '<path d="M-12 183Q100 207 184 212T431 271M-30 220Q66 211 155 233T326 274M180 215q41-11 85-2t185 64" stroke="currentColor" stroke-width="1.3" fill="none"/>'+
      forest+at(right?145:55,right?48:49,.67,star)+at(216,93,.41,star)+at(310,172,.62,star)+'</svg>';
  }
  scenery.innerHTML = '<div class="paper-grain"></div><div class="snow"></div><div class="decor">'+corner(false)+corner(true)+woods(false)+woods(true)+'</div>';
  const snow = scenery.querySelector('.snow');
  const stars = [[8,44,17,1],[14,66,33,0],[18,36,24,0],[6,57,12,0],[27,84,15,0],[22,74,10,0],
    [83,60,23,0],[90,49,34,1],[94,66,16,0],[76,82,15,0],[95,37,14,0],[11,34,13,0],[64,88,12,0],[34,90,12,0],[73,72,9,0],[5,71,12,0]];
  for(const [x,y,w,f] of stars) {
    const a=document.createElementNS('http://www.w3.org/2000/svg','svg');
    a.setAttribute('viewBox',f?'-26 -26 52 52':'-13 -17 26 34');
    a.setAttribute('class','glimmer'+(f?' flake':''));
    a.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'px;animation-delay:-'+n(random()*6)+'s';
    a.innerHTML=f?flake:star;
    snow.append(a);
  }
  const specks = document.createDocumentFragment();
  for(let i=0;i<190;i++) {
    const x=random(),y=random();
    if(x>.24&&x<.76&&y<.93)continue;
    const a=document.createElement('b');
    const w=n(1+random()**2*3);
    a.style.cssText='left:'+n(100*x)+'%;top:'+n(100*y)+'%;width:'+w+'px;opacity:'+n(.25+random()*.65)+';animation-delay:-'+n(15*random())+'s;animation-duration:'+n(12+random()*14)+'s';
    specks.append(a);
  }
  snow.append(specks);
})();
