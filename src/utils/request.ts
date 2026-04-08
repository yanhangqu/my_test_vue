import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type AxiosResponse,
  type InternalAxiosRequestConfig
} from 'axios'
import { useModalStore } from '@/store/modal'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import router from '@/router'

// 定义接口返回数据的标准格式
interface ApiResponse<T = unknown> {
  code: number
  data: T
  msg: string
}

class Request {
  private instance: AxiosInstance
  private readonly options: AxiosRequestConfig

  constructor(options: AxiosRequestConfig = {}) {
    this.options = options
    this.instance = axios.create(options)

    // 请求拦截
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => this.requestInterceptor(config),
      error => this.requestErrorInterceptor(error)
    )

    // 响应拦截
    this.instance.interceptors.response.use(
      (response: AxiosResponse) => this.responseInterceptor(response),
      error => this.responseErrorInterceptor(error)
    )
  }

  // 请求拦截器
  private requestInterceptor(config: InternalAxiosRequestConfig): InternalAxiosRequestConfig {
    const userStore = useUserStore()

    // 添加token
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    if (userStore.code) {
      config.headers['X-User-ID'] = `${userStore.code}`
    }
    // 国际化处理示例
    // config.headers['Accept-Language'] = 'zh-CN'

    return config
  }

  // 请求错误拦截器
  private requestErrorInterceptor(error: unknown): Promise<unknown> {
    return Promise.reject(error)
  }

  // 响应拦截器
  private responseInterceptor(response: AxiosResponse): unknown {
    let { data } = response

    // 如果返回的是文件流，直接返回
    if (response.config.responseType === 'blob') {
      return data
    }

    data = data.data
    // 根据业务状态码处理
    if (data.code === '0') {
      return Promise.resolve(data)
    } else if (data.code === 'A0104') {
      router.push({ name: 'Login' })
    } else if (data.code === 'A0300') {
      const modalStore = useModalStore()
      modalStore.showStarCoinModal()
      return Promise.reject(new Error(data.msg || '星币不足'))
    } else {
      this.handleBusinessError(data)
      return Promise.reject(data)
    }
  }

  // 响应错误拦截器
  private responseErrorInterceptor(error: unknown): Promise<unknown> {
    // 1. 取消请求
    if (axios.isCancel(error)) {
      return Promise.reject(new Error(`请求取消: ${error.message}`))
    }

    // 2. Axios 错误
    if (this.isAxiosError(error)) {
      const { response, message } = error
      if (response) {
        // HTTP 错误（如 404、500）
        ElMessage.error(`请求失败: ${response.status}`)
      } else {
        // 网络错误（如断网）
        ElMessage.error(`网络错误: ${message}`)
      }
      return Promise.reject(error)
    }

    // 3. 其他错误（如代码异常）
    ElMessage.error('未知错误')
    return Promise.reject(error)
  }

  // 辅助函数：检查是否为 AxiosError
  private isAxiosError(error: unknown): error is AxiosError {
    return (error as AxiosError)?.isAxiosError === true
  }

  // 处理业务错误
  private handleBusinessError(data: ApiResponse) {
    const { code, msg } = data
    switch (code) {
      case 401:
        this.handleUnauthorized()
        break
      case 403:
        ElMessage.error('没有权限访问该资源')
        break
      case 500:
        ElMessage.error('服务器内部错误')
        break
      default:
        ElMessage.error(msg || '未知错误')
    }
  }

  // 处理HTTP错误
  private handleHttpError(response: AxiosResponse) {
    const { status, data } = response

    switch (status) {
      case 401:
        this.handleUnauthorized()
        break
      case 403:
        ElMessage.error(data?.message || '没有权限访问该资源')
        break
      case 404:
        ElMessage.error('请求资源不存在')
        break
      case 500:
        ElMessage.error(data?.message || '服务器内部错误')
        break
      default:
        ElMessage.error(data?.message || `请求错误: ${status}`)
    }
  }

  // 处理未授权
  private handleUnauthorized() {
    const userStore = useUserStore()

    ElMessage.error('登录已过期，请重新登录')
    userStore.logout()
    router.push({ name: 'Login' })
  }

  // 公共请求方法
  public request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
    return this.instance.request(config)
  }

  public get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.get(url, config)
  }

  public post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.post(url, data, config)
  }

  public put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.put(url, data, config)
  }

  public delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.delete(url, config)
  }

  public patch<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.instance.patch(url, data, config)
  }
}

// 创建请求实例
const request = new Request({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 1000000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
})

export default request
