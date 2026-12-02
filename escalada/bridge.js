/* Share live operation data with GATTO, GIO and the quick comparison view. */
(() => {
  'use strict';
  const routes = [
    { page: 'escalada', dataset: 'GATTO', button: document.querySelector('[data-page="escalada"]'), frame: document.getElementById('escaladaFrame'), loading: document.getElementById('escaladaLoading'), payload: null, dataSent: false, pending: false, pendingNavigation: null },
    { page: 'escaladaGio', dataset: 'GIO', button: document.querySelector('[data-page="escaladaGio"]'), frame: document.getElementById('escaladaGioFrame'), loading: document.getElementById('escaladaGioLoading'), payload: null, dataSent: false, pending: false, pendingNavigation: null },
    { page: 'escaladaCompare', dataset: 'COMPARATIVO', label: 'comparación rápida', button: document.querySelector('[data-page="escaladaCompare"]'), frame: document.getElementById('escaladaCompareFrame'), loading: document.getElementById('escaladaCompareLoading'), payload: null, dataSent: false, pending: false, pendingNavigation: null }
  ];
  const allowed = () => {
    const user = window.PuloAccess?.getUser();
    return !!user && (user.role !== 'ALUNO' || (user.permissions || []).includes('calibragem'));
  };
  function getPayload(route) {
    if (route.dataset === 'COMPARATIVO') {
      const gatto = window.PuloEscaladaData?.getGattoData?.() || null;
      const gio = window.PuloEscaladaData?.getGioData?.() || null;
      return gatto && gio ? { generatedAt: gatto.generatedAt || gio.generatedAt, gatto, gio } : null;
    }
    const getter = route.dataset === 'GIO' ? 'getGioData' : 'getGattoData';
    return window.PuloEscaladaData?.[getter]?.() || null;
  }
  function hasOperations(route, payload) {
    return route.dataset === 'COMPARATIVO'
      ? !!payload?.gatto?.operations?.length && !!payload?.gio?.operations?.length
      : !!payload?.operations?.length;
  }
  function deliver(route) {
    if (route.dataSent || !route.frame.contentWindow) return;
    const payload = route.payload || getPayload(route);
    if (!hasOperations(route, payload)) {
      route.pending = true;
      route.loading.hidden = false;
      route.loading.textContent = 'Aguardando os dados ' + (route.label || route.dataset) + ' do painel…';
      return;
    }
    route.payload = payload;
    route.pending = false;
    route.dataSent = true;
    route.frame.contentWindow.postMessage(route.dataset === 'COMPARATIVO' ? { type: 'pulo:escalada:quick-data', payload } : { type: 'pulo:escalada:data', dataset: route.dataset, payload }, location.origin);
  }
  function activate(route) {
    if (!allowed() || route.frame.getAttribute('src')) return;
    route.payload = getPayload(route);
    route.dataSent = false;
    route.pending = false;
    route.loading.hidden = false;
    route.loading.textContent = 'Cargando ' + (route.label || ('la base ' + route.dataset)) + ' para el laboratorio…';
    if (!hasOperations(route, route.payload)) {
      route.pending = true;
      route.loading.textContent = 'Esperando los datos de ' + (route.label || route.dataset) + ' del panel…';
      return;
    }
    route.frame.src = route.frame.dataset.src;
  }
  routes.forEach(route => {
    route.frame.addEventListener('load', () => deliver(route));
    route.button.addEventListener('click', () => activate(route));
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin) return;
    if (event.data?.type === 'pulo:escalada:quick-navigate') {
      const source = routes.find(item => item.frame.contentWindow === event.source);
      if (source?.dataset !== 'COMPARATIVO') return;
      const target = routes.find(item => item.dataset === String(event.data.setup || '').toUpperCase());
      const page = Number(event.data.page);
      if (!target || ![1, 2].includes(page)) return;
      target.pendingNavigation = page;
      target.button.click();
      if (target.dataSent) {
        target.frame.contentWindow.postMessage({ type: 'pulo:escalada:navigate', page }, location.origin);
        target.pendingNavigation = null;
      }
      return;
    }
    const route = routes.find(item => item.frame.contentWindow === event.source) || routes.find(item => item.dataset === String(event.data?.setup || '').toUpperCase());
    if (!route) return;
    if (event.data?.type === 'pulo:escalada:ready' || event.data?.type === 'pulo:escalada:quick-ready') {
      deliver(route);
    } else if (event.data?.type === 'pulo:escalada:loaded' || event.data?.type === 'pulo:escalada:quick-loaded') {
      route.loading.hidden = true;
      route.loading.textContent = 'Cargando ' + (route.label || ('la base ' + route.dataset)) + ' para el laboratorio…';
      if (route.pendingNavigation !== null) {
        route.frame.contentWindow.postMessage({ type: 'pulo:escalada:navigate', page: route.pendingNavigation }, location.origin);
        route.pendingNavigation = null;
      }
    }
  });
  window.addEventListener('pulo:panel-data-ready', () => {
    routes.filter(route => route.pending).forEach(route => {
      route.payload = getPayload(route);
      if (!route.frame.getAttribute('src')) {
        if (hasOperations(route, route.payload)) {
          route.pending = false;
          route.frame.src = route.frame.dataset.src;
        } else deliver(route);
      } else deliver(route);
    });
  });
  document.addEventListener('pulo:session', () => {
    if (!allowed()) {
      routes.forEach(route => {
        route.frame.removeAttribute('src');
        route.loading.hidden = true;
        route.payload = null;
        route.dataSent = false;
        route.pending = false;
      });
      return;
    }
    const page = new URLSearchParams(location.search).get('page');
    const route = routes.find(item => item.page === page);
    if (route) route.button.click();
  });
})();