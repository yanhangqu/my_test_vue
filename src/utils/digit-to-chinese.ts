export function digitToChinese(num, text = '') {
  const arr1 = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']
  const arr2 = ['', '十', '百', '千']
  // 处理输入为 0 的情况
  if (num === 0) {
    text = '零'
    return text
  }
  // 根据位数判断
  let len = num.toString().length
  if (len === 0) {
    text = text.replace(/零+$/, '')
    // 处理末尾零的情况
    return text
  }
  // 一和十相连的时候，去掉一
  let digit = arr1[num.toString().slice(0, 1)]
  let unit = arr2[len - 1]
  let curText = ''
  if (digit === '零') {
    curText = digit
  } else {
    curText = digit + unit
  }
  if (curText === '一十') {
    curText = '十'
  }
  text += curText
  return digitToChinese(num.toString().slice(1, len), text)
}
