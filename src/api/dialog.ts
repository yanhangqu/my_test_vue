const url = '/tob/web/v1/ai/chat/'
import request from '@/utils/request'

// 对话
export const getAIChatContent = (params: any) => {
  return request.post(url + 'aiChat', params)
}

// 修饰、扩写、缩写
export const intelligence = (params: any) => {
  return request.post(url + 'enhance', params)
}

// 改写
export const edit = (params: any) => {
  return request.post(url + 'edit', params)
}

// 获取对话历史
export const getDialogHistory = (params: any) => {
  return request.get(url + 'history', { params: params })
}

// 清空对话历史
export const deleteDialogHistory = (params: any) => {
  return request.put(url + 'clearChat', params)
}

// 删除单条记录
export const deleteById = (params: any) => {
  return request.put(url + 'deleteChatById', params)
}
