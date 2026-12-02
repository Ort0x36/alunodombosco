// Portal do Aluno e da Família: app instalável (PWA). Registra o service worker e mostra o aviso "Instalar"
// uma vez, depois do primeiro login no aparelho: Android e Chrome com o pedido do próprio navegador
// (beforeinstallprompt), iPhone com o passo a passo do Compartilhar, computador com "Instalar no computador".
// Nunca aparece com o app já instalado (display-mode standalone ou navigator.standalone). Também em Minha conta.
(function () {
  "use strict";
  var esc = F.esc, ic = F.ic, KI = "pfa-instalar", adiado = null;
  function lerLS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function gravarLS(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function standalone() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }
  function ios() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function celular() { return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent); }
  function plataforma() { if (ios()) return "ios"; if (adiado) return celular() ? "android" : "desk"; return celular() ? "android-menu" : "desk-menu"; }
  F.standalone = standalone;

  // service worker (só em http/https; na prévia local, 127.0.0.1 também vale)
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () { }); });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); adiado = e; });
  window.addEventListener("appinstalled", function () { gravarLS(KI, "instalado"); fechar(); F.toast("Pronto: o portal está instalado neste aparelho."); });

  // ícone de Compartilhar do iPhone (quadrado com seta para cima)
  var SHARE = '<svg class="ios-share" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M8 11H6a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-2"/></svg>';
  function conteudo(pl) {
    var cab = '<div class="inst-cab"><img src="icons/icon-192.png" alt="" width="48" height="48"><div><b id="inst-t">' + (pl == "desk" || pl == "desk-menu" ? "Instale o portal no computador" : "Instale o portal no celular") + "</b><span>Abre como um app, direto da tela de início. Sem loja e quase sem ocupar espaço.</span></div>" +
      '<button class="inst-x" type="button" data-acao="inst-nao" aria-label="Fechar">' + ic("x") + "</button></div>";
    if (pl == "android" || pl == "desk") return cab + '<div class="inst-ac"><button class="bt cta" type="button" data-acao="inst-sim">' + ic("baixar") + (pl == "desk" ? "Instalar no computador" : "Instalar") + '</button><button class="bt ln" type="button" data-acao="inst-nao">Agora não</button></div>';
    if (pl == "ios") return cab + '<ol class="inst-passos"><li><span class="n">1</span><span>Toque em <b>Compartilhar</b> ' + SHARE + " na barra do Safari.</span></li><li><span class=\"n\">2</span><span>Escolha <b>Adicionar à Tela de Início</b>.</span></li></ol><div class=\"inst-ac\"><button class=\"bt ln\" type=\"button\" data-acao=\"inst-nao\">Entendi</button></div>";
    if (pl == "android-menu") return cab + '<p class="inst-tx">No menu do navegador (o botão de três pontinhos), toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</p><div class="inst-ac"><button class="bt ln" type="button" data-acao="inst-nao">Entendi</button></div>';
    return cab + '<p class="inst-tx">No Chrome ou no Edge, use o botão de instalar na barra de endereço. No Safari do Mac, use Arquivo e depois Adicionar ao Dock.</p><div class="inst-ac"><button class="bt ln" type="button" data-acao="inst-nao">Entendi</button></div>';
  }
  function caixa() { var el = document.getElementById("inst"); if (!el) { el = document.createElement("div"); el.id = "inst"; el.className = "inst"; el.setAttribute("role", "dialog"); el.setAttribute("aria-labelledby", "inst-t"); el.hidden = true; document.body.appendChild(el); } return el; }
  function mostrar() { if (standalone()) return; var el = caixa(), pl = plataforma(); el.dataset.pl = pl; el.innerHTML = conteudo(pl); el.hidden = false; var to = document.getElementById("toast"); if (to) to.classList.remove("on"); requestAnimationFrame(function () { el.classList.add("on"); }); }
  function fechar() { var el = document.getElementById("inst"); if (!el) return; el.classList.remove("on"); el.hidden = true; }
  F.mostrarInstalar = mostrar;

  // depois do login, uma vez por aparelho
  F.depoisDoLogin = function () { try { sessionStorage.setItem("pfa-inst-agora", "1"); } catch (e) { } };
  F.talvezInstalar = function () {
    var agora = null; try { agora = sessionStorage.getItem("pfa-inst-agora"); sessionStorage.removeItem("pfa-inst-agora"); } catch (e) { }
    if (!agora || standalone() || lerLS(KI)) return;
    gravarLS(KI, "visto");
    setTimeout(mostrar, F.reduz ? 0 : 900);
  };
  F.ACOES["inst-sim"] = function () {
    if (!adiado) { mostrar(); return; }
    var e = adiado; adiado = null; fechar();
    try { e.prompt(); (e.userChoice || Promise.resolve({})).then(function (c) { if (c && c.outcome == "accepted") gravarLS(KI, "instalado"); else gravarLS(KI, "dispensado"); }); } catch (x) { }
  };
  F.ACOES["inst-nao"] = function () { gravarLS(KI, "dispensado"); fechar(); };
  F.ACOES["inst-abrir"] = function () { mostrar(); };

  // bloco em Minha conta
  // extra: o que mais é "deste aparelho" (a aparência, em Minha conta), na mesma seção, para rolar menos
  F.blocoInstalar = function (extra) {
    extra = extra || "";
    if (standalone()) return '<section class="cx" id="instalar"><div class="cx-h"><h2>Neste aparelho</h2></div><p class="muted">O portal já está instalado neste aparelho.</p>' + extra + "</section>";
    return '<section class="cx" id="instalar"><div class="cx-h"><h2>Neste aparelho</h2></div><p class="muted">Instale o portal para abrir direto da tela de início, como um app. Não precisa de loja.</p><div class="acoes ds-grupo" style="margin-top:12px"><button class="bt" type="button" data-acao="inst-abrir">' + ic("baixar") + "Instalar o app</button></div>" + extra + "</section>";
  };
})();
