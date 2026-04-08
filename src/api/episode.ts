const url = '/tob/web/v1/film/'
import request from '@/utils/request'

export const getEpisodesById = (params: any) => {
  return request.get(url + 'episode/list', { params: params })
}

export const getScenesByEpisode = (params: any) => {
  return request.get(url + 'scene/list', { params: params })
}

//------------------------------------剧集---------------------------------------
// 新建剧集
export const createEpisode = (params: any) => {
  return request.post(url + 'episode/create', params)
}

export const deleteEpisode = (params: any) => {
  return request.delete(url + 'episode/delete', { params: params })
}

// 剧集排序
export const sortEpisodes = (params: any) => {
  return request.post(url + 'episode/sort', params)
}

//------------------------------------场景---------------------------------------
// 新建场景
export const createScene = (params: any) => {
  return request.post(url + 'scene/create', params)
}

export const updateScene = (params: any) => {
  return request.put(url + 'scene/update', params)
}

// 删除场景
export const deleteScene = (params: any) => {
  return request.delete(url + 'scene/delete', { params: params })
}

// 一键重写
export const rewriteScene = (params: any) => {
  return request.post(url + 'scene/regenerate', params)
}

export const setSceneCount = (params: any) => {
  return request.put(url + 'scene/upshot', params)
}

export const sortScenes = (params: any) => {
  return request.post(url + 'scene/sort', params)
}

// 生成角色
export const getRolesById = (params: any) => {
  return request.get(url + 'scene/characters', { params: params })
}

// 生成角色和分镜
export const generateRoleImage = (params: any) => {
  return request.post(url + 'scene/characters/shot', params)
}
