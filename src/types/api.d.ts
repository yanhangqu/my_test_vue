// 基础响应接口
export interface BaseResponse<T = any> {
  code: number
  msg: string
  info: T
}

// 分页数据接口
interface Pagination<T> {
  current: number
  total: number
  records: T[]
}

// 带分页的响应接口
export interface PageResponse<T = any> extends BaseResponse<Pagination<T>> {}
