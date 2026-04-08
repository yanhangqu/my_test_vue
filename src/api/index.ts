const url = '/tob/web/v1/'
import request from '@/utils/request'

export const getVideos = (params: any) => {
  return request.get(url + 'pool/page', { params: params })
}

export const getVideoById = (params: any) => {
  return request.get(url + 'pool/get', { params: params })
}
