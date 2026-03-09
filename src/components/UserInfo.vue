<template>
  <div class="user-info">
    <el-card class="user-card" :class="{ 'card-hover': !isEditing }">
      <template #header>
        <div class="card-header">
        </div>
      </template>
      
      <!-- 个人信息展示区域 -->
      <div v-if="!isEditing" class="info-display">
        <!-- 头像区域 - 放在最上面 -->
        <div class="avatar-section">
          <div class="avatar-container">
            <div class="avatar-frame">
              <el-image 
                v-if="userInfo.image_url" 
                :src="userInfo.image_url" 
                class="avatar-large"
                fit="cover"
                @load="onAvatarLoad"
              >
                <template #error>
                  <div class="avatar-placeholder">
                    <el-icon><User /></el-icon>
                  </div>
                </template>
              </el-image>
              <div v-else class="avatar-placeholder large">
                <el-icon><User /></el-icon>
              </div>
            </div>
            <div class="avatar-glow"></div>
          </div>
          <h3 class="user-name">{{ userInfo.name || '未设置姓名' }}</h3>
        </div>
        
        <!-- 信息详情 -->
        <div class="details-section">
          <div class="info-card">
            <div class="info-header">
              <i class="icon-info"></i>
              <h4>个人信息</h4>
            </div>
            <div class="info-content">
              <div class="info-item" v-for="item in infoItems" :key="item.label">
                <div class="info-label">
                  <i :class="item.icon"></i>
                  <span>{{ item.label }}</span>
                </div>
                <div class="info-value" :class="{ 'empty': !item.value }">
                  {{ item.value || '未设置' }}
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button 
            type="primary" 
            @click="startEdit" 
            :icon="Edit"
            class="animated-button edit-btn"
          >
            <span>编辑信息</span>
            <i class="button-icon"></i>
          </el-button>
          <el-button 
            @click="refreshInfo" 
            :icon="Refresh"
            class="animated-button secondary refresh-btn"
          >
            <span>刷新信息</span>
            <i class="button-icon"></i>
          </el-button>
        </div>
      </div>
      
      <!-- 编辑表单区域 -->
      <div v-else class="edit-form">
        <div class="edit-header">
          <h3>编辑个人信息</h3>
          <p>更新您的个人资料信息</p>
        </div>
        
        <!-- 编辑模式下的头像 -->
        <div class="avatar-edit-section">
          <div class="avatar-preview-container">
            <div class="avatar-preview">
              <el-image 
                v-if="userForm.image_url" 
                :src="userForm.image_url" 
                class="avatar-large"
                fit="cover"
                @load="onAvatarLoad"
              >
                <template #error>
                  <div class="avatar-placeholder">
                    <el-icon><User /></el-icon>
                  </div>
                </template>
              </el-image>
              <div v-else class="avatar-placeholder large">
                <el-icon><User /></el-icon>
              </div>
            </div>
            <div class="avatar-edit-tools">
              <el-button 
                text 
                :icon="Upload" 
                class="avatar-tool-btn"
                @click="showAvatarUpload = true"
              >
                上传
              </el-button>
              <el-button 
                text 
                :icon="Delete" 
                class="avatar-tool-btn"
                @click="userForm.image_url = ''"
              >
                清除
              </el-button>
            </div>
          </div>
          <p class="avatar-hint">修改下方URL可更新头像</p>
        </div>
        
        <el-form
          :model="userForm"
          :rules="userRules"
          ref="userFormRef"
          label-width="100px"
          class="edit-form-content"
        >
          <div class="form-section">
            <div class="section-header">
              <i class="icon-user"></i>
              <h5>基本信息</h5>
            </div>
            <el-form-item label="姓名" prop="name">
              <el-input
                v-model="userForm.name"
                placeholder="请输入姓名"
                class="form-input"
                :autofocus="false"
              >
                <template #prefix>
                  <i class="icon-name"></i>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item label="性别" prop="sex">
              <el-radio-group v-model="userForm.sex" class="gender-radio">
                <el-radio label="男">
                  <i class="icon-male"></i>
                  男
                </el-radio>
                <el-radio label="女">
                  <i class="icon-female"></i>
                  女
                </el-radio>
                <el-radio label="保密">
                  <i class="icon-secret"></i>
                  保密
                </el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
          
          <div class="form-section">
            <div class="section-header">
              <i class="icon-birthday"></i>
              <h5>生日信息</h5>
            </div>
            <el-form-item label="生日" prop="birthday">
              <el-date-picker
                v-model="userForm.birthday"
                type="date"
                placeholder="选择生日"
                value-format="YYYY-MM-DD"
                class="form-datepicker"
                :autofocus="false"
              />
            </el-form-item>
          </div>
          
          <div class="form-section">
            <div class="section-header">
              <i class="icon-intro"></i>
              <h5>个人介绍</h5>
            </div>
            <el-form-item label="个人介绍" prop="introduction">
              <el-input
                v-model="userForm.introduction"
                type="textarea"
                :rows="4"
                placeholder="请输入个人介绍"
                maxlength="500"
                show-word-limit
                class="form-textarea"
                :autofocus="false"
              />
            </el-form-item>
          </div>
          
          <div class="form-section">
            <div class="section-header">
              <i class="icon-image"></i>
              <h5>头像设置</h5>
            </div>
            <el-form-item label="头像URL" prop="image_url">
              <el-input
                v-model="userForm.image_url"
                placeholder="请输入头像URL"
                class="form-input"
                :autofocus="false"
              >
                <template #prefix>
                  <i class="icon-link"></i>
                </template>
              </el-input>
            </el-form-item>
          </div>
          
          <el-form-item class="form-actions">
            <el-button
              type="primary"
              @click="handleSubmit"
              :loading="loading"
              :icon="Check"
              class="animated-button save-btn"
            >
              <span>保存信息</span>
              <i class="button-icon"></i>
            </el-button>
            <el-button 
              @click="cancelEdit" 
              :icon="Close"
              class="animated-button secondary cancel-btn"
            >
              <span>取消编辑</span>
              <i class="button-icon"></i>
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <!-- 头像上传对话框 -->
    <el-dialog 
      v-model="showAvatarUpload" 
      title="上传头像" 
      width="400px"
      class="avatar-upload-dialog"
    >
      <div class="upload-content">
        <p>头像上传功能开发中...</p>
        <p class="upload-hint">请暂时使用头像URL方式设置头像</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { Check, Refresh, Edit, Close, User, Upload, Delete } from '@element-plus/icons-vue'
import { setUserInfo, getUserInfo } from '../api'
import { ElMessage } from 'element-plus'
import { parseJwt } from '../utils/jwt'

const userFormRef = ref()
const loading = ref(false)
const isEditing = ref(false)
const showAvatarUpload = ref(false)
const avatarLoaded = ref(false)

// 用户信息展示数据 - 使用 ref 确保响应式
const userInfo = ref({
  user_id: '',
  name: '',
  sex: '',
  image_url: '',
  introduction: '',
  birthday: ''
})

// 编辑表单数据 - 使用 ref 确保响应式
const userForm = ref({
  user_id: '',
  name: '',
  sex: '保密',
  image_url: '',
  introduction: '',
  birthday: ''
})

const userRules = {
  name: [
    { required: true, message: '请输入姓名', trigger: 'blur' }
  ]
}

// 计算属性：信息项列表 - 生日在个人简介上面
const infoItems = computed(() => [
  { label: '性别', value: userInfo.value.sex, icon: 'icon-gender' },
  { label: '生日', value: userInfo.value.birthday, icon: 'icon-birthday' },
  { label: '个人介绍', value: userInfo.value.introduction, icon: 'icon-intro' }
])

// 头像加载完成
const onAvatarLoad = () => {
  avatarLoaded.value = true
}

// 从token中获取用户ID
const getUserIdFromToken = () => {
  const token = localStorage.getItem('token')
  if (token) {
    try {
      const payload = parseJwt(token)
      return payload.id // 从token中获取用户ID
    } catch (error) {
      console.error('解析token失败:', error)
      return null
    }
  }
  return null
}

// 获取用户信息
const fetchUserInfo = async () => {
  const userId = getUserIdFromToken()
  if (!userId) {
    ElMessage.error('无法获取用户信息，请重新登录')
    return
  }

  try {
    loading.value = true
    const res = await getUserInfo(userId)
    console.log('获取用户信息响应:', res)
    
    if (res && res.data) {
      // 根据API返回的数据结构调整字段映射
      const userData = {
        user_id: res.data.user_id || userId,
        name: res.data.name || '',
        sex: res.data.sex || '',
        image_url: res.data.image_url || '',
        introduction: res.data.introduction || '',
        birthday: res.data.birthday || ''
      }
      
      // 更新响应式数据
      userInfo.value = userData
      userForm.value = { ...userData }
      
      console.log('用户信息已更新:', userInfo.value)
    } else {
      console.warn('获取的用户信息为空')
      // 初始化默认数据
      const defaultData = {
        user_id: userId,
        name: '',
        sex: '保密',
        image_url: '',
        introduction: '',
        birthday: ''
      }
      userInfo.value = defaultData
      userForm.value = { ...defaultData }
    }
    
    ElMessage.success('获取信息成功')
  } catch (error) {
    console.error('获取信息失败:', error)
    ElMessage.error('获取信息失败')
    
    // 出错时也初始化默认数据
    const userId = getUserIdFromToken()
    if (userId) {
      const defaultData = {
        user_id: userId,
        name: '',
        sex: '保密',
        image_url: '',
        introduction: '',
        birthday: ''
      }
      userInfo.value = defaultData
      userForm.value = { ...defaultData }
    }
  } finally {
    loading.value = false
  }
}

const startEdit = async () => {
  console.log('开始编辑')
  
  // 确保卡片可见
  const card = document.querySelector('.user-card')
  if (card) {
    card.style.opacity = '1'
    card.style.transform = 'none'
  }
  
  isEditing.value = true
  console.log('设置后isEditing:', isEditing.value)
  
  // 同步表单数据
  userForm.value = { ...userInfo.value }
  
  await nextTick()
  
  // 再次确保可见
  if (card) {
    card.style.opacity = '1'
  }
  
  console.log('编辑模式切换完成')
}

// 取消编辑
const cancelEdit = () => {
  console.log('取消编辑')
  isEditing.value = false
  // 重置表单数据为当前用户信息
  userForm.value = { ...userInfo.value }
}

// 保存信息
const handleSubmit = async () => {
  if (!userFormRef.value) {
    console.error('表单引用不存在')
    return
  }
  
  try {
    await userFormRef.value.validate()
    loading.value = true
    
    // 设置用户ID
    const userId = getUserIdFromToken()
    if (!userId) {
      ElMessage.error('无法获取用户ID，请重新登录')
      return
    }
    userForm.value.user_id = userId
    
    console.log('提交的用户数据:', userForm.value)
    
    // 调用设置用户信息API
    await setUserInfo(userForm.value)
    ElMessage.success({
      message: '个人信息保存成功',
      duration: 2000,
      customClass: 'success-message'
    })
    
    // 更新展示信息并退出编辑模式
    userInfo.value = { ...userForm.value }
    isEditing.value = false
  } catch (error) {
    console.error('保存失败:', error)
    if (error && error.errors) {
      // 表单验证失败
      ElMessage.error('请填写正确的信息')
    } else {
      ElMessage.error('保存失败，请重试')
    }
  } finally {
    loading.value = false
  }
}

// 刷新信息
const refreshInfo = () => {
  fetchUserInfo()
  ElMessage.info('正在刷新信息...')
}

// 组件挂载时自动获取用户信息
onMounted(() => {
  console.log('组件挂载')
  fetchUserInfo()
  
  // 组件挂载后添加动画类
  setTimeout(() => {
    const card = document.querySelector('.user-card')
    if (card) {
      card.classList.add('mounted')
    }
  }, 100)
})
</script>

<style scoped>
.user-info {
  padding: 20px;
  display: flex;
  justify-content: center;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

.user-card {
  width: 100%;
  max-width: 800px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  opacity: 0;
  transform: translateY(20px);
}

.user-card.mounted {
  opacity: 1;
  transform: translateY(0);
}

.user-card.card-hover:hover {
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
  transform: translateY(-5px);
}

.card-header {
  text-align: center;
  padding: 10px 0;
  position: relative;
}

.header-decoration {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 10px;
}

.decoration-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s infinite;
}

.dot-1 {
  background: #3498db;
  animation-delay: 0s;
}

.dot-2 {
  background: #9b59b6;
  animation-delay: 0.3s;
}

.dot-3 {
  background: #2ecc71;
  animation-delay: 0.6s;
}

/* 头像区域样式 */
.avatar-section {
  text-align: center;
  padding: 30px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 20px;
  position: relative;
}

.avatar-container {
  display: inline-block;
  position: relative;
  margin-bottom: 20px;
}

.avatar-frame {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  padding: 8px;
  background: linear-gradient(135deg, #3498db, #9b59b6);
  position: relative;
  z-index: 2;
  box-shadow: 0 8px 25px rgba(52, 152, 219, 0.3);
  animation: float 6s ease-in-out infinite;
}

.avatar-glow {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(52, 152, 219, 0.2), rgba(155, 89, 182, 0.2));
  filter: blur(10px);
  z-index: 1;
  animation: pulse-glow 3s ease-in-out infinite;
}

.avatar-large {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  transition: all 0.5s ease;
}

.avatar-large:hover {
  transform: scale(1.05);
}

.avatar-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  color: #909399;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.avatar-placeholder.large {
  width: 100%;
  height: 100%;
  font-size: 48px;
}

.avatar-placeholder:hover {
  background-color: #e4e7ed;
}

.user-name {
  margin-top: 15px;
  font-size: 28px;
  font-weight: 600;
  color: #303133;
  position: relative;
  display: inline-block;
}

.user-name::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #3498db, #9b59b6);
  transition: width 0.5s ease;
}

.user-name:hover::after {
  width: 100%;
}

/* 详细信息区域 */
.details-section {
  padding: 0 20px;
}

.info-card {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  border-left: 4px solid #3498db;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.info-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.1);
}

.info-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eaeaea;
}

.info-header h4 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
}

.icon-info {
  display: inline-block;
  width: 20px;
  height: 20px;
  margin-right: 10px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>') no-repeat center;
}

.info-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px dashed #eaeaea;
  transition: all 0.3s ease;
}

.info-item:last-child {
  border-bottom: none;
}

.info-item:hover {
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  padding-left: 10px;
  padding-right: 10px;
}

.info-label {
  display: flex;
  align-items: center;
  font-weight: 500;
  color: #5a6c7d;
}

.info-label i {
  margin-right: 8px;
  width: 16px;
  height: 16px;
}

.icon-gender {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l5-5-5-5v10z"/></svg>') no-repeat center;
}

.icon-intro {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>') no-repeat center;
}

.icon-birthday {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/></svg>') no-repeat center;
}

.info-value {
  color: #2c3e50;
  font-weight: 500;
  text-align: right;
  max-width: 60%;
  word-break: break-word;
}

.info-value.empty {
  color: #95a5a6;
  font-style: italic;
}

/* 编辑表单区域 */
.edit-form {
  padding: 0 20px 20px;
}

.edit-header {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px 0;
  border-bottom: 1px solid #f0f0f0;
}

.edit-header h3 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-weight: 600;
  font-size: 24px;
}

.edit-header p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
}

.avatar-edit-section {
  text-align: center;
  margin-bottom: 30px;
}

.avatar-preview-container {
  display: inline-block;
  position: relative;
  margin-bottom: 15px;
}

.avatar-preview {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.avatar-preview:hover {
  transform: scale(1.05);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.avatar-edit-tools {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 15px;
}

.avatar-tool-btn {
  transition: all 0.3s ease;
}

.avatar-tool-btn:hover {
  transform: translateY(-2px);
  color: #3498db;
}

.avatar-hint {
  margin-top: 10px;
  font-size: 14px;
  color: #909399;
}

.edit-form-content {
  max-width: 600px;
  margin: 0 auto;
}

.form-section {
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 12px;
  border-left: 4px solid #3498db;
  transition: all 0.3s ease;
}

.form-section:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eaeaea;
}

.section-header h5 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
  font-size: 16px;
}

.section-header i {
  margin-right: 10px;
  width: 20px;
  height: 20px;
}

.icon-user {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>') no-repeat center;
}

.icon-image {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>') no-repeat center;
}

.icon-intro {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z"/></svg>') no-repeat center;
}

.icon-birthday {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M20 3h-1V1h-2v2H7V1H5v2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 18H4V8h16v13z"/></svg>') no-repeat center;
}

.form-input :deep(.el-input__inner) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-input :deep(.el-input__inner:focus) {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.icon-name {
  display: inline-block;
  width: 16px;
  height: 16px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23999"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>') no-repeat center;
}

.icon-link {
  display: inline-block;
  width: 16px;
  height: 16px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23999"><path d="M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z"/></svg>') no-repeat center;
}

.gender-radio {
  display: flex;
  gap: 20px;
}

.icon-male, .icon-female, .icon-secret {
  display: inline-block;
  width: 16px;
  height: 16px;
  margin-right: 5px;
  vertical-align: middle;
}

.icon-male {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M9.5 11c1.93 0 3.5-1.57 3.5-3.5S11.43 4 9.5 4 6 5.57 6 7.5 7.57 11 9.5 11zm0-5c.83 0 1.5.67 1.5 1.5S10.33 9 9.5 9 8 8.33 8 7.5 8.67 6 9.5 6zM4 18c0-2.66 5.33-4 8-4s8 1.34 8 4v1c0 .55-.45 1-1 1H5c-.55 0-1-.45-1-1v-1z"/></svg>') no-repeat center;
}

.icon-female {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23e91e63"><path d="M12 6c1.93 0 3.5-1.57 3.5-3.5S13.93-1 12-1 8.5.57 8.5 2.5 10.07 6 12 6zm0-5c.83 0 1.5.67 1.5 1.5S12.83 4 12 4s-1.5-.67-1.5-1.5S11.17 1 12 1zM4 18c0-2.66 5.33-4 8-4s8 1.34 8 4v1c0 .55-.45 1-1 1H5c-.55 0-1-.45-1-1v-1z"/></svg>') no-repeat center;
}

.icon-secret {
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23959ea6"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zM12 17c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM15.1 8H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/></svg>') no-repeat center;
}

.form-textarea :deep(.el-textarea__inner) {
  border-radius: 8px;
  transition: all 0.3s ease;
}

.form-textarea :deep(.el-textarea__inner:focus) {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.form-datepicker {
  width: 100%;
}

.form-datepicker :deep(.el-input__inner) {
  border-radius: 8px;
}

/* 按钮样式和动效 */
.action-buttons, .form-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 30px;
  padding: 20px 0;
}

.animated-button {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  border-radius: 8px;
  padding: 10px 24px;
  font-weight: 500;
  border: none;
}

.animated-button::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
  transition: left 0.5s;
}

.animated-button:hover::before {
  left: 100%;
}

.animated-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.edit-btn {
  background: linear-gradient(135deg, #3498db, #2980b9);
  color: white;
}

.refresh-btn:hover, .cancel-btn:hover {
  color: #3498db;
  border-color: #3498db;
}

.save-btn {
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  color: white;
}

.save-btn:hover {
  box-shadow: 0 4px 12px rgba(46, 204, 113, 0.4);
}

.button-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  margin-left: 5px;
  transition: transform 0.3s ease;
}

.animated-button:hover .button-icon {
  transform: translateX(3px);
}

/* 头像上传对话框 */
.avatar-upload-dialog {
  text-align: center;
}

.upload-content {
  padding: 20px;
}

.upload-hint {
  margin-top: 10px;
  color: #7f8c8d;
  font-size: 14px;
}

/* 动画定义 */
@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes float {
  0% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
  100% {
    transform: translateY(0px);
  }
}

@keyframes pulse-glow {
  0% {
    opacity: 0.5;
    transform: translate(-50%, -50%) scale(1);
  }
  50% {
    opacity: 0.8;
    transform: translate(-50%, -50%) scale(1.05);
  }
  100% {
    opacity: 0.5;
    transform: translate(-50%, -50%) scale(1);
  }
}

/* 成功消息样式 */
:deep(.success-message) {
  padding: 12px 20px;
  border-radius: 8px;
  background: linear-gradient(135deg, #2ecc71, #27ae60);
  color: white;
  box-shadow: 0 4px 12px rgba(46, 204, 113, 0.4);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .user-info {
    padding: 10px;
  }
  
  .avatar-frame {
    width: 120px;
    height: 120px;
  }
  
  .avatar-glow {
    width: 140px;
    height: 140px;
  }
  
  .avatar-placeholder.large {
    font-size: 36px;
  }
  
  .user-name {
    font-size: 24px;
  }
  
  .action-buttons, .form-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .animated-button {
    width: 200px;
  }
  
  .info-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 5px;
  }
  
  .info-value {
    max-width: 100%;
    text-align: left;
  }
  
  .gender-radio {
    flex-direction: column;
    gap: 10px;
  }
}
</style>