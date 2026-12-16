const f=document.getElementById('f'),e=document.getElementById('e'),b=document.getElementById('b');
f.addEventListener('submit',async ev=>{
  ev.preventDefault();e.textContent='';b.disabled=true;
  try{
    const r=await fetch('/api/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-QG':'1'},body:JSON.stringify({u:document.getElementById('u').value,p:document.getElementById('p').value})});
    const j=await r.json().catch(()=>({}));
    if(r.ok){location.href='/';return}
    e.textContent=j.error||'Connexion impossible.';
  }catch(x){e.textContent='Réseau indisponible.'}
  b.disabled=false;
});