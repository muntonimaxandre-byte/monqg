
const AUS=[['a1','Vérifier l’éligibilité au visa 417','A'],['a2','Fixer le budget cible (visa, billets, assurance, épargne de départ)','A'],['a3','Mettre en place le plan d’épargne mensuel','A'],['b1','Demande de visa en ligne','B'],['b2','Assurance santé obligatoire','B'],['b3','Passeport valide, carte bancaire sans frais, SIM','B'],['c1','Numéro fiscal, compte bancaire, superannuation','C'],['c2','Hostel à Cairns et chasse aux jobs','C'],['c3','Viser les 88 jours de travail régional','C']];
const RES=[['r1','Choisir la niche : « de zéro à l’Australie »'],['r2','Créer TikTok, Insta, YouTube + identité visuelle'],['r3','Écrire les 10 premiers scripts (accroche, déroulé, appel à l’action)'],['r4','Tourner en lot : 1 session = 7 vidéos'],['r5','Publier chaque jour pendant 30 jours'],['r6','Point d’étape mensuel : abonnés, vues, ce qui marche'],['r7','Monétisation : TikTok Shop, affiliation, partenariats']];
const DEF={goal:0,saved:0,mon:0,checks:{},bucket:[],ideas:[],log:[],st:{last:"",n:0},days:{},bd:{},since:"",n:{},fol:{tt:0,ig:0,yt:0},plan:[],th:0,fav:{},myq:[]};
let S=JSON.parse(JSON.stringify(DEF)),ref=null,ready=false,pend=false,tm;
const $=i=>document.getElementById(i),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
function save(){if(!ref||!ready){pend=true;return}clearTimeout(tm);tm=setTimeout(()=>ref.set(S).catch(()=>{$('st').textContent='Sauvegarde impossible pour le moment.'}),400)}
function mk(t,c,txt){const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e}
function items(ul,arr,fn){ul.replaceChildren(...arr.map(fn))}
function chk(id,label,tag){const li=mk('li','it'+(S.checks[id]?' done':'')),l=mk('label'),c=mk('input');c.type='checkbox';c.checked=!!S.checks[id];c.onchange=()=>{if(c.checked){const r=c.getBoundingClientRect();boom(r.x,r.y)}S.checks[id]=c.checked;save();render()};l.append(c,mk('span','t',label));li.append(l);if(tag)li.append(mk('span','chip',tag));return li}
function rows(ul,key,fn){items(ul,S[key],o=>{const li=mk('li','it'+(o.done?' done':''));fn(li,o);const x=mk('button','x','×');x.setAttribute('aria-label','Supprimer');x.onclick=()=>{S[key]=S[key].filter(z=>z.id!==o.id);save();render()};li.append(x);return li})}
function setv(e,v){if(document.activeElement!==e)e.value=v||''}
function render(){
 setv($('goal'),S.goal||'');setv($('saved'),S.saved||'');setv($('mon'),S.mon||'');
 const g=+S.goal||0,s=+S.saved||0,m=+S.mon||0;$('sb').style.width=(g?Math.min(100,s/g*100):0)+'%';
 $('sx').textContent=!g?'Fixe ton objectif pour lancer la jauge.':s>=g?'Objectif atteint, bravo !':'Reste '+(g-s).toLocaleString('fr-FR')+' €'+(m?' · environ '+Math.ceil((g-s)/m)+' mois à ce rythme':'');
 items($('al'),AUS,a=>chk(a[0],a[1],a[2]));items($('rl'),RES,a=>chk(a[0],a[1]));
 
 
 rows($('ll'),'log',(li,o)=>{li.append(mk('span','d',o.d),mk('span','t',o.t));li.lastChild.style.flex=1});
 const all=AUS.length+RES.length+S.bucket.length,dn=[...AUS,...RES].filter(a=>S.checks[a[0]]).length+S.bucket.filter(b=>b.done).length,p=Math.round(dn/all*100);
 $('ring').style.setProperty('--p',p);cnt($('pc'),p);extra()}
let cur=0;function cnt(e,to){const f=cur,t0=performance.now();cur=to;(function s(n){const k=Math.min(1,(n-t0)/700);e.textContent=Math.round(f+(to-f)*k)+'%';if(k<1)requestAnimationFrame(s)})(t0)}
['goal','saved','mon'].forEach(k=>$(k).oninput=e=>{S[k]=+e.target.value||0;save();render()});
function adder(b,i,fn){$(b).onclick=()=>{const v=$(i).value.trim();if(!v)return;fn(v);$(i).value='';save();render();toast('✅ Ajouté')}}
adder('ia','ii',v=>S.ideas.unshift({id:uid(),t:v}));
adder('ba','bi',v=>S.bucket.unshift({id:uid(),t:v,c:$('bc').value,done:false}));
adder('la','li',v=>S.log.unshift({id:uid(),d:new Date().toLocaleDateString('fr-FR'),t:v}));
$('nav').onclick=e=>{const t=e.target.dataset.t;if(!t)return;document.querySelectorAll('nav button,section').forEach(x=>x.classList.remove('on'));e.target.classList.add('on');$(t).classList.add('on');if(t==='cit')qUI()};
const days=Math.ceil((new Date(2027,8,1)-new Date())/864e5);$('cd').textContent=days>0?'J-'+days+' avant l’Australie · sept. 2027':'C’est le moment, Australie !';
(async()=>{let db=null;try{db=await claude.use('db')}catch(e){}
 if(!db){$('st').textContent='Mode local : rien n’est sauvegardé.';ready=false;return}
 setTimeout(()=>{if(!ready)$('st').textContent='Sauvegarde en attente de connexion…'},10000);
 ref=db.doc('plan/state');
 ref.onSnapshot(sn=>{const fc=sn.metadata&&sn.metadata.fromCache;if(sn.exists){const b=Object.assign(JSON.parse(JSON.stringify(DEF)),sn.data());if(pend&&!ready)mrg(b,S);S=b;ready=true;render();if(pend){pend=false;save()}}else if(!fc){ready=true;if(pend){pend=false;save()}}},()=>{$('st').textContent='Sauvegarde indisponible.'})
})();

const nck=()=>[...AUS,...RES].filter(a=>S.checks[a[0]]).length,pct=()=>+S.goal?(+S.saved)/(+S.goal)*100:0,td=()=>new Date().toLocaleDateString('sv-SE');
const LV=[[0,'Rookie','🌱'],[60,'Explorateur','🧭'],[150,'Voyageur','🎒'],[300,'Aventurier','🔥'],[500,'Pionnier','🚀'],[800,'Maître du terrain','🥷'],[1200,'Créateur','🎬'],[1800,'Influenceur','📈'],[2600,'Mythe','🌟'],[3600,'Légende','👑']];
const HK=['Je pars en Australie avec presque rien, voici mon plan','Ce que le porte-à-porte m’a appris','J’ai encaissé 100 refus : voilà ce qui s’est passé','Mon budget PVT en toute transparence','5 erreurs à éviter avant un Working Holiday','Une journée dans ma vie de porte-à-porte','Mon plan B quand tout s’effondre','Cairns : ce que personne ne te dit'];
const SG=['Sauter en parachute','Plonger sur la Grande Barrière de corail','Apprendre à surfer','Faire un road trip','Voir une aurore boréale','Courir un semi-marathon'];
const TG=['De zéro à Cairns, en filmant le chemin.','Un petit pas par jour et l’Australie se rapproche.','Le refus d’aujourd’hui paie le billet de demain.','Montre ton visage, raconte ton histoire.','Ta vie est ton meilleur contenu.'];
const CATS=['Voyage','Aventure','Expérience','Sport','Créatif','Social','Apprentissage','Pro','Finance','Perso'],CE=['🌍','🧗','🎢','🏋️','🎨','🤝','📚','💼','💰','🌱'];
const pubd=()=>S.ideas.filter(i=>i.s===3).length,sumFol=()=>(+S.fol.tt||0)+(+S.fol.ig||0)+(+S.fol.yt||0),bump=k=>{S.n[k]=(S.n[k]||0)+1};
const xpf=()=>pubd()*12+(S.n.pom||0)*6+(S.n.scr||0)*2+nck()*10+S.bucket.filter(b=>b.done).length*15+S.log.length*5+S.ideas.length*3+Object.keys(S.days).length*8+S.st.n*4;
const lvi=x=>{let i=0;LV.forEach((l,k)=>{if(x>=l[0])i=k});return i};
const left=()=>Math.ceil((new Date(2027,8,1)-new Date())/864e5),CAT=c=>S.bucket.filter(b=>b.c===c).length,grp=p=>AUS.filter(a=>a[2]===p).every(a=>S.checks[a[0]]),rall=()=>RES.every(a=>S.checks[a[0]]);
const FOL=[100,500,1000,2500,5000,10000,50000,100000];
const MORE=[['🚀','{n} vidéos publiées',[1,5,10,25,50,100,200],pubd],['✍️','{n} scripts générés',[1,5,10,25,50,100,250],()=>S.n.scr||0],['🎲','{n} idées générées',[10,50,100,250,500,1000],()=>S.n.gen||0],
 ...[['tt','📈','TikTok'],['ig','📸','Insta'],['yt','▶️','YouTube']].map(p=>[p[1],'{n} abonnés '+p[2],FOL,()=>+S.fol[p[0]]||0]),
 ['🌐','{n} abonnés au total',[250,1000,5000,10000,50000,100000,250000],sumFol],['🗓️','{n} check-ins au total',[7,14,30,60,100,200,365],()=>S.st.tot||0],['⚡','{n} ajouts rapides',[1,10,25,50,100,250],()=>S.n.q||0],['🍅','{n} sessions focus',[1,5,10,25,50,100],()=>S.n.pom||0],
 ['💸','{n} envies chiffrées',[1,5,10,25],()=>S.bucket.filter(b=>+b.b>0).length],['🗺️','{n} envies datées',[1,5,10,25],()=>S.bucket.filter(b=>b.dt).length],['🌟','{n} envies vitales',[1,3,5,10],()=>S.bucket.filter(b=>b.p===3).length],
 ['🪜','{n} étapes d’envies cochées',[1,10,25,50,100],()=>S.bucket.reduce((a,b)=>a+(b.sp||[]).filter(Boolean).length,0)],['🧭','{n} envies venues de l’inspiration',[1,5,10,25,50],()=>S.n.ins||0],['🤝','{n} plans sur mesure Claude',[1,3,10],()=>S.bucket.filter(b=>b.pl).length],['💎','{n} XP',[10000,20000],xpf],['🎣','{n} générations de hooks ou de phrases',[1,10,25,50,100,250,500],()=>S.n.hk||0],['🎁','{n} packs hook + début + fin',[1,10,25,50,100],()=>S.n.pk||0],['✍️','{n} citations à moi',[1,5,10,25,50,100],()=>S.myq.filter(o=>o.s==='Mes citations').length],['❤️','{n} citations favorites',[1,10,25,50,100],()=>Object.keys(S.fav).length],['🤖','{n} recherches de citations avec Claude',[1,5,10],()=>S.n.qcl||0]];
const FAM=[['🥇','Étapes cochées : {n}',[1,3,5,8,10,12,14,16],nck],['💰','Épargne à {n} %',[10,20,30,40,50,60,70,80,90,100],pct],['🏦','{n} € de côté',[50,100,250,500,1000,1500,2000,3000,5000,7500,10000],()=>+S.saved||0],['🔥','Série de {n} jours',[2,3,5,7,10,14,21,30,50,75,100,200,365],()=>S.st.n],['✨','{n} envies réalisées',[1,3,5,10,15,20,30,50],()=>S.bucket.filter(b=>b.done).length],['📝','{n} envies listées',[3,5,10,25,50,100],()=>S.bucket.length],['💡','{n} idées de vidéos',[1,5,10,20,30,50,100],()=>S.ideas.length],['🎬','{n} jours de contenu',[1,5,10,15,20,25,30],()=>Object.keys(S.days).length],['📓','{n} notes au journal',[1,5,10,20,30,50,100],()=>S.log.length],['⭐','Niveau {n}',[2,3,4,5,6,7,8,9,10],()=>lvi(xpf())+1],['⚡','{n} XP',[100,250,500,1000,2000,5000],xpf],['⏳','J-{n} avant l’Australie',[-300,-250,-200,-150,-100,-75,-50,-30,-14,-7,-1],()=>-left()],...MORE];
const BG=FAM.flatMap((f,i)=>f[2].map(n=>['f'+i+'_'+n,f[0],f[1].replace('{n}',Math.abs(n)),()=>f[3]()>=n])).concat(
 CATS.map((c,k)=>['c'+k,CE[k],'Première envie « '+c+' »',()=>CAT(c)>=1]),
 [['s6','🎯','Objectif d’épargne fixé',()=>+S.goal>0],['s7','📅','Rythme mensuel fixé',()=>+S.mon>0],['s8','🗂️','Phase A bouclée',()=>grp('A')],['s9','📨','Phase B bouclée',()=>grp('B')],['s10','🦘','Phase C bouclée',()=>grp('C')],['s11','🎬','Plan réseaux bouclé',rall],['s12','🏆','Double mission accomplie',()=>grp('A')&&grp('B')&&grp('C')&&rall()],['s13','🌅','Premier check-in',()=>S.st.n>=1]],
 [10,25,50,75,100].map(n=>['m'+n,'🎖️','Collection : '+n+' trophées',()=>Object.keys(S.bd).length>=n]));
function mrg(b,l){['bucket','ideas','log'].forEach(k=>l[k].forEach(o=>{if(!b[k].some(z=>z.id===o.id))b[k].unshift(o)}));['checks','days','bd'].forEach(k=>Object.assign(b[k],l[k]));['goal','saved','mon'].forEach(k=>{if(+l[k])b[k]=l[k]});if(l.st.n>b.st.n)b.st=l.st}
let flt=0;
function extra(){
 ui2();
 const xp=xpf(),i=lvi(xp),a=LV[i],b=LV[i+1];
 $('lv').textContent=a[2]+' Niv. '+(i+1)+' · '+a[1]+' · '+xp+' XP';$('xb').style.width=(b?(xp-a[0])/(b[0]-a[0])*100:100)+'%';
 $('ci').textContent=S.st.last===td()?'🔥 '+S.st.n+' j · fait !':'🔥 Check-in du jour'+(S.st.n?' ('+S.st.n+' j)':'');
 if(!S.since&&(ready||!ref)){S.since=td();save()}
 $('dg').replaceChildren(...Array.from({length:30},(_,k)=>{const d=k+1,x=mk('button','dy'+(S.days[d]?' on':''),d);x.onclick=e=>{if(S.days[d])delete S.days[d];else{S.days[d]=1;boom(e.clientX,e.clientY)}save();render()};return x}));
 const all=BG.map(g=>[g,g[3]()]),nw=[];let u=0;
 all.forEach(([g,k])=>{if(k){u++;if(!S.bd[g[0]]&&(ready||!ref)){S.bd[g[0]]=1;nw.push(g)}}});
 chips('tf',['Tous','🔓 Débloqués','🔒 À débloquer'],flt,k=>{flt=k;render()});
 $('tg').replaceChildren(...all.sort((x,y)=>y[1]-x[1]).filter(([g,k])=>flt===0||(flt===1?k:!k)).map(([g,k])=>{const d=mk('div','bg'+(k?' on':''));d.append(mk('b',null,g[1]),mk('span',null,g[2]));return d}));
 $('tsb').textContent=u+' / '+BG.length+' débloqués · ils s’allument tout seuls quand tu avances.';
 if(nw.length){save();toast('🏆 '+(nw.length>1?nw.length+' trophées débloqués !':'Trophée : '+nw[0][2]));boom(innerWidth/2,innerHeight/2)}}
let tt;function toast(t){const e=$('ts');e.textContent=t;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),3500)}
const cv=$('cf'),cx=cv.getContext('2d');let P=[],raf=0;
function boom(x,y){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;cv.width=innerWidth;cv.height=innerHeight;for(let i=0;i<70;i++)P.push({x,y,vx:(Math.random()-.5)*11,vy:Math.random()*-11-3,r:4+Math.random()*5,c:['#ff6b3d','#ffb703','#7b2ff7','#ffffff'][i%4],l:80});if(!raf)raf=requestAnimationFrame(step)}
function step(){cx.clearRect(0,0,cv.width,cv.height);P=P.filter(p=>p.l-->0);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;cx.fillStyle=p.c;cx.fillRect(p.x,p.y,p.r,p.r)});raf=P.length?requestAnimationFrame(step):0}
$('ci').onclick=e=>{const t=td();if(S.st.last===t)return;const y=new Date(Date.now()-864e5).toLocaleDateString('sv-SE');S.st={last:t,n:S.st.last===y?S.st.n+1:1,tot:(S.st.tot||0)+1};save();render();boom(e.clientX,e.clientY)};
$('dc').onclick=()=>{$('ii').value=HK[Math.random()*HK.length|0]};
$('sg').replaceChildren(...SG.map(t=>{const b=mk('button',null,'+ '+t);b.onclick=()=>{S.bucket.unshift({id:uid(),t,c:'Aventure',done:false});save();render();toast('✅ Ajouté : '+t)};return b}));
$('lg').onclick=e=>{const l=e.target;l.classList.add('pop');boom(e.clientX,e.clientY);setTimeout(()=>l.classList.remove('pop'),600)};
const hr=document.querySelector('.hero');hr.onpointermove=e=>{const r=hr.getBoundingClientRect();hr.style.setProperty('--mx',e.clientX-r.left+'px');hr.style.setProperty('--my',e.clientY-r.top+'px')};
let ti=0;setInterval(()=>{const e=$('tg2');e.style.opacity=0;setTimeout(()=>{ti=(ti+1)%TG.length;e.textContent=TG[ti];e.style.opacity=1},400)},5000);
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){const pc=$('pt'),px=pc.getContext('2d');const rs=()=>{pc.width=pc.offsetWidth;pc.height=pc.offsetHeight};rs();addEventListener('resize',rs);const ds=Array.from({length:36},()=>({x:Math.random()*pc.width,y:Math.random()*pc.height,r:1+Math.random()*2.5,v:.2+Math.random()*.6}));(function f(){px.clearRect(0,0,pc.width,pc.height);ds.forEach(d=>{d.y-=d.v;if(d.y<0){d.y=pc.height;d.x=Math.random()*pc.width}px.fillStyle='rgba(255,255,255,.5)';px.beginPath();px.arc(d.x,d.y,d.r,0,7);px.fill()});requestAnimationFrame(f)})()}
const HINT='💻 Dans l’appli Claude pour ordinateur (Mac ou Windows) : ouvre ce QG, clique sur le menu de l’artefact (••• en haut) puis « Install as app » (Installer comme application). Ce n’est pas possible depuis le navigateur ou le téléphone.';
const PIL=Object.keys(IB),pick=a=>a[Math.random()*a.length|0],cap=s=>s[0].toUpperCase()+s.slice(1);
const gen=p=>{if(p==null||p<0)p=Math.random()*PIL.length|0;bump('gen');return cap(fr(pick(TPL).replace('{x}',pick(SUBJ[p]))))};
const FM=[['Face caméra 30 s',['0–3 s · Accroche : « {t} »','3–10 s · Le problème ou la situation','10–25 s · Ton histoire ou ta solution en 1 idée','25–30 s · Appel à l’action : « Suis-moi pour la suite »']],['Storytime 60 s',['0–3 s · Accroche : « {t} »','3–15 s · Contexte : qui, où, quand','15–40 s · Le rebondissement','40–55 s · La leçon en une phrase','55–60 s · Appel à l’action']],['Tuto 45 s',['0–3 s · Promesse : « {t} »','3–35 s · 3 étapes rapides, chacune à l’écran','35–45 s · Résultat + appel à l’action']],['POV 15 s',['0–2 s · Texte à l’écran : « POV : {t} »','2–12 s · Jeu d’acteur, 2 plans coupés au rythme','12–15 s · Chute qui reboucle sur le début']],['Vlog 3 min',['0–10 s · Accroche : « {t} »','10–40 s · Le plan de la journée','40 s–2 min · 3 moments forts filmés','2 min–2 min 40 · Ce que j’en retiens','2 min 40–3 min · Teaser du prochain épisode']],['Carrousel 8 slides',['Slide 1 · Titre choc : « {t} »','Slides 2–7 · Une idée par slide : 1 phrase + 1 visuel','Slide 8 · Résumé + « Enregistre pour plus tard »']]];
let ca=-1,fi=0,il=[];
function chips(box,arr,cur,fn){$(box).replaceChildren(...arr.map((o,i)=>{const b=mk('button',null,o);if(i===cur){b.style.background='var(--acc)';b.style.color='#1a1206'}b.onclick=()=>fn(i);return b}))}
function atl(){chips('ck',['🎲 Mix',...PIL],ca+1,i=>{ca=i-1;il=[];atl()});chips('fm',FM.map(f=>f[0]),fi,i=>{fi=i;atl()});
 if(!il.length)il=ca<0?Array.from({length:10},()=>gen(-1)):[...IB[PIL[ca]]];
 $('ik').replaceChildren(...il.map(t=>{const b=mk('button',null,t);b.onclick=()=>script(t);return b}))}
function script(t){bump('scr');const e=$('sc'),pre=mk('pre','scp','🎬 '+t+'\n\n'+FM[fi][1].map(l=>'▸ '+l.replace('{t}',t)).join('\n')+'\n\n🎤 Direct caméra ou voix off · 🎵 son tendance en fond bas · 💬 sous-titres obligatoires · ✂️ une coupe toutes les 2 à 3 secondes'),k=mk('button','add','➕ Garder cette idée'),c=mk('button','add','📋 Copier');k.onclick=()=>{S.ideas.unshift({id:uid(),t,s:0});save();render();toast('✅ Idée gardée')};c.style.marginLeft='8px';c.onclick=()=>cp(pre.textContent);e.replaceChildren(pre,k,c);save()}
function cp(t){const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('📋 Copié')}catch(x){toast('Copie impossible')}a.remove()};try{navigator.clipboard.writeText(t).then(()=>toast('📋 Copié'),fb)}catch(x){fb()}}
$('g10').onclick=()=>{il=Array.from({length:10},()=>gen(ca));atl();toast('⚡ 10 nouvelles idées')};
$('dc').onclick=()=>{const t=gen(-1);script(t);$('ii').value=t};
$('nb').textContent='≈ '+(PIL.length*12*TPL.length+60).toLocaleString('fr-FR')+' idées possibles · 6 univers · '+TPL.length+' formats d’idées · '+FM.length+' formats de script';
const HS=['Personne ne te dit ça sur {x}','Arrête de scroller si tu veux comprendre {x}','Voilà pourquoi {x} change tout','Je n’aurais jamais cru ça sur {x}','Si tu veux réussir {x}, écoute ça','La vérité sur {x}','Ce que je ferais si je recommençais {x}','En 30 secondes : {x}','Ça ne marche que si tu fais ça pour {x}','J’ai perdu du temps avec {x}, pas toi'];
const HT=[['#workingholiday','#australie','#pvt','#cairns','#voyage','#expatriation'],['#portaporte','#vente','#commercial','#mindset','#confiance','#terrain'],['#defi','#challenge','#zonedeconfort','#motivation','#discipline','#bucketlist'],['#coulisses','#createurdecontenu','#organisation','#productivite','#tiktokfrance','#contenu'],['#storytime','#pov','#questionreponse','#vlog','#routine','#tiktokfrance'],['#epargne','#budget','#argent','#voyagerpascher','#economies','#finances']];
const BIOS=['🇫🇷 → 🇦🇺 | De zéro à Cairns, je filme tout 🎥\nUne vidéo par jour · Suis l’aventure 👇','Je pars en Australie avec presque rien 🦘\nPorte-à-porte, épargne, défis : tout est ici 🎬','Objectif Cairns 2027 ✈️ · Je montre tout, même les échecs\nNouvelle vidéo chaque jour','Vendeur terrain · Je documente ma route vers l’Australie 🌏','De la porte d’entrée à l’autre bout du monde 🚪➡️🌏 | Suis ma route'];
const CQ=['Et toi, tu ferais quoi à ma place ?','Quelle est ta plus grande peur sur ce sujet ?','Tu veux la suite ? Abonne-toi.','Quel défi je relève ensuite ?','Dis-moi en commentaire ce que tu veux voir.'];
const SER=['De zéro à Cairns','100 refus','Le compte à rebours','Mon année sans filet','La route vers 2027','Jour après jour'];
const hts=()=>[...HT[ca<0?Math.random()*6|0:ca],'#fyp','#pourtoi','#projetdevie','#jeune','#motivation'].sort(()=>Math.random()-.5).slice(0,10).join(' ');
const hk=()=>cap(pick(HS).replace('{x}',pick(pick(SUBJ))));
const TL=[['🎣 Accroche',hk],['#️⃣ Hashtags',hts],['👤 Bio',()=>pick(BIOS)],['✍️ Légende',()=>hk()+'\n\n'+pick(CQ)+'\n\n'+hts()],['🎞️ Titre YouTube',()=>gen(ca)+' | '+pick(['Mon aventure vers l’Australie','De zéro à Cairns','Le compte à rebours'])],['📚 Série',()=>'📚 Série « '+pick(SER)+' »\n'+Array.from({length:5},(_,i)=>'Épisode '+(i+1)+' : '+gen(-1)).join('\n')]];
let tl=0;function tools(){chips('tl',TL.map(t=>t[0]),tl,i=>{tl=i;tools()});$('to').textContent=TL[tl][1]()}
$('tn').onclick=tools;$('tc').onclick=()=>cp($('to').textContent);
const PL=['Chemin 🦘','Terrain 🚪','Coulisses 🎥','Défis ✨','Argent 💰','Formats 🔁','Bilan 📓'],WK=[0,1,3,2,5,4,-1];
const pl1=i=>{const k=i%7;return k===6?'Bilan de la semaine : ce qui a marché, ce qui a raté, plan de la suivante':gen(WK[k])};
$('gp').onclick=()=>{S.plan=Array.from({length:30},(_,i)=>pl1(i));save();render();toast('🗓️ Planning prêt')};
const ST=['💡 Idée','✍️ Script','🎥 Tourné','🚀 Publié'];
function ideasUI(){const c=[0,0,0,0];S.ideas.forEach(o=>c[o.s||0]++);$('ist').textContent=ST.map((s,k)=>s+' '+c[k]).join(' · ');
 $('il').replaceChildren(...S.ideas.map(o=>{const li=mk('li','it'+(o.s===3?' done':'')),t=mk('span','t',o.t);t.style.flex=1;t.onclick=()=>script(o.t);const b=mk('button','chip',ST[o.s||0]);b.style.cursor='pointer';b.onclick=()=>{o.s=((o.s||0)+1)%4;if(o.s===3){const r=b.getBoundingClientRect();boom(r.x,r.y)}save();render()};const x=mk('button','x','×');x.onclick=()=>{S.ideas=S.ideas.filter(z=>z.id!==o.id);save();render()};li.append(t,b,x);return li}))}
function planUI(){const u=$('pl');if(!S.plan.length){u.replaceChildren(mk('p','sub','Clique sur « Générer » pour obtenir 30 jours de contenu.'));return}
 u.replaceChildren(...S.plan.map((t,i)=>{const d=i+1,li=mk('li','it'+(S.days[d]?' done':'')),l=mk('label'),c=mk('input');c.type='checkbox';c.checked=!!S.days[d];c.onchange=()=>{if(c.checked){S.days[d]=1;const r=c.getBoundingClientRect();boom(r.x,r.y)}else delete S.days[d];save();render()};const s=mk('span','t','Jour '+d+' · '+PL[i%7].split(' ')[0]+' — '+t);s.onclick=e=>{e.preventDefault();script(t)};l.append(c,s);const r=mk('button','x','🔄');r.onclick=()=>{S.plan[i]=pl1(i);save();render()};li.append(l,r);return li}))}
const MS=[100,500,1000,5000,10000,50000,100000,250000];
function folUI(){const nm={tt:'🎵 TikTok',ig:'📸 Instagram',yt:'▶️ YouTube'};['tt','ig','yt'].forEach(k=>setv($('f'+k),S.fol[k]||''));
 $('fb').replaceChildren(...Object.keys(nm).map(k=>{const v=+S.fol[k]||0,n=MS.find(m=>m>v)||MS[MS.length-1],w=mk('div'),b=mk('div','bar'),i=mk('i');i.style.width=Math.min(100,v/n*100)+'%';b.append(i);w.append(mk('div','sub',nm[k]+' : '+v.toLocaleString('fr-FR')+' · prochain palier '+n.toLocaleString('fr-FR')),b);return w}))}
['tt','ig','yt'].forEach(k=>$('f'+k).oninput=e=>{S.fol[k]=+e.target.value||0;save();render()});
const THEMES=[['#ff6b3d','#ffb703'],['#00b4d8','#90e0ef'],['#c026d3','#22d3ee'],['#22c55e','#fde047'],['#ef4444','#f59e0b']];
function themeUI(){const t=THEMES[S.th||0],r=document.documentElement.style;r.setProperty('--acc',t[0]);r.setProperty('--acc2',t[1]);const e=$('th');if(e.children.length!==THEMES.length)e.replaceChildren(...THEMES.map((c,i)=>{const b=mk('button','thb');b.style.background='linear-gradient(135deg,'+c[0]+','+c[1]+')';b.setAttribute('aria-label','Thème '+(i+1));b.onclick=()=>{S.th=i;save();render()};return b}))}
const STEPS=['Définir pourquoi je veux le faire','Fixer le budget et la date','Préparer (réservations, matériel, formation)','Le faire !','Le raconter (vidéo, photo, journal)'];
let bf=0,bs=null,lb=null;
function bucketUI(){const opts=['Toutes','À faire','Réalisées',...CATS];chips('bf',opts,bf,i=>{bf=i;bucketUI()});
 let a=S.bucket.slice();if(bf===1)a=a.filter(x=>!x.done);else if(bf===2)a=a.filter(x=>x.done);else if(bf>2)a=a.filter(x=>x.c===opts[bf]);a.sort((x,y)=>(y.p||0)-(x.p||0));
 $('bst').textContent=S.bucket.filter(x=>x.done).length+' / '+S.bucket.length+' réalisées · budget des envies restantes : '+S.bucket.filter(x=>!x.done).reduce((s,x)=>s+(+x.b||0),0).toLocaleString('fr-FR')+' €';
 $('bl').replaceChildren(...a.map(o=>{const li=mk('li','it'+(o.done?' done':'')),l=mk('label'),c=mk('input');c.type='checkbox';c.checked=!!o.done;c.onchange=()=>{o.done=c.checked;if(c.checked){const r=c.getBoundingClientRect();boom(r.x,r.y)}save();render()};const t=mk('span','t',o.t);t.onclick=e=>{e.preventDefault();bs=o.id;lb=null;render()};l.append(c,t);li.append(l,mk('span','chip',(CE[CATS.indexOf(o.c)]||'')+' '+o.c));if(o.p)li.append(mk('span','chip','⭐'.repeat(o.p)));if(o.b)li.append(mk('span','chip',o.b+' €'));const x=mk('button','x','×');x.onclick=()=>{S.bucket=S.bucket.filter(z=>z.id!==o.id);if(bs===o.id)bs=null;save();render()};li.append(x);return li}));detail()}
function detail(){const e=$('bd'),o=S.bucket.find(z=>z.id===bs),ae=document.activeElement;
 if(!o){e.replaceChildren(mk('p','sub','Clique sur une envie pour ouvrir son plan d’action (budget, date, étapes, plan Claude).'));lb=null;return}
 if(lb===bs&&e.contains(ae)&&/number|date/.test(ae.type||''))return;lb=bs;const sp=o.sp||(o.sp=[0,0,0,0,0]);
 const fld=(t,ty,v,fn)=>{const w=mk('label','f',t),i=mk('input');i.type=ty;i.value=v||'';i.onchange=()=>{fn(i.value);lb=null;save();render()};w.append(i);return w};
 const pr=mk('label','f','Priorité'),sel=mk('select');['—','⭐ Un jour','⭐⭐ Important','⭐⭐⭐ Vital'].forEach((t,k)=>{const op=mk('option',null,t);op.value=k;sel.append(op)});sel.value=o.p||0;sel.onchange=()=>{o.p=+sel.value;lb=null;save();render()};pr.append(sel);
 const row=mk('div','row');row.append(fld('Budget (€)','number',o.b,v=>o.b=+v||0),fld('Date cible','date',o.dt,v=>o.dt=v),pr);
 const dl=o.dt?Math.ceil((new Date(o.dt+'T00:00:00')-new Date())/864e5):null,info=mk('p','sub',dl==null?'Ajoute une date pour calculer ton rythme.':'⏳ '+dl+' jours'+(o.b&&dl>0?' · épargne conseillée : '+Math.ceil(o.b/Math.max(1,Math.ceil(dl/7)))+' € par semaine':''));
 const ul=mk('ul');STEPS.forEach((s,k)=>{const li=mk('li','it'+(sp[k]?' done':'')),l=mk('label'),c=mk('input');c.type='checkbox';c.checked=!!sp[k];c.onchange=()=>{sp[k]=c.checked?1:0;if(c.checked)boom(innerWidth/2,innerHeight/2);lb=null;save();render()};l.append(c,mk('span','t',s));li.append(l);ul.append(li)});
 const pl=mk('pre','scp',o.pl||'');pl.hidden=!o.pl;const ask=mk('button','add','🤖 Plan sur mesure avec Claude');
 ask.onclick=async()=>{let sm=null;try{sm=await claude.use('sample')}catch(x){}if(!sm)return toast('Option Claude non activée dans cette version');ask.disabled=true;ask.textContent='🤖 Je réfléchis…';
  try{const r=await sm('Tu es un coach de vie concret et motivant. Pour l’envie « '+o.t+' » (catégorie '+o.c+(o.b?', budget '+o.b+' €':'')+(o.dt?', date cible '+o.dt:'')+'), écris en français un plan d’action en 6 étapes courtes et réalistes, avec budget approximatif, 2 pièges à éviter et une idée de vidéo pour raconter l’expérience. Texte simple, sans markdown.');o.pl=String(r.text||'').slice(0,3000);lb=null;save();render()}catch(x){toast('Réessaie dans un instant')}ask.disabled=false;ask.textContent='🤖 Plan sur mesure avec Claude'};
 e.replaceChildren(mk('h2',null,'🧭 '+o.t),row,info,ul,ask,pl)}
let ic=0;
function insUI(){chips('ic',CATS.map((c,i)=>CE[i]+' '+c),ic,i=>{ic=i;insUI()});$('iv').replaceChildren(...INS[CATS[ic]].map(t=>{const b=mk('button',null,'+ '+t);b.onclick=()=>{S.bucket.unshift({id:uid(),t,c:CATS[ic],done:false});bump('ins');save();render();toast('✅ Ajouté : '+t)};return b}))}
$('rl2').onclick=()=>{const a=S.bucket.filter(x=>!x.done);if(!a.length)return toast('Ajoute d’abord des envies');const o=pick(a);bs=o.id;lb=null;bf=0;render();toast('🎰 Cette semaine : '+o.t);boom(innerWidth/2,innerHeight/3)};
$('bc').replaceChildren(...CATS.map(c=>mk('option',null,c)));
function ui2(){ideasUI();bucketUI();folUI();planUI();themeUI()}
let pt=0,pi=null;$('pb').onclick=()=>{if(pi){clearInterval(pi);pi=null;$('pm').textContent='25:00';$('pb').textContent='▶️ Lancer';return}pt=1500;$('pb').textContent='⏹ Arrêter';pi=setInterval(()=>{pt--;$('pm').textContent=pad(pt/60|0)+':'+pad(pt%60);if(pt<=0){clearInterval(pi);pi=null;bump('pom');save();render();toast('🍅 Session terminée : +6 XP');boom(innerWidth/2,innerHeight/2);$('pm').textContent='25:00';$('pb').textContent='▶️ Lancer'}},1000)};
$('mqi').textContent=(TG.join(' ✦ ')+' ✦ ').repeat(6);

const fr=s=>s.replace(/\bde le /g,'du ').replace(/\bde les /g,'des ').replace(/\bà le /g,'au ').replace(/\bà les /g,'aux ').replace(/\b([dD])e ([aeiouyàâéèêîôû])/g,'$1’$2');
const hpool=()=>[...(ca<0?SUBJ.flat():SUBJ[ca]),...XS];
const hook=c=>{if(c<0)c=Math.random()*HC.length|0;return cap(fr(pick(HC[c][1]).replace('{x}',pick(hpool()))))};
let hc=-1,hs=[];
function hookUI(){chips('hcat',['🎲 Tous',...HC.map(c=>c[0])],hc+1,i=>{hc=i-1;hs=[];hookUI()});
 if(!hs.length)hs=Array.from({length:12},()=>hook(hc));
 $('hl').replaceChildren(...hs.map(t=>{const li=mk('li','it'),s=mk('span','t',t);s.style.flex=1;s.onclick=()=>script(t);const c=mk('button','x','📋');c.onclick=()=>cp(t);const a=mk('button','x','➕');a.onclick=()=>{S.ideas.unshift({id:uid(),t,s:0});save();render();toast('✅ Gardé')};li.append(s,c,a);return li}))}
$('hg').onclick=()=>{hs=Array.from({length:12},()=>hook(hc));bump('hk');save();hookUI();toast('🎣 12 nouveaux hooks')};
$('hn').textContent='≈ '+(HC.slice(0,-1).reduce((a,c)=>a+c[1].length,0)*(72+XS.length)+HST.length).toLocaleString('fr-FR')+' hooks possibles · '+HC.length+' catégories · filtrés par univers si tu en choisis un plus haut';
const INT=['Salut, c’est Max. Je pars pour l’Australie et tu vas tout voir.','Si tu es là, c’est que toi aussi tu veux changer quelque chose.','Prends 30 secondes, ça vaut le coup.','Aujourd’hui, je te montre ce que personne ne montre.','Installe-toi, ça va aller vite.','Voilà ce que j’ai appris cette semaine.','Bienvenue dans l’aventure : de zéro à Cairns.','Je vais être honnête avec toi.','Pas de filtre aujourd’hui.','Nouvelle journée, nouvelle étape vers l’Australie.','Si tu viens d’arriver, voilà le résumé : je pars à Cairns et je filme tout.','Allez, on y va, sans perdre de temps.','Aujourd’hui, c’est un jour important pour moi.','Je te raconte ça comme à un pote.','Si tu veux la version courte, la voilà.'];
const INT2=['Aujourd’hui, on parle de {x}.','Je te parle de {x}, et ça va te servir.','Aujourd’hui, je règle la question de {x} une bonne fois pour toutes.','On commence par {x}, et ça change tout.'];
const OUT=['Si cette vidéo t’a servi, abonne-toi : la suite arrive demain.','On se retrouve demain pour la suite.','Dis-moi en commentaire ce que tu aurais fait à ma place.','Enregistre cette vidéo, tu en auras besoin plus tard.','Envoie-la à quelqu’un qui en a besoin.','À demain, et rappelle-toi : un petit pas par jour.','Moi, je continue vers Cairns. Et toi ?','La prochaine étape arrive dans la prochaine vidéo.','Abonne-toi pour suivre le voyage du début à la fin.','Mets un ❤️ si tu veux la partie 2.','Ce qui compte, c’est de commencer. À toi de jouer.','Merci d’avoir regardé jusqu’au bout, ça compte pour moi.','Rendez-vous dans la prochaine vidéo.','On se voit en Australie.','Et si tu veux savoir comment ça se termine, reste dans le coin.'];
const OUT2=['Si {x} t’intéresse, la suite est sur mon profil.','Dis-moi en commentaire ton avis sur {x}.','Demain, je te montre la suite sur {x}.'];
const intro=()=>Math.random()<.3?cap(fr(pick(INT2).replace('{x}',pick(hpool())))):Math.random()<.2?'J-'+left()+' avant l’Australie, et voilà où j’en suis.':pick(INT);
const outro=()=>Math.random()<.25?cap(fr(pick(OUT2).replace('{x}',pick(hpool())))):pick(OUT);
function pack(k){$('pout').textContent=k===0?'▶️ Début : « '+intro()+' »':k===1?'🏁 Fin : « '+outro()+' »':'🎣 Hook : « '+hook(hc)+' »\n▶️ Début : « '+intro()+' »\n🏁 Fin : « '+outro()+' »';bump(k===2?'pk':'hk');save()}
$('pdeb').onclick=()=>pack(0);$('pfin').onclick=()=>pack(1);$('ppack').onclick=()=>pack(2);$('pcop').onclick=()=>cp($('pout').textContent);
const QC={'Stoïcisme':'#e0a458','Antiquité':'#4cc9f0','Lumières & modernes':'#9b5de5','XIXe siècle':'#ef476f','Existentialisme':'#f15bb5','Sagesses d’Orient':'#06d6a0','Claude (à vérifier)':'#8d99ae'};
const QF=['Toutes','❤️ Favoris','Stoïcisme','Antiquité','Lumières & modernes','XIXe siècle','Existentialisme','Sagesses d’Orient','Mes citations'];
const QS=[];QD.forEach(([a,s,l])=>l.forEach(t=>QS.push({id:'q'+QS.length,t,a,s})));
const QL=()=>[...S.myq,...QS];
let qf=0,qi=Math.floor(Date.now()/864e5)%QS.length,qlim=24;
function fav(id){if(S.fav[id])delete S.fav[id];else S.fav[id]=1;save();render();qUI()}
function toIdea(o){S.ideas.unshift({id:uid(),t:'Commenter : « '+o.t+' » — '+o.a,s:0});save();render();toast('🎬 Ajoutée aux idées')}
function qHero(){const l=QL(),o=l[((qi%l.length)+l.length)%l.length],e=$('qh');e.style.setProperty('--c',QC[o.s]||'var(--acc)');
 const row=mk('div','row'),B=(t,fn)=>{const b=mk('button','add',t);b.onclick=fn;row.append(b)};
 B('◀',()=>{qi--;qHero()});B('▶',()=>{qi++;qHero()});B('🎲',()=>{qi=Math.random()*l.length|0;qHero()});B(S.fav[o.id]?'❤️':'🤍',()=>fav(o.id));B('📋',()=>cp('« '+o.t+' » — '+o.a));B('🎬',()=>toIdea(o));
 e.replaceChildren(mk('div','qm','“'),mk('blockquote',null,o.t),mk('div','qa','— '+o.a+' · '+o.s),row)}
function qcard(o){const d=mk('div','qc');d.style.setProperty('--c',QC[o.s]||'var(--acc)');d.append(mk('p',null,'“'+o.t+'”'),mk('small',null,o.a+' · '+o.s));const r=mk('div','row');r.style.marginTop='8px';
 const f=mk('button','x',S.fav[o.id]?'❤️':'🤍');f.onclick=()=>fav(o.id);const c=mk('button','x','📋');c.onclick=()=>cp('« '+o.t+' » — '+o.a);const v=mk('button','x','🎬');v.onclick=()=>toIdea(o);r.append(f,c,v);
 if(o.id[0]!=='q'){const x=mk('button','x','×');x.onclick=()=>{S.myq=S.myq.filter(z=>z.id!==o.id);delete S.fav[o.id];save();render();qUI()};r.append(x)}d.append(r);return d}
function qUI(){qHero();chips('qf',QF,qf,i=>{qf=i;qlim=24;qUI()});const q=$('qs').value.trim().toLowerCase();let l=QL();
 if(qf===1)l=l.filter(o=>S.fav[o.id]);else if(qf===8)l=l.filter(o=>o.s==='Mes citations'||o.s==='Claude (à vérifier)');else if(qf>1)l=l.filter(o=>o.s===QF[qf]);
 if(q)l=l.filter(o=>(o.t+' '+o.a).toLowerCase().includes(q));
 $('qc').textContent=l.length+' citation'+(l.length>1?'s':'')+' · '+Object.keys(S.fav).length+' favorite(s) · '+QL().length+' au total';
 $('qgr').replaceChildren(...l.slice(0,qlim).map(qcard));$('qm2').hidden=l.length<=qlim}
$('qs').oninput=()=>{qlim=24;qUI()};$('qr').onclick=()=>{qi=Math.random()*QL().length|0;qHero();toast('🎲 Citation au hasard')};$('qm2').onclick=()=>{qlim+=24;qUI()};
$('qad').onclick=()=>{const t=$('qt').value.trim();if(!t)return;S.myq.unshift({id:uid(),t:t.slice(0,400),a:$('qa').value.trim().slice(0,80)||'Moi',s:'Mes citations'});$('qt').value='';save();render();qUI();toast('📜 Citation ajoutée');boom(innerWidth/2,innerHeight/2)};
$('qcl').onclick=async()=>{const th=$('qs').value.trim();if(!th)return toast('Tape un thème dans la recherche (ex. courage)');let sm=null;try{sm=await claude.use('sample')}catch(e){}if(!sm)return toast('Option Claude non activée dans cette version');toast('🤖 Je cherche…');
 try{const r=await sm.json('Donne 5 citations RÉELLES et célèbres de philosophes ou penseurs sur le thème « '+th+' », en français. Ne cite que celles dont tu es sûr de l’auteur. Réponds uniquement en JSON : {"c":[{"t":"citation","a":"auteur"}]}');(r.c||[]).slice(0,5).forEach(o=>{if(o&&o.t&&o.a)S.myq.unshift({id:uid(),t:String(o.t).slice(0,400),a:String(o.a).slice(0,80),s:'Claude (à vérifier)'})});$('qs').value='';bump('qcl');save();render();qUI();toast('🤖 Citations ajoutées (à vérifier)')}catch(e){toast('Réessaie dans un instant')}};
$('mqi').textContent=([...TG,...QS.filter(o=>o.t.length<90).sort(()=>Math.random()-.5).slice(0,12).map(o=>'“'+o.t+'” — '+o.a)].join(' ✦ ')+' ✦ ').repeat(3);
hookUI();
atl();tools();insUI();
S.n={};
const pad=n=>String(n).padStart(2,'0');
function tick(){const T=new Date(2027,8,1),n=new Date(),ms=T-n,e=$('tm');if(ms<=0){$('cd').textContent='🌏 C’est parti !';return}
 const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60,s=Math.floor(ms/1e3)%60;[d,h,m,s].forEach((v,i)=>{e.children[i].firstChild.textContent=i?pad(v):v});
 $('cd').textContent='J-'+d+' · '+pad(h)+':'+pad(m)+':'+pad(s)+' avant l’Australie';
 const st=S.since?new Date(S.since+'T00:00:00'):n,pr=Math.max(0,Math.min(100,(n-st)/(T-st)*100)),wk=Math.max(1,Math.ceil(ms/6048e5)),rest=Math.max(0,(+S.goal||0)-(+S.saved||0));
 $('tb').style.width=pr+'%';$('tx').textContent=pr.toFixed(1)+' % du chemin parcouru · '+wk+' semaines restantes'+(rest?' · '+Math.ceil(rest/wk)+' € à mettre de côté par semaine':'')}
const ok=t=>{bump('q');save();render();toast(t);$('qi').value=''};
function app(a){let n=0;(Array.isArray(a)?a:[]).slice(0,10).forEach(o=>{if(!o)return;const v=String(o.v==null?'':o.v).slice(0,200);
 if(o.t==='saved'&&isFinite(+o.v)){S.saved=Math.max(0,(+S.saved||0)+ +o.v);n++}
 else if(o.t==='bucket'&&v){S.bucket.unshift({id:uid(),t:v,c:CATS.includes(o.c)?o.c:'Perso',done:false});n++}
 else if(o.t==='idea'&&v){S.ideas.unshift({id:uid(),t:v});n++}
 else if(o.t==='log'&&v){S.log.unshift({id:uid(),d:new Date().toLocaleDateString('fr-FR'),t:v});n++}
 else if(o.t==='check'&&[...AUS,...RES].some(x=>x[0]===o.id)){S.checks[o.id]=true;n++}
 else if(o.t==='day'&&+o.v>=1&&+o.v<=30){S.days[Math.round(+o.v)]=1;n++}});return n}
const note=v=>S.log.unshift({id:uid(),d:new Date().toLocaleDateString('fr-FR'),t:v});
async function quick(v){v=v.trim();if(!v)return;let m;
 if(m=v.match(/^([+-]?\d+(?:[.,]\d+)?)\s*€?$/)){S.saved=Math.max(0,(+S.saved||0)+parseFloat(m[1].replace(',','.')));return ok('💰 Épargne : '+S.saved+' €')}
 if(m=v.match(/^citation\s*:\s*(.+?)(?:\s+[-—–]\s+([^-—–]+))?$/i)){S.myq.unshift({id:uid(),t:m[1],a:(m[2]||'Moi').trim(),s:'Mes citations'});return ok('📜 Citation ajoutée')}
 if(m=v.match(/^(envie|idée|idee|note|journal)\s*:\s*(.+)$/i)){const k=m[1].toLowerCase(),t=m[2];if(k==='envie')S.bucket.unshift({id:uid(),t,c:'Perso',done:false});else if(k[0]==='i')S.ideas.unshift({id:uid(),t});else note(t);return ok('✅ Ajouté')}
 let sm=null;try{sm=await claude.use('sample')}catch(e){}
 if(!sm){note(v);return ok('📓 Ajouté au journal')}
 toast('🤖 Claude réfléchit…');
 try{const r=await sm.json('Tu es l’assistant d’un tableau de bord personnel. Transforme la phrase en actions. Réponds uniquement par du JSON {"a":[...]} avec des objets parmi : {"t":"saved","v":nombre d’euros à AJOUTER à l’épargne (négatif si dépense)}, {"t":"bucket","v":texte,"c":"'+CATS.join('|')+'"}, {"t":"idea","v":idée de vidéo}, {"t":"log","v":note de journal}, {"t":"check","id":identifiant parmi : '+[...AUS,...RES].map(a=>a[0]+'='+a[1]).join(' ; ')+'}, {"t":"day","v":jour du défi de 1 à 30}. Si rien ne correspond, une seule action log. Phrase : '+v);
  const n=app(r&&r.a);if(n)return ok('🤖 '+n+' mise(s) à jour faite(s)');note(v);return ok('📓 Ajouté au journal')}catch(e){note(v);return ok('📓 Ajouté au journal')}}
$('qg').onclick=()=>quick($('qi').value);$('qi').onkeydown=e=>{if(e.key==='Enter')quick(e.target.value)};
addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$('qi').focus()}});
(async()=>{let d=null;try{d=await claude.use('dictation')}catch(e){}if(!d)return;const q=$('qm');q.hidden=false;let on=false;d.onFinal(({text})=>{$('qi').value=($('qi').value+' '+text).trim()});d.onState(({state})=>{on=state==='listening';q.textContent=on?'⏹':'🎤'});q.onclick=()=>{if(on)d.stop();else d.start().catch(()=>{})}})();

render();tick();setInterval(tick,1000);
