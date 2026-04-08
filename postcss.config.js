export default {
  plugins: {
    'postcss-pxtorem': {
      rootValue: 12, // 1rem = 12px（默认值，可修改）
      propList: ['*'], // 转换所有 CSS 属性的 px 值
      selectorBlackList: [], // 忽略的选择器（如不转换的类名）
      minPixelValue: 2, // 最小转换像素（小于 2px 不转换）
      exclude: /node_modules/ // 排除 node_modules 下的文件
    },
    autoprefixer: {} // 自动添加浏览器前缀
  }
}
