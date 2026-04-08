// 公共方法
export function sleep(seconds: number) {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(seconds * 1000 + '秒已过')
    }, seconds * 1000)
  })
}
