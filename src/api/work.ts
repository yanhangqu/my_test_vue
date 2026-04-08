import request from '@/utils/request'
const url = '/tob/web/v1/'
//----------------发布作品--------------------------
export const getPlotEnum = (params: any) => {
  return request.get(url + 'category/listByType', { params: params })
}
export const getCategoryEnum = (params: any) => {
  return request.get(url + 'dict/list', { params: params })
}

export const publish = (params: any) => {
  return request.post(url + 'paint/create', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
