const url = '/tob/web/v1/pay/'
import request from '@/utils/request'

export const getMemberRule = () => {
  return request.get(url + 'rules/vip')
}

export const getStarRule = () => {
  return request.get(url + 'rules/coin')
}

export const getPayCodeApi = (params: any) => {
  return request.post(url + 'order', params)
}

export const getPayStatusApi = (params: any) => {
  return request.get(url + 'order', { params })
}

const base_url = '/tob/web/v1/'
export const getStarRecords = (params: any) => {
  return request.get(base_url + 'coin/record', { params })
}
