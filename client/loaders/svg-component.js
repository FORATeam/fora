const { transform } = require('@svgr/core');
const jsx = require('@svgr/plugin-jsx');

// Same transform as vite-plugin-svgr in the unit tests. It skips SVGO, so the SVG markup is kept as written.
module.exports = function svgComponentLoader(source) {
  const callback = this.async();
  transform(
    source,
    { plugins: [jsx.default ?? jsx], jsxRuntime: 'automatic' },
    { filePath: this.resourcePath, caller: { name: 'svg-component-loader' } },
  ).then((code) => callback(null, code), callback);
};
