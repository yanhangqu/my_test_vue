const url = '/tob/web/v1/ecom/'
import request from '@/utils/request'

//----------------------------------AI换装---------------------------------
export const getTemplates = (params: any) => {
  return request.get(url + 'dict/list', { params: params })
}

export const createChangeTask = (params: any) => {
  return request.post(url + 'img/create', params)
}

export const getTaskList = (params: any) => {
  return request.get(url + 'img/list', { params: params })
}

// 上传识别
export const uploadClothesFile = (params: any) => {
  return request.post(url + 'file/upload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 上传获取抠图
export const uploadClothesImage = (params: any) => {
  return request.post(url + 'file/uploadImage', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除单个图片
export const deleteImage = (params: any) => {
  return request.delete(url + 'img/id', { params: params })
}

// 删除一个记录所有图片
export const deleteRecord = (params: any) => {
  return request.delete(url + 'img/sourceId', { params: params })
}

// 获取历史创作记录
export const getHistoryList = (params: any) => {
  return request.get(url + 'file/history', { params: params })
}

//----------------------------------AI电商视频---------------------------------
export const getVideoTaskList = (params: any) => {
  return request.get(url + 'video/list', { params: params })
}

export const getCreateList = (params: any) => {
  return request.get(url + 'img/simple/history', { params: params })
}

// 根据图片URL获取提示词向导-核心信息
export const getCoreInfo = (params: any) => {
  return request.post(url + 'video/product/recognize', params)
}

// 提示词列表
export const getPromptList = (params: any) => {
  return request.post(url + 'video/prompt', params)
}

export const getEnum = () => {
  return request.get(url + 'video/tags')
}

export const createVideoTask = (params: any) => {
  return request.post(url + 'video/product', params)
}

export const deleteVideo = (params: any) => {
  return request.delete(url + 'video', { params: params })
}

export const deleteVideoRecord = (params: any) => {
  return request.delete(url + 'video/sourceId', { params: params })
}

// 提示词润色
export const getPromptExpand = (params: any) => {
  return request.post(url + 'video/quick/prompt', params)
}
