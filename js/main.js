/* ASCENDA 360 — scripts */

// Menu mobile
document.addEventListener('DOMContentLoaded', function(){
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.nav');
  if(toggle && nav){
    toggle.addEventListener('click', function(){ nav.classList.toggle('open'); });
  }
});

// ---------- Acervo (só roda na página do acervo) ----------
var EIXOS = {
  todos:'Todos os temas',
  lideranca:'Liderança',
  julgamento:'Julgamento e vieses',
  ia_trabalho:'IA e futuro do trabalho',
  carreira:'Carreira',
  rh:'RH estratégico',
  cultura:'Cultura e saúde mental'
};

function initAcervo(){
  var grid = document.getElementById('edicoes-grid');
  if(!grid) return;
  var filtrosBox = document.getElementById('filtros');
  var countBox = document.getElementById('acervo-count');
  var current = 'todos';
  var edicoes = [];

  fetch('data/edicoes.json')
    .then(function(r){ return r.json(); })
    .then(function(data){
      edicoes = data.slice().reverse(); // mais recentes primeiro
      buildFiltros();
      render();
    })
    .catch(function(){ grid.innerHTML = '<p style="color:#6B7689">Não foi possível carregar o acervo.</p>'; });

  function buildFiltros(){
    var html = '';
    Object.keys(EIXOS).forEach(function(k){
      html += '<button class="filtro'+(k==='todos'?' active':'')+'" data-eixo="'+k+'">'+EIXOS[k]+'</button>';
    });
    filtrosBox.innerHTML = html;
    filtrosBox.querySelectorAll('.filtro').forEach(function(b){
      b.addEventListener('click', function(){
        filtrosBox.querySelectorAll('.filtro').forEach(function(x){x.classList.remove('active');});
        b.classList.add('active');
        current = b.getAttribute('data-eixo');
        render();
      });
    });
  }

  function render(){
    var list = current==='todos' ? edicoes : edicoes.filter(function(e){return e.eixo===current;});
    countBox.textContent = list.length + (list.length===1?' edição':' edições');
    if(!list.length){ grid.innerHTML='<p style="color:#6B7689">Nenhuma edição neste tema ainda.</p>'; return; }
    grid.innerHTML = list.map(function(e){
      var href = e.link && e.link.length ? e.link : '#';
      var target = e.link && e.link.length ? ' target="_blank" rel="noopener"' : '';
      var numHtml = e.num ? '<span class="edicao-num">'+e.num+'</span>' : '';
      return '<a class="edicao-card" href="'+href+'"'+target+'>'+
        '<span class="arrow" aria-hidden="true">↗</span>'+
        '<div class="edicao-meta">'+numHtml+'<span class="edicao-eixo">'+EIXOS[e.eixo]+'</span></div>'+
        '<h3>'+e.titulo+'</h3>'+
        '<p>'+e.resumo+'</p>'+
      '</a>';
    }).join('');
  }
}
document.addEventListener('DOMContentLoaded', initAcervo);

// Vídeo em destaque na home: autoplay mudo quando visível, botão de som
(function(){
  var v=document.getElementById('video-palestra'); if(!v) return;
  var btn=document.querySelector('.video-som');
  var reduz=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduz){ v.setAttribute('controls',''); if(btn) btn.style.display='none'; return; }
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ es.forEach(function(e){
      if(e.isIntersecting){ var p=v.play(); if(p&&p.catch) p.catch(function(){ v.setAttribute('controls',''); }); }
      else v.pause();
    });},{threshold:0.35}).observe(v);
  } else { v.setAttribute('controls',''); }
  if(btn) btn.addEventListener('click',function(){
    v.muted=!v.muted;
    if(!v.muted){ v.currentTime=0; v.play(); }
    btn.textContent=v.muted?'Ativar som':'Som ativado';
    btn.setAttribute('aria-pressed',String(!v.muted));
  });
})();

// Entrada suave das seções ao rolar (desligada com prefers-reduced-motion)
(function(){
  if(!('IntersectionObserver' in window)) return;
  if(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.addEventListener('DOMContentLoaded', function(){
    var els = document.querySelectorAll('.section .wrap, .proof .wrap');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    },{threshold:0.08, rootMargin:'0px 0px -40px 0px'});
    els.forEach(function(el){
      var r = el.getBoundingClientRect();
      if(r.top < window.innerHeight){ return; } // já visível: não anima
      el.classList.add('reveal'); io.observe(el);
    });
  });
})();

// Ano corrente no rodapé e total do acervo na faixa da home
document.addEventListener('DOMContentLoaded', function(){
  var y=String(new Date().getFullYear());
  document.querySelectorAll('.ano-atual').forEach(function(el){ el.textContent=y; });
  var tot=document.querySelector('.acervo-total');
  if(tot){ fetch('data/edicoes.json').then(function(r){return r.json();}).then(function(d){ if(d&&d.length) tot.textContent=d.length; }).catch(function(){}); }
});
