const path = require('path');
const fs = require('fs');

// Resolve the real path of the current file
const realPath = fs.realpathSync(__dirname);

const defaultConfig = require(
  require.resolve('@wordpress/scripts/config/webpack.config', {
    paths: [realPath],
  })
);

const { CleanWebpackPlugin } = require('clean-webpack-plugin');

const GEMCRM_VERSION = '0.0.2';

module.exports = {
  ...defaultConfig,
  entry: {
    backend: path.resolve(__dirname, 'dev_gemcrm/backend.js'),
  },
  output: {
    filename: `[name].${GEMCRM_VERSION}.js`,
    path: path.resolve(__dirname, 'assets/build'),
  },
  plugins: [...defaultConfig.plugins, new CleanWebpackPlugin()],
  resolve: {
    alias: {
      ...defaultConfig.resolve.alias,
      '@Components': path.resolve(__dirname, 'dev_gemcrm/components/'),
      '@Containers': path.resolve(__dirname, 'dev_gemcrm/containers/'),
      '@Hooks': path.resolve(__dirname, 'dev_gemcrm/hooks/'),
      '@Redux': path.resolve(__dirname, 'dev_gemcrm/redux/'),
      '@Utils': path.resolve(__dirname, 'dev_gemcrm/utils/'),
    },
  },
};
