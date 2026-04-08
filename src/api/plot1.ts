const url = '/tob/web/v1/'
import request from '@/utils/request'

// 上传剧本
export const uploadPlotFile = (params: any) => {
  return request.post(url + 'file/script/upload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 根据整剧id获取剧集
export const getVideoById = (params: any) => {
  return request.get(url + 'video/detail', { params: params })
}

// 根据剧集id获取场景
export const getScenesByEpisode = (params: any) => {
  return request.get(url + 'episode/detail', { params: params })
}

// 根据场景id获取分镜
export const getShotsByScene = (params: any) => {
  return request.get(url + 'scene/detail', { params: params })
}

// 根据分镜id生成分镜视频
export const generateShotById = (params: any) => {
  return request.post(url + 'ai/video/generate', params)
}

// 根据整剧id生成所有分镜视频
export const generateAllShotById = (params: any) => {
  return request.post(url + 'ai/video/generate/all', params)
}

// 根据视频类型获取类别
export const getCategoryByVideoType = (params: any) => {
  return request.get(url + 'video/genre/list', { params: params })
}

// 根据视频类型获取风格
export const getStyleByVideoType = (params: any) => {
  return request.get(url + 'video/style/list', { params: params })
}

// 根据整剧id查看已经合成的所有剧集
export const getAllEpisodeVideosById = (params: any) => {
  return request.get(url + 'video/generated', { params: params })
}

// 下载所有剧集
export const downloadVideos = (params: any) => {
  return request.get(url + 'video/download', { params: params })
}

// 合成视频
export const combineVideos = (params: any) => {
  return request.post(url + 'ai/video/combine', params)
}
