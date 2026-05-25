window.courseDataReady.then(() => {
const { slides, modules, toolkitSections } = window.courseData;
let current = Number(new URLSearchParams(window.location.search).get('slide') || '1') - 1;
    if (Number.isNaN(current)) current = 0;
    current = Math.max(0, Math.min(current, slides.length - 1));

    const slideEl = document.getElementById('slide');
    const counterEl = document.getElementById('counter');
    const progressFill = document.getElementById('progressFill');
    const prevZone = document.getElementById('prevZone');
    const nextZone = document.getElementById('nextZone');
    const prevButton = document.getElementById('prevButton');
    const nextButton = document.getElementById('nextButton');
    const overviewButton = document.getElementById('overviewButton');
    const toolkitButton = document.getElementById('toolkitButton');
    const closeOverview = document.getElementById('closeOverview');
    const closeToolkit = document.getElementById('closeToolkit');
    const overviewPanel = document.getElementById('overviewPanel');
    const toolkitPanel = document.getElementById('toolkitPanel');
    const scrim = document.getElementById('scrim');
    const overviewList = document.getElementById('overviewList');
    const moduleTabs = document.getElementById('moduleTabs');
    const toolkitTabs = document.getElementById('toolkitTabs');
    const toolkitContent = document.getElementById('toolkitContent');
    const moduleIndicator = document.getElementById('moduleIndicator');
    let activeModuleFilter = 'all';
    let activeTool = 'caso';

    function esc(v) {
      return (v ?? '').toString().replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
      }[c]));
    }
    function densityScore(s) {
      const bullets = (s.bullets || []).join(' ');
      const extra = (s.example || '') + ' ' + (s.activity || '') + ' ' + (s.purpose || '');
      return bullets.length + extra.length;
    }
    function densityClass(s) {
      const score = densityScore(s);
      const bulletCount = (s.bullets || []).length;
      if (score > 760 || bulletCount > 9) return 'ultraDense';
      if (score > 500 || bulletCount > 7) return 'denseSlide';
      return '';
    }
    function headClass(text) {
      const len = esc(text).length;
      if (len < 42) return 'short';
      if (len < 72) return 'medium';
      return 'long';
    }

    function renderCover(s, mod) {
      const chips = (s.bullets || []).slice(0,4).map(b => `<div class="chip">${esc(b)}</div>`).join('');
      return `
      <div class="hero" style="height:100%">
        <div class="coverCanvas"></div>
        <div class="coverLayout">
          <div class="coverMain">
            <div class="logoWrap" aria-label="CIT Solar"><span class="logoMark">CIT</span><span>Solar</span></div>
            <div>
              <div class="eyebrow">${mod.label} · ${mod.duration}</div>
              <h1 class="headline ${headClass(s.headline)}">${esc(s.headline)}</h1>
              <p class="subhead">${esc(s.purpose)}</p>
            </div>
            <div class="coverBadges">
              <div class="coverBadge">Curso VIP</div>
              <div class="coverBadge">Brayan Mora</div>
              <div class="coverBadge">${mod.title}</div>
            </div>
          </div>
          <div class="coverPanel">
            <h3>Puntos clave del módulo</h3>
            <div class="chipGrid">${chips}</div>
          </div>
        </div>
        <div class="coverBrand">CIT Solar · Curso VIP Ventas de Sistemas Solares</div>
      </div>`;
    }

    function toolCallout(s) {
      const callouts = {
        18: { tool:'glosario', title:'Cierre práctico', text:'Usa el glosario del kit para comprobar que todos puedan explicar conceptos sin tecnicismos.' },
        38: { tool:'recibo', title:'Plantilla de trabajo', text:'Abre la plantilla de recibo y llena el diagnóstico del caso antes de clasificar la oportunidad.' },
        48: { tool:'caso', title:'Caso guía', text:'Resuelve Abarrotes El Sol: consumo, cobertura preliminar, datos faltantes y validación necesaria.' },
        77: { tool:'rubrica', title:'Evaluación del roleplay', text:'Usa la rúbrica del kit para dar retroalimentación clara y medir avance comercial.' }
      };
      const item = callouts[s.id];
      if (!item) return '';
      return `<div class="card toolCallout"><h3 class="cardTitle">${esc(item.title)}</h3><p>${esc(item.text)}</p><button class="toolOpenInline" type="button" data-tool="${item.tool}">Abrir en kit</button></div>`;
    }

    function renderStandard(s, mod) {
      const dense = densityScore(s) > 500 || (s.bullets || []).length > 7;
      const bulletClass = dense ? 'dense' : 'normal';
      const cols2 = (s.bullets || []).length >= 4 ? 'cols2' : '';
      const bullets = (s.bullets || []).map(b => `
        <div class="bullet ${bulletClass}"><span class="tick">✓</span><span>${esc(b)}</span></div>`).join('');

      let cards = '';
      if (s.example) {
        cards += `<div class="card"><h3 class="cardTitle">Ejemplo</h3><p>${esc(s.example)}</p></div>`;
      }
      if (s.activity) {
        cards += `<div class="card"><h3 class="cardTitle">Ejercicio / dinámica</h3><p>${esc(s.activity)}</p><div class="exerciseLines"><div></div><div></div><div></div></div></div>`;
      }
      if (!cards) {
        cards += `<div class="card"><h3 class="cardTitle">Enfoque del expositor</h3><p>Explica el tema con claridad, usando esta lámina como apoyo visual y palabras clave.</p></div>`;
      }
      cards += toolCallout(s);
      return `
      <section class="hero">
        <div class="heroTop">
          <div class="logoWrap" aria-label="CIT Solar"><span class="logoMark">CIT</span><span>Solar</span></div>
          <div class="heroMeta">
            <div class="pill">${mod.label}</div>
            <div class="pill">${mod.duration}</div>
          </div>
        </div>
        <div class="heroText">
          <div class="eyebrow">${esc(s.title)}</div>
          <h1 class="headline ${headClass(s.headline)}">${esc(s.headline)}</h1>
          <p class="subhead">${esc(s.purpose)}</p>
        </div>
      </section>
      <section class="body">
        <div class="left">
          <div class="sectionTitle"><span class="box">01</span> Objetivo</div>
          <p class="objective">${esc(s.purpose)}</p>
          <div class="sectionTitle"><span class="box">02</span> Contenido principal</div>
          <div class="bulletGrid ${cols2}">${bullets}</div>
        </div>
        <aside class="right"><div class="rightStack">${cards}</div></aside>
      </section>`;
    }

    function renderModuleTabs() {
      const moduleButtons = Object.entries(modules).map(([id, mod]) => {
        const count = slides.filter(s => String(s.module) === id).length;
        const active = activeModuleFilter === id ? 'active' : '';
        return `<button class="moduleTab ${active}" type="button" data-module="${id}">${esc(mod.label.replace('Módulo ', 'M'))}<br><span class="srOnly">${count} láminas</span></button>`;
      }).join('');
      moduleTabs.innerHTML = `<button class="moduleTab ${activeModuleFilter === 'all' ? 'active' : ''}" type="button" data-module="all">Todo</button>${moduleButtons}`;
    }

    function renderOverviewList() {
      renderModuleTabs();
      const visibleSlides = activeModuleFilter === 'all'
        ? slides
        : slides.filter(s => String(s.module) === activeModuleFilter);
      overviewList.innerHTML = visibleSlides.map(s => {
        const index = slides.findIndex(item => item.id === s.id);
        const mod = modules[s.module] || {};
        return `
          <button class="slideJump ${index === current ? 'active' : ''}" type="button" data-slide="${index}">
            <span class="slideNumber">${String(index + 1).padStart(2, '0')}</span>
            <span>
              <strong>${esc(s.headline)}</strong>
              <span>${esc(mod.label || 'Módulo')} · ${esc(s.title)}</span>
            </span>
          </button>`;
      }).join('');
    }

    function fitSlide() {
      slideEl.classList.remove('overflowTight', 'overflowTighter');
      requestAnimationFrame(() => {
        if (slideEl.scrollHeight > slideEl.clientHeight + 2 || slideEl.scrollWidth > slideEl.clientWidth + 2) {
          slideEl.classList.add('overflowTight');
        }
        requestAnimationFrame(() => {
          if (slideEl.scrollHeight > slideEl.clientHeight + 2 || slideEl.scrollWidth > slideEl.clientWidth + 2) {
            slideEl.classList.add('overflowTighter');
          }
        });
      });
    }

    function setOverview(open) {
      if (open) {
        document.body.classList.remove('toolkitOpen');
        toolkitPanel.setAttribute('aria-hidden', 'true');
      }
      document.body.classList.toggle('overviewOpen', open);
      overviewPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) renderOverviewList();
    }

    function suggestedTool() {
      const mod = slides[current]?.module;
      if (mod === 1) return 'glosario';
      if (mod === 2) return 'recibo';
      if (mod === 3) return 'matriz';
      if (mod === 4) return current >= 76 ? 'rubrica' : 'guiones';
      return 'caso';
    }

    function renderToolkitTabs() {
      toolkitTabs.innerHTML = Object.entries(toolkitSections).map(([key, tool]) => `
        <button class="toolkitTab ${key === activeTool ? 'active' : ''}" type="button" data-tool="${key}">
          ${esc(tool.label)}
        </button>`).join('');
    }

    function renderToolkit() {
      if (!toolkitSections[activeTool]) activeTool = 'caso';
      const tool = toolkitSections[activeTool];
      renderToolkitTabs();
      toolkitContent.innerHTML = `
        <div class="toolBlock wide">
          <h4>${esc(tool.module)} · ${esc(tool.label)}</h4>
          <p>Herramienta de apoyo para convertir la clase en práctica guiada.</p>
        </div>
        ${tool.html || ''}`;
    }

    function setToolkit(open, tool = null) {
      if (open) {
        document.body.classList.remove('overviewOpen');
        overviewPanel.setAttribute('aria-hidden', 'true');
        activeTool = tool || suggestedTool();
      }
      document.body.classList.toggle('toolkitOpen', open);
      toolkitPanel.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) renderToolkit();
    }

    function render() {
      const s = slides[current];
      const mod = modules[s.module] || {label:'Módulo', title:'Curso', theme:'m1', duration:''};
      const isCover = (s.title || '').toLowerCase().includes('portada del módulo');
      slideEl.className = `slide ${mod.theme} ${isCover ? 'cover' : densityClass(s)}`;
      slideEl.innerHTML = isCover ? renderCover(s, mod) : renderStandard(s, mod);
      counterEl.textContent = `${current + 1} / ${slides.length}`;
      progressFill.style.width = `${((current + 1) / slides.length) * 100}%`;
      prevButton.disabled = current === 0;
      nextButton.disabled = current === slides.length - 1;
      moduleIndicator.innerHTML = `<span>${esc(mod.label)} · ${current + 1} / ${slides.length}</span><strong>${esc(mod.title)}</strong>`;
      renderOverviewList();
      fitSlide();
      const url = new URL(window.location.href);
      url.searchParams.set('slide', String(current + 1));
      history.replaceState(null, '', url);
    }

    function next() { if (current < slides.length - 1) { current++; render(); } }
    function prev() { if (current > 0) { current--; render(); } }

    nextZone.addEventListener('click', next);
    prevZone.addEventListener('click', prev);
    nextButton.addEventListener('click', next);
    prevButton.addEventListener('click', prev);
    overviewButton.addEventListener('click', () => setOverview(true));
    toolkitButton.addEventListener('click', () => setToolkit(true));
    closeOverview.addEventListener('click', () => setOverview(false));
    closeToolkit.addEventListener('click', () => setToolkit(false));
    scrim.addEventListener('click', () => { setOverview(false); setToolkit(false); });
    moduleTabs.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-module]');
      if (!button) return;
      activeModuleFilter = button.dataset.module;
      renderOverviewList();
    });
    overviewList.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-slide]');
      if (!button) return;
      current = Number(button.dataset.slide);
      setOverview(false);
      render();
    });
    toolkitTabs.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-tool]');
      if (!button) return;
      activeTool = button.dataset.tool;
      renderToolkit();
    });
    slideEl.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-tool]');
      if (!button) return;
      setToolkit(true, button.dataset.tool);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setOverview(false); setToolkit(false); }
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); next(); }
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
      if (e.key === 'Home') { current = 0; render(); }
      if (e.key === 'End') { current = slides.length - 1; render(); }
    });
    let touchStartX = null;
    document.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].screenX; });
    document.addEventListener('touchend', e => {
      if (touchStartX === null) return;
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 70) { dx < 0 ? next() : prev(); }
      touchStartX = null;
    });
    render();

}).catch(error => {
  console.error(error);
  document.body.innerHTML = '<div style="min-height:100vh;display:grid;place-items:center;background:#101828;color:#fff;font:600 18px system-ui;padding:24px;text-align:center">No se pudo cargar el curso. Actualiza la página e inténtalo de nuevo.</div>';
});
