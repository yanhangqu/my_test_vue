export interface GridItem {
  id: number
  title: string
  content: string
  category: string
  avatar: string
  date: string
  likes: number
  height: number
}

export interface GridItemPosition extends GridItem {
  row: number
  col: number
  top: number
  left: string
}
