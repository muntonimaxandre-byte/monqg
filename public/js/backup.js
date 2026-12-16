
$('ex').onclick=()=>{const b=new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='mon-qg-sauvegarde-'+td()+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);S.lastExp=td();save();toast('💾 Sauvegarde téléchargée')};
$('im').onclick=()=>$('imf').click();
$('imf').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(!d||typeof d!=='object'||Array.isArray(d))throw 0;S=Object.assign(JSON.parse(JSON.stringify(DEF)),d);ready=true;save();render();qUI();toast('📂 Sauvegarde importée')}catch(x){toast('Fichier invalide')}};r.readAsText(f);e.target.value=''};
function bk(){const l=S.lastExp,n=l?Math.floor((new Date()-new Date(l+'T00:00:00'))/864e5):99;$('dh').textContent=n>=14?'⚠️ Pense à cliquer sur 💾 Sauvegarder : une copie en fichier protège tes données.':'🔒 Connecté · données enregistrées automatiquement. Dernière copie fichier : '+(l||'jamais')+'.'}
setInterval(bk,3000);

$('lo').onclick=async()=>{try{await fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'X-QG':'1'}})}catch(e){}location.href='/login'};
