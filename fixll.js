/* UKIJ turns initial ل+ل+ە into the Arabic "Allah" ligature. A joiner after the first ل stops that. Display only: data and audio keys are untouched. */
(function(){
  var RE=/ل(?=لە)/g,SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1},busy=false,queued=false;
  function fix(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n,L=[];
    while((n=w.nextNode())){if(n.nodeValue.indexOf('للە')>-1&&!SKIP[n.parentNode.nodeName])L.push(n)}
    busy=true;L.forEach(function(t){t.nodeValue=t.nodeValue.replace(RE,'ل‍')});busy=false;
  }
  function run(){queued=false;fix(document.body)}
  function later(){if(busy||queued)return;queued=true;requestAnimationFrame(run)}
  function start(){run();new MutationObserver(later).observe(document.body,{childList:true,subtree:true,characterData:true})}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
