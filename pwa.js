/* SONORA 7 PWA — © R.Dada Saronambola */
(()=>{
 const by=id=>document.getElementById(id), install=by('pwaInstall'), update=by('pwaUpdate'), state=by('pwaState'), dot=by('pwaDot'), dialog=by('pwaHelp');
 const t=(fr,mg)=>by('uiLang').value==='mg'?mg:fr;
 let promptEvent=null, ready=false, failed=false, reg=null, refreshing=false;
 const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 function render(){
  install.hidden=standalone();dot.classList.toggle('ready',ready);
  state.textContent=failed?t('Cache indisponible : utilisez HTTPS ou localhost.','Tsy azo ny tahiry: ampiasao HTTPS na localhost.'):ready?(navigator.onLine?t('En ligne · noyau hors ligne disponible','Misy Internet · azo ampiasaina tsy misy Internet ny fototra'):t('Hors ligne · noyau audio disponible','Tsy misy Internet · azo ampiasaina ny fototry ny feo')):t('Préparation du cache hors ligne…','Manomana tahiry tsy mila Internet…');
 }
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;render()});
 window.addEventListener('appinstalled',()=>{promptEvent=null;install.hidden=true;render()});
 install.onclick=async()=>{if(promptEvent){const e=promptEvent;promptEvent=null;try{await e.prompt();await e.userChoice}catch{dialog.showModal()}}else{dialog.showModal()}};
 by('pwaClose').onclick=()=>dialog.close();
 for(const ev of ['online','offline'])window.addEventListener(ev,render);by('uiLang').addEventListener('change',render);
 matchMedia('(display-mode: standalone)').addEventListener?.('change',render);
 render();
 if(!('serviceWorker'in navigator)||!isSecureContext){failed=true;render();return;}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(refreshing)location.reload();else{ready=!!navigator.serviceWorker.controller;render()}});
 function waiting(){update.hidden=!reg?.waiting||!navigator.serviceWorker.controller;}
 update.onclick=()=>{if(!reg?.waiting)return;if(confirm(t('La mise à jour recharge l’application. Enregistrez vos résultats avant de continuer. Recharger maintenant ?','Hiverina hisokatra ny rindranasa. Tehirizo aloha ny valiny. Havaozina izao?'))){refreshing=true;reg.waiting.postMessage({type:'SKIP_WAITING'})}};
 navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(r=>{reg=r;waiting();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{waiting();if(w.state==='redundant'&&!navigator.serviceWorker.controller){failed=true;render()}})});return navigator.serviceWorker.ready}).then(()=>{ready=true;render();waiting()}).catch(()=>{failed=true;render()});
})();
