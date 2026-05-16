import request from '../utils/request'

export const login = (data) => {
  return request({
    url: '/auth/login',
    method: 'post',
    data
  })
}

export const register = (data) => {
  return request({
    url: '/auth/register',
    method: 'post',
    data
  })
}

export const getData = (params) => {
  return request({
    url: '/data',
    method: 'get',
    params
  })
}

export const postData = (data) => {
  return request({
    url: '/data',
    method: 'post',
    data
  })
}

export const updateData = (id, data) => {
  return request({
    url: `/data/${id}`,
    method: 'put',
    data
  })
}

export const deleteData = (id) => {
  return request({
    url: `/data/${id}`,
    method: 'delete'
  })
}

export const submitPaper = (data) => {
  return request({
    url: '/paper',
    method: 'post',
    data
  })
}

export const getHotTopics = (params) => {
  return request({
    url: '/hot-topics',
    method: 'get',
    params
  })
}