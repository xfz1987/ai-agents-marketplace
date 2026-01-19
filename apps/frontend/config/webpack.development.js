const { join } = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ReactRefreshWebpackPlugin = require('@pmmmwh/react-refresh-webpack-plugin');
const WebpackBar = require('webpackbar');
const FriendlyErrorsWebpackPlugin = require('@soda/friendly-errors-webpack-plugin');
const notifier = require('node-notifier');

const port = 3000;

module.exports = {
  devtool: 'eval-cheap-module-source-map',
  output: {
    publicPath: '/',
    filename: 'scripts/[name].bundle.js',
    assetModuleFilename: 'images/[name].[ext]',
    clean: true,
  },
  devServer: {
    historyApiFallback: true, // 解决history路由404问题
    static: {
      directory: join(__dirname, '../dist'), // 托管静态资源dist文件夹
    },
    hot: true,
    port: port,
    open: false,
    compress: false, // gzip压缩,开发环境不开启,提升热更新速度
    headers: { 'Access-Control-Allow-Origin': '*' },
    client: {
      logging: "none", // 禁用客户端日志
      overlay: {
        errors: true,
        warnings: false,
      },
    },
  },
  stats: 'errors-only',
  plugins: [
    new WebpackBar({
      color: '#85d', // 默认green，进度条颜色支持HEX
      basic: false, // 默认true，启用一个简单的日志报告器
      profile: false, // 默认false，启用探查器。
    }),
    new ReactRefreshWebpackPlugin(), // 添加热更新插件
    new HtmlWebpackPlugin({
      title: '开发环境',
      filename: 'index.html',
      // favicon: join(__dirname, '../public/favicon.ico'),
      favicon: './public/favicon.ico',
      template: join(__dirname, '../src/index.dev.html'),
    }),
    // new WebpackBuildNotifierPlugin({
    //   title: '💿  Dvelopment Notification',
    //   logo,
    //   suppressSuccess: true,
    // }),
    new FriendlyErrorsWebpackPlugin({
      compilationSuccessInfo: {
        messages: ['You application is running here http://localhost:' + port],
        notes: ['💊 构建信息请及时关注窗口右上角'],
      },
      onErrors: function (severity, errors) {
        if (severity !== 'error') {
          return;
        }
        const error = errors[0];
        console.log(error);
        notifier.notify({
          title: '👒 Webpack Build Error',
          message: severity + ': ' + error.name,
          subtitle: error.file || '',
          icon: join(__dirname, 'icon.png'),
        });
      },
      clearConsole: true,
    }),
  ],
  // optimization: {
  //   runtimeChunk: 'single',
  // },
};
