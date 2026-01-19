const { resolve } = require('path');
const Dotenv = require('dotenv-webpack');
const merge = require('webpack-merge');
const argv = require('yargs-parser')(process.argv.slice(2));
const _mode = argv.mode || 'development';
const _mergeConfig = require(`./config/webpack.${_mode}.js`);
const _modeflag = _mode === 'production' ? true : false;
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
// 这个是全部内联css的插件
const HtmlInlineCssWebpackPlugin =
  require('html-inline-css-webpack-plugin').default;
// 这个是只内联关键css的插件
// const Critters = require('critters-webpack-plugin');
// const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

const webpackBaseConfig = {
  mode: _mode,
  entry: {
    main: resolve('src/index.tsx'),
  },
  output: {
    path: resolve(process.cwd(), 'dist'),
    assetModuleFilename: 'images/[hash][ext][query]',
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx)$/,
        // include: [resolve('src')],
        exclude: /(node_modules|bower_components)/,
        use: {
          loader: 'swc-loader',
        },
      },
      {
        test: /\.css$/,
        // include: [resolve(__dirname, 'src'), resolve(__dirname, 'node_modules')],
        include: [resolve('src')], //限制范围，提高打包速度
        exclude: /node_modules/,
        use: [
          // 此处将css提出来，是为了防止开发和线上css不一致，规避问题
          // postcss-loader -> css-loader -> mincss（从后往前流程）
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader',
            options: {
              importLoaders: 1,
              // modules: {
              //   localIdentName: '[path][name]__[local]--[hash:5]',
              // },
            },
          },
          'postcss-loader',
        ],
      },
      {
        test: /\.(png|jpg|jpeg|gif|svg)$/i,
        // image-minimizer-webpack-plugin 的 generator（WebP）：只对 resource 类型生效
        type: 'asset/resource',
        parser: {
          dataUrlCondition: {
            maxSize: 8 * 1024, // 8kb 以下内联
          },
        },
      },
      // {
      //   test: /\.(png|jpe?g|gif|svg)$/i, // 匹配图片文件
      //   type: "asset", // type选择asset
      //   parser: {
      //     dataUrlCondition: {
      //       maxSize: 20 * 1024, // 小于10kb转base64
      //     }
      //   },
      //   generator: {
      //     filename: 'static/images/[hash][ext][query]', // 文件输出目录和命名
      //   },
      // },
      // {
      //   test:/.(woff2?|eot|ttf|otf)$/, // 匹配字体图标文件
      //   type: "asset", // type选择asset
      //   parser: {
      //     dataUrlCondition: {
      //       maxSize: 10 * 1024, // 小于10kb转base64
      //     }
      //   },
      //   generator:{
      //     filename:'static/fonts/[hash][ext][query]', // 文件输出目录和命名
      //   },
      // },
      // {
      //   test:/.(mp4|webm|ogg|mp3|wav|flac|aac)$/, // 匹配媒体文件
      //   type: "asset", // type选择asset
      //   parser: {
      //     dataUrlCondition: {
      //       maxSize: 10 * 1024, // 小于10kb转base64
      //     }
      //   },
      //   generator:{
      //     filename:'static/media/[hash][ext][query]', // 文件输出目录和命名
      //   },
      // },
    ],
  },
  optimization: {
    // 分离运行时代码，提升业务包与三方包的长期缓存命中率
    runtimeChunk: {
      name: 'runtime',
    },
    //优先级：maxInitialRequests | maxAnsynChunks /  maxSize / minSize
    splitChunks: {
      chunks: 'all', // 对所有类型的 chunk 进行拆分，包括同步和异步，减少重复并提升缓存复用
      // 控制首屏请求数量，避免单包过大
      maxInitialRequests: 5, // 打包后的入口文件加载时，还能同时加载js文件的数量（包括入口文件），默认 4
      // name: true,
      // 放宽异步请求数量，避免被强制合并成大包
      maxAsyncRequests: 8, // 最大异步（按需）加载的包的最大个数，默认为 6，多于这个数的异步包，不会被拆包
      minRemainingSize: 20000, // 规定被提取的模块（压缩后）size最小值，单位为byte，默认值0，只有超过0才会被提取
      cacheGroups: {
        // 业务代码公共部分
        commons: {
          chunks: 'all',
          name: 'chunk-common',
          minChunks: 2,
          maxInitialRequests: 5,
          priority: 1,
          reuseExistingChunk: true,
          // enforce: true,
        },
        // 剩余 node_modules下的公共部分
        vendors: {
          name: 'chunk-vendors',
          test: /[\\/]node_modules[\\/]/,
          chunks: 'initial', // 提取同步加载和异步加载模块，如果xxx在项目中异步加载了，也同步加载了，那么xxx这个模块会被提取两次，分别打包到不同的文件中
          priority: 2,
          reuseExistingChunk: true,
          // enforce: true
        },
        libs: {
          name: 'chunk-market-libs',
          test: /[\\/]node_modules[\\/]@market.*\w/,
          chunks: 'all',
          priority: 3,
          reuseExistingChunk: true,
          // enforce: true
        },
        // UI 相关库，变更频率相对较低。
        components: {
          name: 'chunk-market-components',
          test: /([\\/]node_modules[\\/]@mui[\\/].+\w)|([\\/]node_modules[\\/]@market[\\/]components)/,
          chunks: 'all',
          priority: 4,
          reuseExistingChunk: true,
          // enforce: true
        },
        // ethers SDK单独打包
        ethersSDK: {
          name: 'chunk-ethers-sdk',
          test: /[\\/]node_modules[\\/](ethers*\w|@ethersproject*\w)/,
          // test: module =>
          //    module.resource &&
          //    /.js$/.test(module.resource) &&
          //    module.resource.includes(path.join(__dirname, '../node_modules/@pack
          chunks: 'all',
          priority: 5,
          reuseExistingChunk: true,
          enforce: true,
        },
        // react相关库单独打包（如果使用cdn，就没必要拆这个包了）
        // reactlibs: {
        //   name: "chunk-react-libs",
        //   test: /[\\/]node_modules[\\/](react|react-dom|scheduler|prop-types)/,
        //   chunks: "all",
        //   priority: 6,
        //   reuseExistingChunk: true,
        //   // enforce: true
        // },
      },
      minSize: {
        javascript: 20000,
        style: 20000,
      },
      maxSize: {
        javascript: 500000,
        style: 20000,
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve('src/'),
      '@routes': resolve('src/routes'),
      '@components': resolve('src/components'),
      '@hooks': resolve('src/hooks'),
      '@pages': resolve('src/pages'),
      '@assets': resolve('src/assets'),
      '@states': resolve('src/states'),
      '@service': resolve('src/service'),
      '@utils': resolve('src/utils'),
      '@lib': resolve('src/lib'),
      '@constants': resolve('src/constants'),
      '@connectors': resolve('src/connectors'),
      '@abis': resolve('src/abis'),
      '@types': resolve('src/types'),
    },
    // modules: ["node_modules", resolve("src")],
    extensions: ['.js', '.ts', '.tsx', '.jsx', '.css'],
    extensionAlias: {
      '.js': ['.ts', '.js'],
    },
    fallback: {
      // stream: require.resolve('stream-browserify'),
    },
  },
  plugins: [
    new MiniCssExtractPlugin({
      filename: _modeflag
        ? 'styles/[name].[contenthash:5].css'
        : 'styles/[name].css',
      chunkFilename: _modeflag
        ? 'styles/[name].[contenthash:5].css'
        : 'styles/[name].css',
      ignoreOrder: false,
    }),
    new HtmlInlineCssWebpackPlugin(),
    new Dotenv(),
    // new BundleAnalyzerPlugin()
  ],
};

module.exports = merge.default(webpackBaseConfig, _mergeConfig);
