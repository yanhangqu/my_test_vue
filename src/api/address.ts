const url = '/tob/web/v1/address'
import request from '@/utils/request'

// 获取角色详情
export const getAddressDetail = (params: any) => {
  return request.get(url, { params: params })
}

// 生成角色图片
export const generateAddressImage = (params: any) => {
  return request.post(url + '/image', params)
}

// 修改角色信息
export const updateAddress = (params: any) => {
  return request.put(url, params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 上传方位图
export const updateAddressViews = (params: any) => {
  return request.post(url + '/upload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 新增角色信息
export const addAddress = (params: any) => {
  return request.post(url, params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除角色
export const deleteAddress = (params: any) => {
  return request.delete(url, { params: params })
}

export const getAddressList = (params: any) => {
  return request.get(url + '/list/simple', { params: params })
}
