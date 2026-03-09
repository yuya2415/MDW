import request from '../utils/request'

// 登录接口
export function login(data) {
  return request({
    url: '/login',
    method: 'post',
    data
  })
}

// 注册接口
export function register(data) {
  return request({
    url: '/register',
    method: 'post',
    data
  })
}

// 获取验证码接口
export function getCaptcha() {
  return request({
    url: '/api/captcha/generate',
    method: 'get'
  })
}

// 写日记接口
export function writeDairy(data) {
  return request({
    url: '/dairy/writeDairy',
    method: 'post',
    data
  })
}

// 获取日记列表接口（搜索）
export function getDairyList(params) {
  return request({
    url: '/pc/getDairyList',
    method: 'get',
    params
  })
}

// 获取日记列表接口（默认，不受搜索条件影响）
export function getDairyListTotal(params) {
  return request({
    url: '/pc/getDairyListTotal',
    method: 'get',
    params
  })
}

// 删除日记接口
export function deleteDairy(ids) {
  return request({
    url: `/pc/delete/${ids}`,
    method: 'post'
  })
}

// 设置用户信息接口
export function setUserInfo(data) {
  return request({
    url: '/pc/setInformation',
    method: 'post',
    data
  })
}

// 获取用户信息接口
export function getUserInfo(userId) {
  return request({
    url: '/pc/getUserInformation',
    method: 'get',
    params: { user_id: userId }
  })
}

// 获取日记总数接口
export function getDairyCount() {
  return request({
    url: '/pc/getDairyCount',
    method: 'get'
  })
}