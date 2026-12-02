/* Share the panel's live operation data with both escalation views. */
(() => {
  'use strict';
  const routes = [
    { page: 'escalada', dataset: 'GATTO', button: document.querySelector('[data-page="escalada"]'), frame: document.getElementById('escaladaFrame'), loading: document.getElementById('escaladaLoading'), payload: null, dataSent: false, pending: false },
    { page: 'escaladaGio', dataset: 'GIO', button: document.querySelector('[data-page="escaladaGio"]'), frame: document.getElementById('escaladaGioFrame'), loading: document.getElementById('escaladaGioLoading'), payload: null, dataSent: false, pending: false }
  ];
  const allowed = () => {
    const user = window.PuloAccess?.getUser();
    return !!user && (user.role !== 'ALUNO' || (user.permissions || []).includes('calibragem'));
  };
  function getPayload(route) {
    const getter = route.dataset === 'GIO' ? 'getGioData' : 'getGattoData';
    return window.PuloEscaladaData?.[getter]?.() || null;
  }
  function deliver(route) {
    if (route.dataSent || !route.frame.contentWindow) return;
    const payload = route.payload || getPayload(route);
    if (!payload?.operations?.length) {
      route.pending = true;
      route.loading.hidden = false;
      route.loading.textContent = 'Aguardando os dados ' + route.dataset + ' do painel…';
      return;
    }
    route.payload = payload;
    route.pending = false;
    route.dataSent = true;
    route.frame.contentWindow.postMessage({ type: 'pulo:escalada:data', dataset: route.dataset, payload }, location.origin);
  }
  function activate(route) {
    if (!allowed() || route.frame.getAttribute('src')) return;
    route.payload = getPayload(route);
    route.dataSent = false;
    route.pending = false;
    route.loading.hidden = false;
    route.loading.textContent = 'Carregando a base ' + route.dataset + ' para o laboratório…';
    if (!route.payload?.operations?.length) {
      route.pending = true;
      route.loading.textContent = 'Aguardando os dados ' + route.dataset + ' do painel…';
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
    const route = routes.find(item => item.frame.contentWindow === event.source) || routes.find(item => item.dataset === String(event.data?.setup || '').toUpperCase());
    if (!route) return;
    if (event.data?.type === 'pulo:escalada:ready') {
      deliver(route);
    } else if (event.data?.type === 'pulo:escalada:loaded') {
      route.loading.hidden = true;
      route.loading.textContent = 'Carregando a base ' + route.dataset + ' para o laboratório…';
    }
  });
  window.addEventListener('pulo:panel-data-ready', () => {
    routes.filter(route => route.pending).forEach(route => {
      route.payload = getPayload(route);
      if (!route.frame.getAttribute('src')) {
        if (route.payload?.operations?.length) {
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