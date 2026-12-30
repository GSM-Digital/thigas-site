/**
 * Comportamento do guia, em linha no fim da página (roda antes da hidratação do React, então funciona no primeiro toque):
 * - #âncora dos QR codes abre e mostra o passo, no carregamento e quando a âncora muda (abre sem animação: a altura
 *   final precisa existir para a rolagem chegar ao passo);
 * - botão de copiar muda para "Copiado!" no mesmo toque e usa execCommand quando a Clipboard API não existe ou falha;
 * - prompts longos abrem e fecham sem esconder o botão de copiar.
 * Só altera atributos (open, data-*, aria-expanded) e o texto da região de aviso, para não brigar com a hidratação.
 */
export const GUIA_SCRIPT = `(function(){
var d=document,reduz=matchMedia('(prefers-reduced-motion: reduce)'),aviso=d.querySelector('[data-aviso]');
function abrirHash(suave){
  var id;try{id=decodeURIComponent(location.hash.slice(1))}catch(e){return}
  var el=id&&d.getElementById(id);
  if(!el||el.tagName!=='DETAILS')return;
  el.setAttribute('data-salto','');el.open=true;
  el.scrollIntoView({block:'start',behavior:suave&&!reduz.matches?'smooth':'auto'});
  requestAnimationFrame(function(){requestAnimationFrame(function(){el.removeAttribute('data-salto')})});
}
abrirHash(false);
addEventListener('hashchange',function(){abrirHash(true)});
function dobra(caixa,abrir){
  caixa.toggleAttribute('data-fechado',!abrir);
  var botao=d.querySelector('[aria-controls="'+caixa.id+'"]');
  if(botao)botao.setAttribute('aria-expanded',String(abrir));
}
function estado(botao,valor){
  botao.setAttribute('data-estado',valor);
  clearTimeout(botao._t);
  botao._t=setTimeout(function(){botao.removeAttribute('data-estado')},valor==='erro'?4000:2000);
}
function avisar(texto){if(aviso){aviso.textContent='';setTimeout(function(){aviso.textContent=texto},60)}}
function legado(texto,botao){
  var area=d.createElement('textarea'),ok=false;
  area.value=texto;area.setAttribute('readonly','');
  area.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
  d.body.appendChild(area);area.select();area.setSelectionRange(0,texto.length);
  try{ok=d.execCommand('copy')}catch(e){}
  area.remove();botao.focus({preventScroll:true});
  return ok;
}
function falhou(botao,caixa){
  estado(botao,'erro');avisar('Não deu para copiar automaticamente. O texto ficou selecionado.');
  if(caixa.hasAttribute('data-fechado'))dobra(caixa,true);
  var faixa=d.createRange(),selecao=getSelection();faixa.selectNodeContents(caixa);selecao.removeAllRanges();selecao.addRange(faixa);
}
d.addEventListener('click',function(e){
  var alvo=e.target instanceof Element?e.target:null;if(!alvo)return;
  var botao=alvo.closest('[data-copiar]'),caixa;
  if(botao){
    caixa=d.getElementById(botao.getAttribute('data-copiar'));if(!caixa)return;
    var texto=caixa.textContent,area=navigator.clipboard;
    estado(botao,'copiado');avisar('Prompt copiado. Agora é só colar no agente.');
    if(area&&area.writeText&&window.isSecureContext)area.writeText(texto).catch(function(){if(!legado(texto,botao))falhou(botao,caixa)});
    else if(!legado(texto,botao))falhou(botao,caixa);
    return;
  }
  var dobrar=alvo.closest('[data-dobrar]');
  if(dobrar){caixa=d.getElementById(dobrar.getAttribute('aria-controls'));if(caixa)dobra(caixa,dobrar.getAttribute('aria-expanded')!=='true');return}
  caixa=alvo.closest('[data-fechado]');
  if(caixa)dobra(caixa,true);
});
})()`
