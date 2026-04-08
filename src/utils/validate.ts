// 手机号验证
export function validatePhone(rule: any, value: string, callback: any) {
  const phoneReg = /^1[3-9]\d{9}$/
  if (!value) {
    callback(new Error('请输入手机号'))
  } else if (!phoneReg.test(value)) {
    callback(new Error('请输入正确的手机号'))
  } else {
    callback()
  }
}

// 验证码验证
export function validateCode(rule: any, value: string, callback: any) {
  const codeReg = /^\d{6}$/
  if (!value) {
    callback(new Error('请输入验证码'))
  } else if (!codeReg.test(value)) {
    callback(new Error('验证码必须是6位数字'))
  } else {
    callback()
  }
}
