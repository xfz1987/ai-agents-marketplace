const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const ImageMinimizerPlugin = require('image-minimizer-webpack-plugin');
// const CompressionPlugin = require('compression-webpack-plugin');
// const { GenerateSW } = require('workbox-webpack-plugin');
// const ScriptExtHtmlWebpackPlugin = require('script-ext-html-webpack-plugin');
// const { WebpackManifestPlugin } = require('webpack-manifest-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const { resolve, join } = require('path');

module.exports = {
  devtool: 'source-map',
  output: {
    path: join(__dirname, '../dist'),
    publicPath: '/',
    filename: 'scripts/[name].[contenthash:5].bundle.js',
    assetModuleFilename: 'images/[name].[contenthash:5][ext]',
  },
  performance: {
    maxAssetSize: 120000, // 最大资源大小120KB
    maxEntrypointSize: 250000, // 最大入口资源大小120KB
    hints: 'warning', // 超出限制时只给出警告
  },
  optimization: {
    minimize: true,
    minimizer: [
      new CssMinimizerPlugin({
        parallel: true,
      }),
      new ImageMinimizerPlugin({
        test: /.(jpe?g|png|gif|webp|avif)$/i,
        minimizer: {
          implementation: ImageMinimizerPlugin.sharpMinify,
          options: {
            encodeOptions: {
              jpeg: { quality: 75, progressive: true },
              png: { quality: 75, compressionLevel: 9 },
              gif: { interlaced: true },
              webp: { quality: 75 },
              avif: { quality: 50 },
            },
          },
        },
        generator: [
          {
            preset: 'webp',
            implementation: ImageMinimizerPlugin.sharpGenerate,
            filename: 'images/[name].[contenthash:5][ext]',
            options: {
              encodeOptions: {
                webp: { quality: 75 },
              },
            },
          },
          {
            preset: 'avif',
            implementation: ImageMinimizerPlugin.sharpGenerate,
            filename: 'images/[name].[contenthash:5][ext]',
            options: {
              encodeOptions: {
                avif: { quality: 50 },
              },
            },
          },
        ],
      }),
      new TerserPlugin({
        parallel: true,
      }),
    ],
  },
  externals: {
    react: 'React',
    'react-dom': 'ReactDOM',
    'react-dom/client': 'ReactDOM',
    '@remix-run/router': 'RemixRouter',
    'react-router': 'ReactRouter',
    'react-router-dom': 'ReactRouterDOM',
  },
  plugins: [
    new CleanWebpackPlugin(),
    new HtmlWebpackPlugin({
      title: 'spa-web3',
      filename: 'index.html',
      template: resolve(__dirname, '../src/index.prod.html'),
      inlineSource: 'runtime.js',
      favicon: './public/favicon.ico',
      inject: 'body',
      minify: {
        removeComments: true,
        collapseWhitespace: true,
        removeRedundantAttributes: true,
        useShortDoctype: true,
        removeEmptyAttributes: true,
        removeStyleLinkTypeAttributes: true,
        keepClosingSlash: true,
        minifyJS: true,
        minifyCSS: true,
        minifyURLs: true,
      },
    }),
  ],
};
