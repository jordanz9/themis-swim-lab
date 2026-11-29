(function () {
  'use strict';
  var C = window.Capacitor, native = false;
  try { native = !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) {}

  // Offline cache for the installed web app. Inside the Capacitor app the files are already on the device.
  if (!native && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  if (native) {
    document.documentElement.classList.add('native');
    // Android hardware back: leave a section first, leave the app from the day view.
    var onBack = function () { var h = (location.hash || '').replace('#', ''); if (h && h !== 'day') location.hash = 'day'; else { try { C.Plugins.App.exitApp(); } catch (e) { try { C.nativePromise('App', 'exitApp', {}); } catch (x) {} } } };
    try {
      if (C.Plugins && C.Plugins.App && C.Plugins.App.addListener) C.Plugins.App.addListener('backButton', onBack);
      else if (typeof C.addListener === 'function') C.addListener('App', 'backButton', onBack);
    } catch (e) {}
  }
})();
