const url = '/tob/web/v1/shot/'
import request from '@/utils/request'

export const getShotsTextById = (params: any) => {
  return request.get(url + 'list', { params: params })
}

// 生成单个分镜首帧图
export const generateSingleShotImages = (params: any) => {
  return request.post(url + 'image', params)
}

// 查询单个分镜首帧图
export const getSingleShotImages = (params: any) => {
  return request.get(url + 'image', { params: params })
}
