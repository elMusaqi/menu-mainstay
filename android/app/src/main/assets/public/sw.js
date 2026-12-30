/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-b1bafff1'], (function (workbox) { 'use strict';

  importScripts("/sw-custom.js");
  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "index.html",
    "revision": "607e39e889d7b03bdda67a09ac1a58fd"
  }, {
    "url": "assets/index-CfoM8qRD.js",
    "revision": null
  }, {
    "url": "assets/vite-preload-D7HrI6pR.js",
    "revision": null
  }, {
    "url": "assets/workbox-window.prod.es5-BqEJf4Xk.js",
    "revision": null
  }, {
    "url": "vendor/tailwindcss.js",
    "revision": "7a614b9a197e532c00d09a23b0996b5f"
  }, {
    "url": "vendor/html2canvas.min.js",
    "revision": "d7530aa0b7587e627484c49fdf8f13f2"
  }, {
    "url": "fontawesome/css/all.min.css",
    "revision": "42676d44cf5ec5b916ec6e09ae313734"
  }, {
    "url": "fontawesome/webfonts/fa-v4compatibility.woff2",
    "revision": "d3e53bb1cfeee2c6a65a3c16a4e4f97f"
  }, {
    "url": "fontawesome/webfonts/fa-solid-900.woff2",
    "revision": "bd30bbc09dfe30793a8cddc44eed6195"
  }, {
    "url": "fontawesome/webfonts/fa-regular-400.woff2",
    "revision": "0e488cdc381f744ea2d1f867623bbb68"
  }, {
    "url": "fontawesome/webfonts/fa-brands-400.woff2",
    "revision": "6ec5376d46cdaf5528db98a01e8ebf25"
  }, {
    "url": "manifest.json",
    "revision": "3555a5d05a16cfc99ae22224a5f694b4"
  }, {
    "url": "sw-custom.js",
    "revision": "e6c5e22bf0198f3ee4460bda8cb68598"
  }, {
    "url": "logo-192.png",
    "revision": "328a84b2d7e5a658b5fad26efa347170"
  }, {
    "url": "logo-512.png",
    "revision": "8bb2a52d0c1a7536cefca6972adc666b"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "da6a4d5380d801a5cf12730a9ec83452"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "b5b7f9ac5e66b086f60d34e37ee7bba0"
  }, {
    "url": "banner2-mainstay.png",
    "revision": "60d58e5ad096d3ea0668532c71b0e031"
  }, {
    "url": "banner-mainstay.png",
    "revision": "6e8a3e738bd1d939b52fa1550939bbc1"
  }, {
    "url": "qris-mainstay.png",
    "revision": "43ec8561b5b36c0c99850bcfaabc7562"
  }, {
    "url": "notif-mainstay.mp3",
    "revision": "dd17d701afeae952f37d4abe88c8e3a0"
  }, {
    "url": "mainstay-drink.mp3",
    "revision": "3c5ff8b29e6e60acb9b47ceac01dca24"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/api\//, /^\/__\//, /^\/assets\//]
  }));
  workbox.registerRoute(({
    url
  }) => /\/assets\/(vendor-jspdf|vendor-qr-scanner|vendor-d3|vendor-qrcode|core-workspace|core-qr-meja|core-charts|core-pdf-export|core-analytics|html2canvas|purify|index\.es)-.*\.js$/i.test(url.pathname), new workbox.CacheFirst({
    "cacheName": "mainstay-pos-lazy-chunks-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 30,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(({
    url
  }) => url.hostname.includes("cdn.tailwindcss.com") || url.hostname.includes("cdnjs.cloudflare.com") || url.hostname.includes("d3js.org") || url.hostname.includes("fonts.googleapis.com") || url.hostname.includes("fonts.gstatic.com") || url.hostname.includes("gstatic.com") && !url.pathname.includes("/firebasejs/"), new workbox.StaleWhileRevalidate({
    "cacheName": "mainstay-pos-cdn-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 80,
      maxAgeSeconds: 2592000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(({
    url
  }) => url.pathname.endsWith(".mp3"), new workbox.CacheFirst({
    "cacheName": "mainstay-pos-audio-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 2592000
    })]
  }), 'GET');

}));
