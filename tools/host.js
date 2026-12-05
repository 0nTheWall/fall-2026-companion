// The artifact host wraps whatever index.html you publish: it serves SKELETON + your file + SUFFIX.
// A copy read back from the artifact therefore has both; strip them before splitting or comparing.
const SKELETON = '<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}</style></head><body>\n';
const SUFFIX = '\n</body></html>';
function unwrap(html) {
  if (html.startsWith(SKELETON)) html = html.slice(SKELETON.length);
  else if (/^<!doctype html><html><head><meta charset=utf8>/.test(html)) throw new Error('host skeleton changed: update tools/host.js');
  if (html.endsWith(SUFFIX)) html = html.slice(0, -SUFFIX.length);
  return html;
}
const wrap = html => SKELETON + html + SUFFIX;
module.exports = { SKELETON, SUFFIX, unwrap, wrap };
