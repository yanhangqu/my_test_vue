const url = '/tob/web/v1/aiMusic/'
import request from '@/utils/request'

// 获取列表
export const getRolesList = (params: any) => {
  return request.get(url + 'page/user', { params: params })
} 

//请求轮训
export const getGenerateStatus = (params: any) => {
  return request.post(url + 'task', params)
}

// 删除
export const deleteById = (params: any) => {
  return request.delete(url + 'delete', { params: params })
}

// 生成音乐
export const generateRole = (params: any) => {
  return request.post(url + 'create', params)
}

//上传音乐参考附件
export const uploadMusicFile = (data: any) => {
  return request.post('/tob/web/v1/mureka/upload/file', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

//星币数获取
export const getFreeStarCoin = (params: any) => {
  return request.get('/tob/web/v1/coin/star?type=4', { params: params })
}