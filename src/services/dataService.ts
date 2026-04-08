export const DataService = {
  categories: ['科技', '音乐', '游戏', '教育', '旅行', '美食', '体育', '时尚'],

  generateMockVideos(count, delay = 800) {
    return new Promise(resolve => {
      setTimeout(() => {
        const authors = [
          '科技前沿',
          '音乐之声',
          '游戏玩家',
          '教育在线',
          '旅行日记',
          '美食探索',
          '体育世界',
          '时尚频道'
        ]
        const durations = ['3:45', '12:30', '8:15', '25:40', '5:22', '15:18', '7:52', '10:05']

        const titles = [
          '探索人工智能的未来发展趋势',
          '如何快速学习Vue3框架开发',
          '最新游戏大作评测与体验',
          '世界著名旅游景点推荐',
          '深度学习入门教程',
          '2023年最热门的音乐排行榜',
          '编程技巧提升指南',
          '摄影大师的拍摄技巧分享',
          '美食制作教程：从入门到精通',
          '健身训练计划与营养搭配',
          '宇宙探索：未知的星系',
          '电影特效制作揭秘',
          '音乐制作人分享创作经验',
          '户外探险：神秘森林之旅',
          '汽车科技：未来驾驶体验',
          '时尚搭配：2023年流行趋势'
        ]

        const CARD_WIDTH = 300 // 卡片固定宽度
        const CONTENT_HEIGHT = 230 // 固定内容高度
        const GRID_ROW_HEIGHT = 1 // 行高

        const result = Array.from({ length: count }, (_, i) => {
          const id = 'vid_' + Math.random().toString(36).substr(2, 9)
          const title = titles[Math.floor(Math.random() * titles.length)]
          const category = this.categories[Math.floor(Math.random() * this.categories.length)]
          const author = authors[Math.floor(Math.random() * authors.length)]

          const views = Math.floor(Math.random() * 500000 + 1000).toLocaleString()
          const likes = Math.floor(Math.random() * 50000 + 50).toLocaleString()
          const duration = durations[Math.floor(Math.random() * durations.length)]

          const width = Math.floor(Math.random() * 200 + 400)
          const height = Math.floor(Math.random() * 550 + 150)

          // 动态高度计算
          const imageRatio = height / width
          const imageDisplayHeight = CARD_WIDTH * imageRatio
          const totalHeight = imageDisplayHeight + CONTENT_HEIGHT
          const gridSpan1 = Math.round(totalHeight / GRID_ROW_HEIGHT)

          // 动态限制（高宽比0.5-1.5）
          const minSpan = Math.round((CARD_WIDTH * 0.5 + CONTENT_HEIGHT) / GRID_ROW_HEIGHT)
          const maxSpan = Math.round((CARD_WIDTH * 1.5 + CONTENT_HEIGHT) / GRID_ROW_HEIGHT)
          const gridSpan = Math.max(minSpan, Math.min(maxSpan, gridSpan1))

          const thumbnail = [
            'public/index/1.jpg',
            'public/index/2.jpg',
            'public/index/3.jpg',
            'public/index/4.jpg',
            'public/index/5.jpg',
            'public/index/6.jpg',
            'public/index/7.jpg',
            'public/index/8.jpg'
          ][Math.floor(Math.random() * 6)]
          return {
            id,
            title,
            category,
            author,
            views,
            likes,
            height: 200,
            duration,
            videoUrl: 'https://vjs.zencdn.net/v/oceans.mp4',
            imgUrl: thumbnail,
            gridSpan
          }
        })

        resolve(result)
      }, delay)
    })
  }
}
