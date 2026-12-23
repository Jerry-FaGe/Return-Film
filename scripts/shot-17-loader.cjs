// Only bundle the offline artwork. Leave review controls and scripts behind.
const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
module.exports = function (html) {
  const asset = (file) => {
    const path = resolve(this.context, file);
    this.addDependency(path);
    return readFileSync(path, 'utf8');
  };
  const css =
    asset(html.match(/<link rel="stylesheet" href="([^"]+)"/)[1]) +
    (html.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '');
  const body = html
    .split('<body>')[1]
    .split('<script')[0]
    .replaceAll(
      './bing-logo.svg',
      html.includes('./bing-logo.svg')
        ? 'data:image/svg+xml,' + encodeURIComponent(asset('bing-logo.svg'))
        : '',
    )
    .replace(/src="(?:\.\.\/)+public\//g, 'data-public="');
  return 'export default ' + JSON.stringify({ css, body }) + ';';
};
