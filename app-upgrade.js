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
    const install=$("installAppButton");
    install?.addEventListener("click",async()=>{
      if(!deferredPrompt)return;
      deferredPrompt.prompt();
      try{await deferredPrompt.userChoice;}catch{}
      deferredPrompt=null;install.hidden=true;
    });
    const online=()=>{const bar=$("connectionStatus");if(bar){bar.textContent=navigator.onLine?"Online — connected":"Offline — cached pages available";bar.className=navigator.onLine?"connection-status is-online":"connection-status is-offline";}};
    window.addEventListener("online",online);window.addEventListener("offline",online);online();
    $("tutorAsk")?.addEventListener("click",askTutor);
    $("tutorQuestion")?.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();askTutor();}});
    document.querySelectorAll("[data-tutor-prompt]").forEach(btn=>btn.addEventListener("click",()=>{const q=$("tutorQuestion");q.value=btn.dataset.tutorPrompt||btn.textContent;q.focus();}));
  });
  function askTutor(){
    const q=$("tutorQuestion")?.value.trim();if(!q)return;
    const url="https://chatgpt.com/?q="+encodeURIComponent("You are a patient Ethiopian high-school tutor. Explain in clear Amharic, with examples and step-by-step reasoning. Student question: "+q);
    window.open(url,"_blank","noopener,noreferrer");
    const status=$("tutorStatus");if(status)status.textContent="Your question opened in ChatGPT in a new tab. This website does not send student data or API keys to an AI service.";
  }
})();