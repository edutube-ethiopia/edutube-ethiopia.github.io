(() => {
  "use strict";
  const $=id=>document.getElementById(id);
  // Install prompt
  let deferredPrompt=null;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;showInstall();});
  function showInstall(){
    if(!$("installAppButton"))return;
    $("installAppButton").hidden=!deferredPrompt;
  }
  document.addEventListener("DOMContentLoaded",()=>{
    if(navigator.serviceWorker && window.isSecureContext){
      navigator.serviceWorker.register("/offline-worker.js").catch(err=>console.warn("Offline support unavailable:",err));
    }
    // Hidden admin entry: tap the brand logo 7 times within 5 seconds.
    const brand=$(".brand");let taps=0,tapWindow=null;
    brand?.addEventListener("click",()=>{
      taps++;
      if(tapWindow)clearTimeout(tapWindow);
      tapWindow=setTimeout(()=>{taps=0;tapWindow=null;},5000);
      if(taps>=7){
        taps=0;clearTimeout(tapWindow);tapWindow=null;
        if(typeof window.showPage==="function")window.showPage("admin");
        else document.querySelector('[data-page="admin"]')?.click();
      }
    });
    const install=$("installAppButton");
    install?.addEventListener("click",async()=>{
      if(!deferredPrompt)return;
      deferredPrompt.prompt();
      try{await deferredPrompt.userChoice;}catch{}
      deferredPrompt=null;install.hidden=true;
    });
    const online=()=>{const bar=$("connectionStatus");if(bar){bar.textContent=navigator.onLine?"Online — connected":"Offline — cached pages available";bar.className=navigator.onLine?"connection-status is-online":"connection-status is-offline";}};
    window.addEventListener("online",online);window.addEventListener("offline",online);online();
  });
})();