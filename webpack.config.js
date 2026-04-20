const path = require('path');

module.exports = {
  resolve: {
    alias: {
      '@config': path.resolve(__dirname, 'src/config/')
    },
    extensions: ['.js', '.jsx', '.json']
  },
  module: {
    rules: [
      {
        test: /\.svg$/,
        use: ['@svgr/webpack'],
      },
    ],
  },
};
