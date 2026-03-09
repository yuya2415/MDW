<template>
  <div class="register-container">
    <!-- 背景动画元素 -->
    <div class="bg-animation">
      <div class="cloud cloud-1"></div>
      <div class="cloud cloud-2"></div>
      <div class="cloud cloud-3"></div>
      <div class="sun"></div>
      <div class="wave wave-1"></div>
      <div class="wave wave-2"></div>
      <div class="bubble bubble-1"></div>
      <div class="bubble bubble-2"></div>
      <div class="bubble bubble-3"></div>
    </div>
    
    <!-- 主注册卡片 -->
    <el-card class="register-card animated-card">
      <template #header>
        <div class="register-header">
          <div class="logo-wrapper">
            <el-icon class="logo-icon"><Notebook /></el-icon>
          </div>
          <h2 class="register-title">创建账户</h2>
          <p class="register-subtitle">开启您的日记之旅</p>
        </div>
      </template>
      
      <el-form
        :model="registerForm"
        :rules="registerRules"
        ref="registerFormRef"
        @submit.prevent="handleRegister"
        class="register-form"
      >
        <el-form-item prop="username">
          <el-input
            v-model="registerForm.username"
            placeholder="请输入用户名"
            size="large"
            :prefix-icon="User"
            class="form-input"
          />
        </el-form-item>
        
        <el-form-item prop="password">
          <el-input
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            class="form-input"
          />
        </el-form-item>

        <el-form-item prop="confirmPassword">
          <el-input
            v-model="registerForm.confirmPassword"
            type="password"
            placeholder="请确认密码"
            size="large"
            :prefix-icon="Lock"
            show-password
            class="form-input"
          />
        </el-form-item>

        <el-form-item prop="name">
          <el-input
            v-model="registerForm.name"
            placeholder="请输入昵称"
            size="large"
            :prefix-icon="User"
            class="form-input"
          />
        </el-form-item>
        
        <el-form-item prop="captcha">
          <div class="captcha-container">
            <el-input
              v-model="registerForm.captcha"
              placeholder="请输入验证码"
              size="large"
              :prefix-icon="Key"
              class="captcha-input"
            />
            <div class="captcha-image" @click="refreshCaptcha">
              <img v-if="captchaImage" :src="captchaImage" alt="验证码" />
              <div v-else class="captcha-loading">加载中...</div>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            class="register-btn"
            :loading="loading"
            @click="handleRegister"
          >
            <span v-if="!loading">注册</span>
            <span v-else>注册中...</span>
          </el-button>
        </el-form-item>

        <div class="login-link">
          <span>已有账户？</span>
          <el-link type="primary" @click="goToLogin">立即登录</el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { User, Lock, Notebook, Key } from '@element-plus/icons-vue'
import { register, getCaptcha } from '../api'
import { ElMessage } from 'element-plus'

const router = useRouter()
const registerFormRef = ref()
const loading = ref(false)
const captchaImage = ref('')

const registerForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  name: '',
  captcha: ''
})

// 验证密码确认
const validateConfirmPassword = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerForm.password) {
    callback(new Error('两次输入密码不一致'))
  } else {
    callback()
  }
}

const registerRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, validator: validateConfirmPassword, trigger: 'blur' }
  ],
  name: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 10, message: '昵称长度在 2 到 10 个字符', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { len: 4, message: '验证码长度为 4 个字符', trigger: 'blur' }
  ]
}

// 获取验证码
const refreshCaptcha = async () => {
  try {
    const res = await getCaptcha()
    if (res.code === 1 && res.data.image) {
      captchaImage.value = res.data.image
    } else {
      ElMessage.error('获取验证码失败')
    }
  } catch (error) {
    console.error('获取验证码失败:', error)
    ElMessage.error('获取验证码失败')
  }
}

// 处理注册
const handleRegister = async () => {
  if (!registerFormRef.value) return
  
  try {
    await registerFormRef.value.validate()
    loading.value = true
    
    console.log('开始注册，用户信息:', {
      username: registerForm.username,
      name: registerForm.name
    })
    
    const res = await register(registerForm)
    console.log('完整注册响应:', res)
    
    if (res && res.code === 1) {
      ElMessage.success({
        message: res.data?.message || '注册成功',
        customClass: 'success-message'
      })
      
      // 注册成功后跳转到登录页面
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } else {
      throw new Error(res.msg || '注册失败')
    }
    
  } catch (error) {
    console.error('注册失败:', error)
    
    let errorMessage = '注册失败'
    if (error.response) {
      errorMessage = error.response.data?.msg || `服务器错误: ${error.response.status}`
    } else if (error.message) {
      errorMessage = error.message
    }
    
    ElMessage.error(errorMessage)
    
    // 刷新验证码
    refreshCaptcha()
    registerForm.captcha = ''
    
    // 注册失败的动画效果
    const registerCard = document.querySelector('.register-card')
    if (registerCard) {
      registerCard.classList.add('shake')
      setTimeout(() => {
        registerCard.classList.remove('shake')
      }, 500)
    }
  } finally {
    loading.value = false
  }
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}

// 组件挂载时的入场动画
onMounted(() => {
  setTimeout(() => {
    document.querySelector('.animated-card').classList.add('mounted')
  }, 100)
  
  // 初始化验证码
  refreshCaptcha()
})
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: 
    radial-gradient(ellipse at 30% 20%, rgba(255, 255, 255, 0.3) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(255, 255, 255, 0.2) 0%, transparent 50%),
    linear-gradient(165deg, 
      #E6F7FF 0%, 
      #B3E0FF 25%, 
      #87CEEB 50%, 
      #66B2FF 75%, 
      #3399FF 100%);
  position: relative;
  overflow: hidden;
  font-family: 'Helvetica Neue', Arial, sans-serif;
}

/* 背景动画 - 复用登录页面的样式 */
.bg-animation {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.sun {
  position: absolute;
  top: 15%;
  right: 15%;
  width: 80px;
  height: 80px;
  background: radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%);
  border-radius: 50%;
  filter: blur(1px);
  animation: sunGlow 8s ease-in-out infinite;
}

.cloud {
  position: absolute;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  filter: blur(4px);
  animation: floatCloud 40s infinite linear;
}

.cloud::before,
.cloud::after {
  content: '';
  position: absolute;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  filter: blur(4px);
}

.cloud-1 {
  width: 120px;
  height: 40px;
  top: 20%;
  left: -150px;
  animation-delay: 0s;
}

.cloud-1::before {
  width: 50px;
  height: 50px;
  top: -20px;
  left: 10px;
}

.cloud-1::after {
  width: 70px;
  height: 70px;
  top: -30px;
  left: 35px;
}

.cloud-2 {
  width: 160px;
  height: 50px;
  top: 30%;
  right: -180px;
  animation-delay: 15s;
  animation-duration: 45s;
}

.cloud-2::before {
  width: 60px;
  height: 60px;
  top: -25px;
  left: 15px;
}

.cloud-2::after {
  width: 80px;
  height: 80px;
  top: -35px;
  left: 50px;
}

.cloud-3 {
  width: 100px;
  height: 35px;
  top: 40%;
  left: -120px;
  animation-delay: 25s;
  animation-duration: 50s;
}

.cloud-3::before {
  width: 45px;
  height: 45px;
  top: -18px;
  left: 8px;
}

.cloud-3::after {
  width: 55px;
  height: 55px;
  top: -25px;
  left: 30px;
}

.wave {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 80px;
  background: rgba(255, 255, 255, 0.15);
  border-radius: 50% 50% 0 0;
  animation: waveMove 10s infinite ease-in-out;
}

.wave-1 {
  height: 60px;
  animation-delay: 0s;
}

.wave-2 {
  height: 80px;
  background: rgba(255, 255, 255, 0.1);
  animation-delay: -5s;
}

.bubble {
  position: absolute;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  animation: bubbleRise 20s infinite linear;
}

.bubble-1 {
  width: 12px;
  height: 12px;
  bottom: 10%;
  left: 20%;
  animation-delay: 0s;
}

.bubble-2 {
  width: 20px;
  height: 20px;
  bottom: 5%;
  left: 50%;
  animation-delay: 7s;
}

.bubble-3 {
  width: 8px;
  height: 8px;
  bottom: 15%;
  left: 80%;
  animation-delay: 14s;
}

/* 主注册卡片 */
.register-card {
  width: 440px;
  border-radius: 20px;
  box-shadow: 
    0 20px 40px rgba(30, 144, 255, 0.15),
    0 8px 20px rgba(0, 0, 0, 0.08);
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.8);
  position: relative;
  z-index: 1;
  opacity: 0;
  transform: translateY(30px) scale(0.95);
  transition: all 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  overflow: hidden;
}

.register-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #1E90FF, #66B2FF, #1E90FF);
  background-size: 200% 100%;
  animation: gradientFlow 3s ease infinite;
}

.animated-card.mounted {
  opacity: 1;
  transform: translateY(0) scale(1);
}

/* 卡片头部 */
.register-header {
  text-align: center;
  padding: 20px 0 10px;
}

.logo-wrapper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #1E90FF 0%, #66B2FF 100%);
  border-radius: 50%;
  margin-bottom: 20px;
  box-shadow: 0 8px 20px rgba(30, 144, 255, 0.3);
  animation: pulse 2s infinite;
  position: relative;
  overflow: hidden;
}

.logo-wrapper::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: linear-gradient(
    45deg,
    transparent 30%,
    rgba(255, 255, 255, 0.3) 50%,
    transparent 70%
  );
  transform: rotate(45deg);
  animation: logoShine 4s infinite linear;
}

.logo-icon {
  font-size: 36px;
  color: white;
  position: relative;
  z-index: 1;
}

.register-title {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  background: linear-gradient(135deg, #1E90FF, #0077BE);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.register-subtitle {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
  font-weight: 400;
}

/* 注册表单 */
.register-form {
  margin-top: 10px;
  padding: 0 10px;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}

/* 输入框样式 */
.form-input {
  transition: all 0.3s ease;
}

:deep(.form-input .el-input__wrapper) {
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  transition: all 0.3s ease;
  background: white;
  border: 1px solid #e4e7ed;
  height: 48px;
}

:deep(.form-input .el-input__wrapper:hover) {
  border-color: #c0c4cc;
}

:deep(.form-input .el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 2px rgba(30, 144, 255, 0.2);
  border-color: #1E90FF;
}

:deep(.form-input .el-input__inner) {
  color: #606266;
  font-size: 14px;
}

:deep(.form-input .el-input__prefix) {
  color: #1E90FF;
}

/* 验证码容器 */
.captcha-container {
  display: flex;
  gap: 10px;
  align-items: center;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 120px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  border: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  transition: all 0.3s ease;
}

.captcha-image:hover {
  border-color: #1E90FF;
}

.captcha-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.captcha-loading {
  color: #909399;
  font-size: 12px;
}

/* 注册按钮 */
.register-btn {
  width: 100%;
  height: 48px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 500;
  background: linear-gradient(135deg, #1E90FF 0%, #0077BE 100%);
  border: none;
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(30, 144, 255, 0.3);
}

.register-btn:hover:not(.is-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(30, 144, 255, 0.4);
}

.register-btn:active:not(.is-disabled) {
  transform: translateY(0);
}

.register-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.3),
    transparent
  );
  transition: left 0.5s;
}

.register-btn:hover:not(.is-disabled)::before {
  left: 100%;
}

/* 登录链接 */
.login-link {
  text-align: center;
  margin-top: 20px;
  color: #606266;
  font-size: 14px;
}

.login-link .el-link {
  margin-left: 5px;
}

/* 卡片抖动动画 */
.shake {
  animation: shake 0.5s ease-in-out;
}

/* 动画定义 - 复用登录页面的动画 */
@keyframes floatCloud {
  0% {
    transform: translateX(-150px);
  }
  100% {
    transform: translateX(calc(100vw + 150px));
  }
}

@keyframes waveMove {
  0% {
    transform: translateX(0);
  }
  50% {
    transform: translateX(-15px);
  }
  100% {
    transform: translateX(0);
  }
}

@keyframes bubbleRise {
  0% {
    transform: translateY(0) scale(1);
    opacity: 0.5;
  }
  50% {
    transform: translateY(-200px) scale(1.1);
    opacity: 0.3;
  }
  100% {
    transform: translateY(-400px) scale(1.2);
    opacity: 0;
  }
}

@keyframes sunGlow {
  0%, 100% {
    opacity: 0.7;
    transform: scale(1);
  }
  50% {
    opacity: 0.9;
    transform: scale(1.05);
  }
}

@keyframes pulse {
  0% {
    box-shadow: 0 8px 20px rgba(30, 144, 255, 0.3);
  }
  50% {
    box-shadow: 0 8px 25px rgba(30, 144, 255, 0.4);
  }
  100% {
    box-shadow: 0 8px 20px rgba(30, 144, 255, 0.3);
  }
}

@keyframes gradientFlow {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

@keyframes logoShine {
  0% {
    transform: translateX(-100%) rotate(45deg);
  }
  100% {
    transform: translateX(100%) rotate(45deg);
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-5px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(5px);
  }
}

/* 响应式设计 */
@media (max-width: 480px) {
  .register-card {
    width: 90%;
    margin: 0 20px;
  }
  
  .register-title {
    font-size: 24px;
  }
  
  .logo-wrapper {
    width: 70px;
    height: 70px;
  }
  
  .logo-icon {
    font-size: 32px;
  }
  
  .sun {
    width: 60px;
    height: 60px;
    top: 10%;
    right: 10%;
  }
  
  .captcha-container {
    flex-direction: column;
  }
  
  .captcha-image {
    width: 100%;
    height: 40px;
  }
}
</style>

<style>
.success-message {
  border-radius: 10px;
  background: linear-gradient(135deg, #1E90FF 0%, #0077BE 100%);
  color: white;
  box-shadow: 0 4px 15px rgba(30, 144, 255, 0.3);
}

:deep(.el-card__header) {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  padding: 30px 20px 20px;
}
</style>