let cur='0', prev=null, op=null, fresh=false, didCalc=false;
const histEl=document.getElementById('history');
const numEl=document.getElementById('mainNum');

function fmt(n){
  const s=parseFloat(n.toPrecision(10)).toString();
  return s.length>14?parseFloat(n.toPrecision(7)).toExponential():s;
}
function setSize(){
  const l=cur.length;
  numEl.style.fontSize=l>13?'clamp(20px,5.5vw,26px)':l>10?'clamp(26px,7vw,36px)':l>7?'clamp(32px,9vw,46px)':'clamp(38px,12vw,58px)';
}
function render(glow){
  numEl.classList.remove('glow','err');
  void numEl.offsetWidth;
  numEl.textContent=cur;
  if(glow) numEl.classList.add('glow');
  setSize();
}
function setHist(s){histEl.textContent=s;}

function ripple(btn,e){
  const r=btn.getBoundingClientRect();
  btn.style.setProperty('--rx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');
  btn.style.setProperty('--ry',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
  btn.classList.remove('rpl');
  void btn.offsetWidth;
  btn.classList.add('rpl');
  setTimeout(()=>btn.classList.remove('rpl'),500);
}

function particles(btn){
  const cols=['#a78bfa','#f9a8d4','#fdba74','#67e8f9','#86efac'];
  const r=btn.getBoundingClientRect();
  for(let i=0;i<12;i++){
    const p=document.createElement('div');
    p.className='ptcl';
    const angle=Math.random()*Math.PI*2;
    const dist=50+Math.random()*70;
    p.style.cssText=`left:${r.left+r.width/2}px;top:${r.top+r.height/2}px;background:${cols[i%cols.length]};--px:${Math.cos(angle)*dist}px;--py:${Math.sin(angle)*dist}px;`;
    document.body.appendChild(p);
    setTimeout(()=>p.remove(),750);
  }
}

function clearHi(){document.querySelectorAll('.btn-op').forEach(b=>b.classList.remove('hi'));}

function calc(final){
  if(op===null||(fresh&&!didCalc))return;
  const a=prev,b=parseFloat(cur);
  let r;
  switch(op){
    case '+':r=a+b;break;
    case '−':r=a-b;break;
    case '×':r=a*b;break;
    case '÷':
      if(b===0){
        numEl.classList.add('err');
        cur='Error';
        setTimeout(()=>{cur='0';op=null;prev=null;fresh=false;didCalc=false;render(false);setHist('');},1200);
        render(false);return;
      }
      r=a/b;break;
  }
  if(final)setHist(fmt(a)+' '+op+' '+fmt(b)+' =');
  cur=fmt(r);op=null;prev=null;fresh=false;didCalc=true;
  clearHi();render(true);
}

document.querySelectorAll('.btn').forEach(btn=>{
  btn.addEventListener('click',e=>{
    ripple(btn,e);
    const a=btn.dataset.a;
    if(a==='d'){
      const v=btn.dataset.v;
      if(fresh||didCalc){cur=v;fresh=false;didCalc=false;}
      else{cur=(cur==='0'&&v!=='.')?v:cur.length<15?cur+v:cur;}
      render(false);
    }
    else if(a==='dot'){
      if(didCalc){cur='0.';didCalc=false;}
      else if(fresh){cur='0.';fresh=false;}
      else if(!cur.includes('.')&&cur.length<14)cur+='.';
      render(false);
    }
    else if(a==='op'){
      const o=btn.dataset.op;
      if(op&&!fresh&&!didCalc)calc(false);
      prev=parseFloat(cur);op=o;fresh=true;didCalc=false;
      setHist(fmt(prev)+' '+o);
      clearHi();btn.classList.add('hi');
      render(false);
    }
    else if(a==='eq'){
      calc(true);
      const eq=document.getElementById('eqBtn');
      eq.classList.remove('fired');void eq.offsetWidth;eq.classList.add('fired');
      particles(eq);
    }
    else if(a==='clear'){
      cur='0';prev=null;op=null;fresh=false;didCalc=false;
      setHist('');clearHi();
      numEl.classList.remove('glow','err');
      numEl.style.webkitTextFillColor='';
      render(false);
    }
    else if(a==='sign'){
      if(cur!=='0'&&cur!=='Error'){
        cur=cur.startsWith('-')?cur.slice(1):'-'+cur;
        render(false);
      }
    }
    else if(a==='pct'){
      const n=parseFloat(cur);
      if(!isNaN(n)){cur=fmt(n/100);render(false);}
    }
  });
});

document.addEventListener('keydown',e=>{
  if(e.key>='0'&&e.key<='9')document.querySelector(`[data-v="${e.key}"]`)?.click();
  else if(e.key==='.')document.querySelector('[data-a="dot"]')?.click();
  else if(e.key==='+')document.querySelector('[data-op="+"]')?.click();
  else if(e.key==='-')document.querySelector('[data-op="−"]')?.click();
  else if(e.key==='*'){e.preventDefault();document.querySelector('[data-op="×"]')?.click();}
  else if(e.key==='/'){e.preventDefault();document.querySelector('[data-op="÷"]')?.click();}
  else if(e.key==='Enter'||e.key==='=')document.getElementById('eqBtn')?.click();
  else if(e.key==='Escape')document.querySelector('[data-a="clear"]')?.click();
  else if(e.key==='%')document.querySelector('[data-a="pct"]')?.click();
  else if(e.key==='Backspace'){
    if(cur.length>1&&!didCalc)cur=cur.slice(0,-1);
    else{cur='0';didCalc=false;}
    render(false);
  }
});

render(false);