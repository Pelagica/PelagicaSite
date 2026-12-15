(function(){
  var el = document.getElementById('chlmap');
  if (!el) return;
  var CHL_DATE = el.getAttribute('data-chl-date');
  var GIBS = 'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/';
  var started = false;
  function iso(daysAgo){ return new Date(Date.now() - daysAgo * 86400000).toISOString().slice(0, 10); }

  function start(){
    if (started) return; started = true;
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    css.crossOrigin = '';
    document.head.appendChild(css);
    var s = document.createElement('script');
    s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    s.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    s.crossOrigin = '';
    s.onload = build;
    document.head.appendChild(s);
  }

  function build(){
    var map = L.map('chlmap', {center:[37.45,-122.55], zoom:8, scrollWheelZoom:false});
    L.tileLayer(GIBS + 'BlueMarble_ShadedRelief_Bathymetry/default/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg',
      {maxNativeZoom:8, maxZoom:12, attribution:'Imagery: NASA EOSDIS GIBS'}).addTo(map);

    // Daily chlorophyll from the sensors GIBS still updates (PACE OCI and the two current VIIRS),
    // for the last three days. Older days are drawn first so the newest clear pixel is on top;
    // clouds leave gaps. One pane carries the opacity, so overlapping days don't darken each other.
    // A data-chl-date attribute on #chlmap pins a single day instead.
    map.createPane('chl');
    map.getPane('chl').style.zIndex = 250;
    map.getPane('chl').style.opacity = 0.8;
    var days = CHL_DATE ? [CHL_DATE] : [iso(3), iso(2), iso(1)];
    var sensors = ['VIIRS_NOAA20_Chlorophyll_a', 'VIIRS_NOAA21_Chlorophyll_a', 'OCI_PACE_Chlorophyll_a'];
    var chl = L.layerGroup();
    days.forEach(function(day){
      sensors.forEach(function(ly){
        L.tileLayer(GIBS + ly + '/default/' + day + '/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png',
          {pane:'chl', maxNativeZoom:7, maxZoom:12}).addTo(chl);
      });
    });
    chl.addTo(map);
    var dl = document.getElementById('chl-dates');
    if (dl) dl.textContent = days.length > 1 ? days[0] + ' to ' + days[days.length - 1] : days[0];

    var ref = L.layerGroup();
    ['Reference_Features_15m','Reference_Labels_15m'].forEach(function(ly){
      L.tileLayer(GIBS + ly + '/default/default/GoogleMapsCompatible_Level13/{z}/{y}/{x}.png',
        {maxNativeZoom:13, maxZoom:12}).addTo(ref);
    });
    ref.addTo(map);

    var net = L.layerGroup();
    [[37.808,-122.418],[37.865,-122.49],[37.74,-122.51],[37.60,-122.49],[37.50,-122.5],[37.71,-122.2],[37.46,-122.43],[36.96,-122.02],[36.62,-121.9],[37.9,-122.43]].forEach(function(p){
      L.circleMarker(p, {radius:5, color:'#0a1a26', weight:1, fillColor:'#2f6bff', fillOpacity:0.95}).addTo(net).bindPopup('Illustrative station');
    });
    net.addTo(map);

    var cen = L.layerGroup();
    [[37.806,-122.465],[36.958,-122.017],[36.605,-121.888]].forEach(function(p){
      L.circleMarker(p, {radius:6, color:'#0a1a26', weight:1, fillColor:'#37a86b', fillOpacity:0.95}).addTo(cen).bindPopup('CeNCOOS station');
    });
    cen.addTo(map);

    var you = L.layerGroup();
    var ym = L.circleMarker([37.8005,-122.398], {radius:8, color:'#ffffff', weight:2, fillColor:'#2997ff', fillOpacity:1}).addTo(you);
    ym.bindPopup('<b>Pier 9, San Francisco</b><br>Example acquisition (illustrative)');
    you.addTo(map);

    function bind(id, layer){
      var c = document.getElementById(id);
      if (c) c.addEventListener('change', function(){ c.checked ? map.addLayer(layer) : map.removeLayer(layer); });
    }
    bind('lg-chl', chl); bind('lg-cen', cen); bind('lg-net', net); bind('lg-you', you);
    setTimeout(function(){ map.invalidateSize(); }, 300);
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { start(); io.disconnect(); } });
    }, {rootMargin:'250px'});
    io.observe(el);
  } else start();
})();
