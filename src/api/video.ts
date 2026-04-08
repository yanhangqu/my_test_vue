const url = '/tob/web/v1/aiVideo/'
import request from '@/utils/request'

// 获取列表
export const getRolesList = (params: any) => {
  return request.get(url + 'list', { params: params })
}

// 删除
export const deleteById = (params: any) => {
  return request.delete(url + 'sourceId', { params: params })
}
// 删除-单个
export const deleteByMediaId = (params: any) => {
  return request.delete(url + 'id', { params: params })
}
// 下载-单个
/*export const downloadByMediaId = (params: any) => {
  return request.delete(url + 'id', { params: params })
}*/

// 生成创作
export const generateRole = (params: any) => {
  return request.post(url + 'media', params, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

// 生成数字人
export const generateDigital = (params: any) => {
  return request.post(url + 'person', params, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

//请求轮训
export const getGenerateStatus = (params: any) => {
  return request.get(url + 'task', { params: params })
}

//星币数获取-图片
export const getImageStarCoin = (params: any) => {
  return request.get('/tob/web/v1/coin/star?type=2', { params: params })
}
//星币数获取-视频5s
export const getVideoStarCoin5 = (params: any) => {
  return request.get('/tob/web/v1/coin/star?type=3', { params: params })
}
//星币数获取-视频10s
export const getVideoStarCoin10 = (params: any) => {
  return request.get('/tob/web/v1/coin/star?type=5', { params: params })
}
//星币数获取-数字人
export const getDigitalStarCoin = (params: any) => {
  return request.get('/tob/web/v1/coin/star?type=6', { params: params })
}

//时长获取
export const getDigitalCoinDuration = (params: any) => {
  return request.post('/tob/web/v1/media/duration', params, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
//时长获取-通过url
export const getDigitalDurationByUrl = (params: any) => {
  return request.get('/tob/web/v1/media/urlDuration', { params: params })
}
