const url = '/tob/web/v1/film/'
import request from '@/utils/request'

//------------------------------------------------角色-------------------------------------------------
export const createFilm = (params: any) => {
  return request.post(url + 'create', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const deleteFilm = (params: any) => {
  return request.delete(url + 'delete', { params: params })
}

// 获取星币数
export const getFilmCoinCount = () => {
  return request.get(url + 'coin')
}

// 获取角色页面信息
export const getRolesById = (params: any) => {
  return request.get(url + 'character/list', { params: params })
}

// 获取角色详情
export const getRoleDetail = (params: any) => {
  return request.get(url + 'character/detail', { params: params })
}

// 生成角色图片
export const generateRoleImage = (params: any) => {
  return request.post(url + 'character/image', params)
}

// 修改角色信息
export const updateRole = (params: any) => {
  return request.put(url + 'character', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 上传角色主图和三视图
export const updateRoleImage = (params: any) => {
  return request.post(url + 'character/upload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 新增角色信息
export const addCharacter = (params: any) => {
  return request.post(url + 'character', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除角色
export const deleteRole = (params: any) => {
  return request.delete(url + 'character', { params: params })
}

export const getRoleList = (params: any) => {
  return request.get(url + 'character/list/simple', { params: params })
}

const voice_url = '/tob/web/v1/'
// 获取性别和年龄枚举值
export const getGenderAndAgeEnum = () => {
  return request.get(voice_url + 'dubVoice/option')
}

export const getVoiceList = (params: any) => {
  return request.get(voice_url + 'dubVoice/query', { params: params })
}

// 根据角色图片id，获取三视图
export const getThreeView = (params: any) => {
  return request.get(voice_url + 'film/character/threeView', { params: params })
}

export const createThreeView = (params: any) => {
  return request.post(voice_url + 'film/character/threeView', params)
}

// ----------------------------------剧本------------------------------------------
// 获取剧本内容
export const getPlotById = (params: any) => {
  return request.get(url + 'get', { params: params })
}

export const updatePlot = (params: any) => {
  return request.put(url + 'update', params)
}

export const createShot = (params: any) => {
  return request.post(url + 'createShot', params)
}
// ----------------------------------分镜-创建视频----------------------------------
// 获取分镜创建图片、视频的历史记录
export const getHistoryList = (params: any) => {
  return request.get(url + 'media/history', { params: params })
}
export const getTaskHistoryList = (params: any) => {
  return request.get(url + 'media/task', { params: params })
}

// 获取分镜列表
export const getShotsById = (params: any) => {
  return request.get(voice_url + 'shot/video/list', { params: params })
}
//生成图片或视频
export const generateVideo = (params: any) => {
  return request.post(url + 'media', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 分镜修改
export const updateShot = (params: any) => {
  return request.put(voice_url + 'shot/update', params)
}

// 分镜删除
export const deleteShot = (params: any) => {
  return request.delete(voice_url + 'shot/delete', { params: params })
}

// 分镜排序
export const sortShot = (params: any) => {
  return request.post(voice_url + 'shot/sort', params)
}

// 根据分镜id获取角色id和音色id
export const getCharacterByShotId = (params: any) => {
  return request.get(voice_url + 'shot/character', { params: params })
}

// 试听接口
export const generateMp3 = (params: any) => {
  return request.post(voice_url + 'dubVoice/dub', params)
}

// 创建对口型任务
export const createLipTask = (params: any) => {
  return request.post(voice_url + 'film/voice/lip', params)
}

// 创建对口型任务
export const createTextLipTask = (params: any) => {
  return request.post(voice_url + 'film/text/lip', params)
}

// 获取剧集结构树接口
export const getStructureTree = (params: any) => {
  return request.get(voice_url + 'struct', { params: params })
}

// 一键生成多个分镜视频
export const generateShotVideos = (params: any) => {
  return request.post(voice_url + 'shot/video', params)
}

// 新增分镜
export const addShot = (params: any) => {
  return request.post(voice_url + 'shot/onVideo', params)
}

//---------------------------------------配乐、背景音乐------------------------------------------
export const getMusicList = (params: any) => {
  return request.get(voice_url + 'filmMusic/query', { params: params })
}

export const addMusic = (params: any) => {
  return request.post(voice_url + 'filmMusic/fileUpload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

export const deleteMusic = (params: any) => {
  return request.post(voice_url + 'filmMusic/delete', params)
}

// 添加背景音乐
export const addSceneMusic = (params: any) => {
  return request.post(voice_url + 'film/scene/audio', params)
}

// 删除背景音乐、画外音
export const deleteSceneMusic = (params: any) => {
  return request.delete(voice_url + 'film/scene/audio', { params: params })
}

// 添加画外音
export const addVoice = (params: any) => {
  return request.post(voice_url + 'film/scene/narration', params)
}

//--------------------------------------分镜-------------------------------
// 一键生成多个分镜首帧图
export const generateShotImages = (params: any) => {
  return request.post(voice_url + 'shot/image/batch', params)
}

// 上传分镜首帧图
export const uploadShotImage = (params: any) => {
  return request.post(voice_url + 'shot/image/upload', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 查询分镜生成状态
export const getShotGenerateStatus = (params: any) => {
  return request.get(voice_url + 'shot/task', { params: params })
}

// 导出分镜
export const exportShotInfo = (params: any) => {
  return import.meta.env.VITE_API_BASE_URL + voice_url + 'film/scene/down?id=' + params.id
}

// 上传识别
export const uploadShotFile = (params: any) => {
  return request.post(voice_url + 'film/scene/filePoi', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 复制分镜
export const copyShot = (params: any) => {
  return request.post(voice_url + 'shot/copy', params)
}

export const getCoin = (params: any) => {
  return request.get(voice_url + 'coin/star', { params: params })
}

// 剪辑视频
export const cutVideo = (params: any) => {
  return request.post(url + 'media/cut', params)
}
// 导出成片
export const mergeVideo = (params: any) => {
  return request.post(voice_url + 'shot/video/merge/download', params)
}
// 获取合成后视频信息
export const getMergeVideo = (params: any) => {
  return request.post(voice_url + 'shot/video/merge/publish', params)
}
export const publishMovie = (params: any) => {
  return request.post(voice_url + 'source/push', params, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
// 导出视频素材
export const getVideoMeterial = (params: any) => {
  return request.post(voice_url + 'shot/video/download/batch', params, {
    responseType: 'blob',
    transformResponse: [
      (data: any, headers: any) => {
        return { data, headers }
      }
    ]
  })
}
