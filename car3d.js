(() => {
  const host = document.getElementById('car3d');
  const model = document.getElementById('car3dModel');
  if (!host || !model) return;

  host.dataset.modelLoaded = 'false';
  host.dataset.modelStatus = 'loading';

  const markLoaded = () => {
    host.dataset.modelLoaded = 'true';
    host.dataset.modelStatus = 'ready';
    host.dataset.modelName = 'sport-sedan';
    host.classList.add('is-loaded');
  };

  const markError = event => {
    const detail = event?.detail?.type || event?.message || 'Model load failed';
    host.dataset.modelLoaded = 'false';
    host.dataset.modelStatus = 'error';
    host.dataset.modelError = String(detail);
    host.classList.add('car3d-fallback');
    console.error('SOBRDETAILING model-viewer error:', detail);
  };

  model.addEventListener('load', markLoaded);
  model.addEventListener('error', markError);

  if (model.loaded) markLoaded();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    model.removeAttribute('auto-rotate');
  }
})();
