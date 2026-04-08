export interface UserInfo {
  avatar: string
  userId: string
  nickName: string
  signature: string
  email: string
  roles: string[]
  fansCount: string
  followerCount: string
  workCount: string
  likeCount: string
}

export interface LoginParams {
  username: string
  password: string
}
