/* Pass the live GIO payload to the same-origin escalation iframe. */
(() => {
  'use strict';
  const routes = [
    { page: 'escalada', dataset: 'gatto', button: document.querySelector('[data-page="escalada"]'), frame: document.getElementById('escaladaFrame'), loading: document.getElementById('escaladaLoading'), dataSent: false, payload: null },
    { page: 'escaladaGio', dataset: 'gio', button: document.querySelector('[data-page="escaladaGio"]'), frame: document.getElementById('escaladaGioFrame'), loading: document.getElementById('escaladaGioLoading'), dataSent: false, payload: null }
  ];
  const allowed = () => {
    const user = window.PuloAccess?.getUser();
    return !!user && (user.role !== 'ALUNO' || (user.permissions || []).includes('calibragem'));
  };
  function sendGioData(route) {
    if (route.dataset !== 'gio' || route.dataSent || !route.frame.contentWindow) return;
    const payload = route.payload || window.PuloEscaladaData?.getGioData?.();
    if (!payload?.operations?.length) {
      route.loading.hidden = false;
      route.loading.textContent = 'Aguardando os dados GIO do painel…';
      return;
    }
    route.payload = payload;
    route.dataSent = true;
    route.frame.contentWindow.postMessage({ type: 'pulo:escalada:gio-data', payload }, location.origin);
  }
  function activate(route) {
    if (!allowed() || route.frame.getAttribute('src')) return;
    if (route.dataset === 'gio') {
      route.payload = window.PuloEscaladaData?.getGioData?.() || null;
      if (!route.payload?.operations?.length) {
        const notice = document.getElementById('notice');
        notice.textContent = 'A base GIO ainda não entregou operações com EXECUTADO PROTEGENDO numérico.';
        notice.classList.add('visible');
        return;
      }
      route.dataSent = false;
    }
    route.loading.hidden = false;
    route.frame.src = route.frame.dataset.src;
  }
  routes.forEach(route => {
    route.frame.addEventListener('load', () => {
      if (route.dataset === 'gio') sendGioData(route);
      else route.loading.hidden = true;
    });
    route.button.addEventListener('click', () => activate(route));
  });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin) return;
    const route = routes.find(item => item.frame.contentWindow === event.source);
    if (!route) return;
    if (event.data?.type === 'pulo:escalada:ready' && route.dataset === 'gio') {
      sendGioData(route);
    } else if (event.data?.type === 'pulo:escalada:loaded') {
      route.loading.hidden = true;
      route.loading.textContent = 'Carregando a base GIO para o laboratório…';
    }
  });
  document.addEventListener('pulo:session', () => {
    if (!allowed()) {
      routes.forEach(route => {
        route.frame.removeAttribute('src');
        route.loading.hidden = true;
        route.dataSent = false;
        route.payload = null;
      });
      return;
    }
    const page = new URLSearchParams(location.search).get('page');
    const route = routes.find(item => item.page === page);
    if (route) route.button.click();
  });
})();