import FingerprintJS from '@fingerprintjs/fingerprintjs'

class FingerprintService {
  constructor() {
    this.fpPromise = null
    this.visitorId = null
  }

  // 初始化
  async init() {
    if (this.fpPromise) {
      return this.fpPromise
    }

    this.fpPromise = FingerprintJS.load()
    return this.fpPromise
  }

  // 获取浏览器指纹
  async getFingerprint() {
    try {
      const fp = await this.init()
      const result = await fp.get()

      this.visitorId = result.visitorId

      return {
        visitorId: result.visitorId,
        confidence: result.confidence.score,
        components: result.components
      }
    } catch (error) {
      console.error('获取浏览器指纹失败:', error)
      throw error
    }
  }

  // 获取缓存的 visitorId（如果已获取过）
  getCachedVisitorId() {
    return this.visitorId
  }
}

// 导出单例实例
export default new FingerprintService()
