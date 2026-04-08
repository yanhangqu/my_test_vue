const url = '/tob/web/v1/asset/'
import request from '@/utils/request'
export const getAssetList = (params: any) => {
  return request.get(url + 'page', { params })
}
