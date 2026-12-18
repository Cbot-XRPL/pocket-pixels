// Studio switcher: a slim bar above every site build to flip between them.
// Development chrome only; the sites themselves never reference each other.
(function () {
  if (document.getElementById("studio-switch")) return;
  var m = location.pathname.match(/^(.*?\/)(pixels|atelier|punks)(\/|$)/);
  var root = m ? m[1] : "/", cur = m ? m[2] : "";
  var sites = [["pixels", "Pocket Pixels"], ["atelier", "Atelier"], ["punks", "Xahau Punks"]];
  var css = "#studio-switch{position:relative;z-index:100;display:flex;align-items:stretch;gap:4px;min-height:44px;padding:0 12px;background:#050506;border-bottom:1px solid #1d1f24;font:500 12px/1 Inter,ui-sans-serif,system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;overflow-x:auto;scrollbar-width:none}"
    + "#studio-switch::-webkit-scrollbar{display:none}"
    + "#studio-switch .ss-l{color:#7d828c;padding:0 8px 0 4px;white-space:nowrap;display:flex;align-items:center}"
    + "#studio-switch a{color:#b8bdc6;text-decoration:none;padding:0 12px;min-height:44px;display:inline-flex;align-items:center;white-space:nowrap}"
    + "#studio-switch a:hover{color:#fff}"
    + "#studio-switch a[aria-current=page]{color:#fff;box-shadow:inset 0 -2px 0 #e9ecef}"
    + "@media (max-width:539px){#studio-switch{padding:0 12px;gap:0}#studio-switch .ss-l{display:none}#studio-switch a{padding:0 6px;flex:1 1 auto;justify-content:center;font-size:12px;letter-spacing:.02em}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var bar = document.createElement("nav"); bar.id = "studio-switch"; bar.setAttribute("aria-label", "Site builds");
  var lab = document.createElement("span"); lab.className = "ss-l"; lab.textContent = "Studio"; bar.appendChild(lab);
  sites.forEach(function (s) {
    var a = document.createElement("a"); a.href = root + s[0] + "/"; var t = document.createElement("span"); t.textContent = s[1]; a.appendChild(t);
    if (s[0] === cur) a.setAttribute("aria-current", "page");
    bar.appendChild(a);
  });
  document.body.insertBefore(bar, document.body.firstChild);
})();
