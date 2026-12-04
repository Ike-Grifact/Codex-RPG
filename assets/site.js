(function(){
"use strict";
var THEME_KEY="codex-rpg-color-theme";
function initialTheme(){
 try {var saved=localStorage.getItem(THEME_KEY);if(saved==="light"||saved==="dark")return saved;}catch(e){}
 return window.matchMedia&&window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";
}
function applyTheme(theme){
 document.documentElement.setAttribute("data-theme",theme);
 var b=document.querySelector("[data-theme-toggle]");
 if(b){b.textContent=theme==="light"?"☀ Claro":"☾ Escuro";
  b.setAttribute("aria-label",theme==="light"?"Ativar modo escuro":"Ativar modo claro");
  b.setAttribute("aria-pressed",String(theme==="light"));}
}
function standardNavigation(header){
 var brand=header.querySelector(".brand"),nav=header.querySelector(".site-nav");
 if(!brand||!nav)return;
 var brandUrl=brand.getAttribute("href")||"index.html";
 var prefix=brandUrl.endsWith("index.html")?brandUrl.slice(0,-"index.html".length):"";
 var routes=[
  ["index.html","Início"],["livro.html#jogador","Jogador"],["pericias/","Perícias"],
  ["mecanicas/","Mecânicas"],
  ["livro.html#narrador","Narrador"],["prototipo-ficha/","Meus personagens"],
  ["criar-conflito/","Meus inimigos"],["simulador-combate/","Simulador tático"]
 ];
 var path=window.location.pathname;
 var active=path.includes("/prototipo-ficha/")?5:path.includes("/criar-conflito/")?6:
  path.includes("/simulador-combate/")?7:path.includes("/pericias/")?2:
  path.includes("/mecanicas/")?3:path.endsWith("/narrador.html")?4:path.endsWith("/livro.html")?1:0;
 nav.setAttribute("aria-label","Menu principal");
 nav.innerHTML=routes.map(function(route,i){
  var role=i===1?"jogador":i===4?"narrador":"";
  var unified=document.documentElement.classList.contains("codex-unified-book");
  var url=unified&&role?"#"+role:prefix+route[0];
  return '<a href="'+url+'"'+(role?' data-book-destination="'+role+'"':'')+(active===i?' class="active" aria-current="'+(unified&&role?"location":"page")+'"':'')+'>'+route[1]+'</a>';
 }).join("");
 var jogador=nav.querySelector('[data-book-destination="jogador"]'),narrador=nav.querySelector('[data-book-destination="narrador"]');
 if(jogador&&narrador)jogador.after(narrador);
 var toggle=header.querySelector("[data-menu]");
 if(!toggle){
  toggle=document.createElement("button");toggle.type="button";toggle.className="mobile-toggle";
  toggle.setAttribute("data-menu","");toggle.textContent="☰";header.appendChild(toggle);
 }
 toggle.setAttribute("aria-label","Abrir menu");
 toggle.setAttribute("aria-expanded","false");
 toggle.addEventListener("click",function(){
  var open=nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded",String(open));
  toggle.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");
 });
}
applyTheme(initialTheme());
if(/\/(pericias|mecanicas)(\/|$)/.test(location.pathname)){
 var skillUI=document.createElement("script");skillUI.src="../assets/skill-presentation.js?v=20261204-magus-definido";skillUI.defer=true;document.head.appendChild(skillUI);
}
document.addEventListener("DOMContentLoaded",function(){
 var header=document.querySelector(".site-header");
 if(!header)return;
 standardNavigation(header);
 var nav=header.querySelector(".site-nav"),toggle=header.querySelector("[data-menu]");
 document.querySelectorAll("a[href^='#']").forEach(function(link){
  link.addEventListener("click",function(){
   if(nav)nav.classList.remove("open");
   if(toggle){toggle.setAttribute("aria-expanded","false");toggle.setAttribute("aria-label","Abrir menu");}
  });
 });
 var button=header.querySelector("[data-theme-toggle]");
 if(!button){
  button=document.createElement("button");button.className="theme-toggle";button.type="button";
  button.setAttribute("data-theme-toggle","");
  header.insertBefore(button,header.querySelector(".mobile-toggle"));
 }
 applyTheme(document.documentElement.getAttribute("data-theme")||"dark");
 if(document.documentElement.classList.contains("codex-unified-book")){
  var root=document.documentElement;
  function measureHeader(){var height=Math.ceil(header.getBoundingClientRect().height);if(height>0)root.style.setProperty("--codex-header-height",height+"px");}
  measureHeader();window.addEventListener("resize",measureHeader,{passive:true});
  if(typeof ResizeObserver==="function")new ResizeObserver(measureHeader).observe(header);
  document.dispatchEvent(new Event("codex-navigation-ready"));
 }
 button.addEventListener("click",function(){
  var next=document.documentElement.getAttribute("data-theme")==="light"?"dark":"light";
  try{localStorage.setItem(THEME_KEY,next);}catch(e){}applyTheme(next);
 });
});
})();
