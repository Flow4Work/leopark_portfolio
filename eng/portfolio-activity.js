(function () {
  if (window.__portfolioActivityRequested) return;
  window.__portfolioActivityRequested = true;
  var script = document.createElement('script');
  script.src = '/portfolio-activity.js';
  script.defer = true;
  document.head.append(script);
})();
