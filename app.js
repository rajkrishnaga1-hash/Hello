const clock=document.getElementById('clock');
const tick=()=>clock.textContent=new Date().toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
tick();setInterval(tick,10000);
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();document.getElementById(b.dataset.open).showModal();}));
createRig(document.getElementById('head'),()=>{document.querySelector('.breathe').hidden=true;document.getElementById('fallback').hidden=false;});
