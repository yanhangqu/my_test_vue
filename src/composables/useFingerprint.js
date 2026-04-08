import { ref, onMounted } from 'vue'
import fingerprintService from '@/services/fingerprint'

export function useFingerprint() {
  const visitorId = ref(null)
  const loading = ref(false)
  const error = ref(null)
  const confidence = ref(0)

  // 获取指纹
  const getFingerprint = async () => {
    loading.value = true
    error.value = null

    try {
      const result = await fingerprintService.getFingerprint()
      visitorId.value = result.visitorId
      confidence.value = result.confidence
      return result
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // 检查是否已识别
  const isIdentified = () => {
    return !!visitorId.value
  }

  // 获取识别信息用于API请求
  const getIdentificationHeaders = () => {
    return {
      'X-Visitor-ID': visitorId.value,
      'X-Client-Fingerprint': visitorId.value
    }
  }

  return {
    visitorId,
    loading,
    error,
    confidence,
    getFingerprint,
    isIdentified,
    getIdentificationHeaders
  }
}
