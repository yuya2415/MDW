// src/store/index.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const userId = ref(localStorage.getItem('userId') || '')
  const username = ref(localStorage.getItem('username') || '')

  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUserId = (newUserId) => {
    userId.value = newUserId
    localStorage.setItem('userId', newUserId)
  }

  const setUsername = (newUsername) => {
    username.value = newUsername
    localStorage.setItem('username', newUsername)
  }

  const clearUser = () => {
    token.value = ''
    userId.value = ''
    username.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('username')
  }

  // 如果需要，也可以添加 clearToken 方法
  const clearToken = () => {
    clearUser() // 或者单独清除 token
  }

  const isLoggedIn = computed(() => {
    return !!token.value
  })

  return {
    token,
    userId,
    username,
    setToken,
    setUserId,
    setUsername,
    clearUser,
    clearToken,
    isLoggedIn
  }
})