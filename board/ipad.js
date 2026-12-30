// 舊版 iPadOS（15.4 以前）沒有 <dialog>，補上開關功能；並避免鍵盤遮住輸入框
document.querySelectorAll('dialog').forEach(d=>{if(!d.showModal){d.showModal=()=>{d.setAttribute('open','');d.classList.add('pf')};d.close=()=>{d.removeAttribute('open');d.classList.remove('pf')}}});
document.addEventListener('focusin',e=>{if(e.target.matches('#fill input,#sx')&&matchMedia('(hover:none)').matches)setTimeout(()=>{if(document.activeElement===e.target)e.target.scrollIntoView({block:'center'})},350)});
