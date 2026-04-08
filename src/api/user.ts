import request from '@/utils/request'
const url = '/tob/web/v1/'
//----------------用户登录--------------------------
export const sendSmsCode = (params: any) => {
  return request.post(url + 'auth/code', params)
}

export const loginByPhone = (params: any) => {
  return request.post(url + 'auth/login', params)
}

export const getUserInfo = () => {
  return request.get(url + 'user/info')
}

export const logout = () => {
  return request.post(url + 'auth/logout')
}

export const updateUserInfo = (params: any) => {
  return request.put(url + 'user/info', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const favourite = (params: any) => {
  return request.post(url + 'favourite/update', params)
}

export const follow = (params: any) => {
  return request.post(url + 'follow/update', params)
}

export const download = (params: any) => {
  return request.get(url + 'pool/download', { params: params })
}

export const getAccuseEnum = () => {
  return request.get(url + 'report/category')
}

export const accuse = (params: any) => {
  return request.post(url + 'report/doReport', params)
}
export const getFavouriteVideos = (params: any) => {
  return request.get(url + 'pool/likes', { params: params })
}

export const getPublishedVideos = (params: any) => {
  return request.get(url + 'pool/myPool', { params: params })
}

export const deletePublishedVideo = (params: any) => {
  return request.delete(url + 'pool/delete', { params: params })
}
