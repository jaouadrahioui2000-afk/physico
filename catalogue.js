'use strict';
const PhysicoAdmin=(()=>{
  const $=s=>document.querySelector(s);
  const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const labels={cours:'Cours',exercices:'Exercices et corrigés',devoirs:'Devoirs',fiches:'Fiches pédagogiques',documents:'Documents enseignant'};
  let entries=[],loaded=false,version=0,onChange=()=>{},adminFilter={level:'all',category:'all',semester:'all',query:''};
  async function req(path,options={}){
    const response=await fetch('https://physico.kh-ng-gian-l-7179.chatgpt.site'+path,{credentials:'omit',mode:'cors',cache:'no-store',...options});
    const result=await response.json().catch(()=>({error:response.status===413?'Le serveur refuse ce fichier trop volumineux. Utilisez un lien Google Drive.':'Réponse inattendue du serveur (HTTP '+response.status+').'}));
    if(!response.ok||result?.error)throw new Error(result?.error||'Demande impossible.');return result;
  }
  async function refresh(){
    const d=await req('/api/resources');if(!Array.isArray(d?.resources))throw new Error('Le catalogue est momentanément indisponible.');entries=d.resources.map(r=>({...r,url:r.source==='pdf'?new URL(r.url,'https://physico.kh-ng-gian-l-7179.chatgpt.site').href:r.url}));loaded=true;onChange();return entries;
  }
  function publicCards(category,{level='all',semester='all',query='',favoriteIds=null}={}){
    const normalize=s=>String(s).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
    return entries.filter(r=>(!category||category===r.category)&&(level==='all'||r.level===+level)&&(semester==='all'||r.semester===+semester)&&(!favoriteIds||favoriteIds.has(r.id))&&(!query||normalize([r.title,r.description,r.level+'APIC',labels[r.category]].join(' ')).includes(normalize(query))));
  }
  function card(r,favoriteIds){
    const drive=r.source==='link'&&/^https:\/\/(?:drive|docs)\.google\.com\//i.test(r.url);
    const action=r.source==='pdf'?'<a class="btn primary" download href="'+e(r.url)+'">Télécharger PDF</a>':'<a class="btn primary" rel="noopener noreferrer" target="_blank" href="'+e(r.url)+'">'+(drive?'Ouvrir Google Drive':'Ouvrir le lien')+'</a>';
    return '<article class="card resource-card"><div class="tagrow"><span class="pill">'+r.level+'APIC • S'+r.semester+'</span>'+(favoriteIds?'<button class="iconbtn '+(favoriteIds.has(r.id)?'saved':'')+'" data-fav="'+e(r.id)+'" title="Favori" aria-label="'+(favoriteIds.has(r.id)?'Retirer des favoris':'Ajouter aux favoris')+'">☆</button>':'')+'</div><span class="resource-badge">'+(drive?'Google Drive':r.source==='pdf'?'PDF':'Lien externe')+' · '+e(labels[r.category])+'</span><h3>'+e(r.title)+'</h3>'+(r.description?'<p>'+e(r.description)+'</p>':'')+'<div class="actions">'+action+'</div></article>';
  }
  return {refresh,card,publicCards,count:()=>entries.length,setOnChange(fn){onChange=fn},get loaded(){return loaded;}};
})();
