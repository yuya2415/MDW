<template>
  <div class="write-dairy-container">
    <!-- 左侧时间区域 -->
    <div class="time-sidebar">
      <div class="time-card">
        <div class="current-date">
          <div class="date-number">{{ currentDay }}</div>
          <div class="date-info">
            <div class="month-year">{{ currentMonthYear }}</div>
            <div class="weekday">{{ currentWeekday }}</div>
          </div>
        </div>
        <div class="current-time">
          <div class="time-display">{{ currentTime }}</div>
          <div class="time-label">当前时间</div>
        </div>
        <div class="writing-stats">
          <div class="stat-item">
            <div class="stat-value">{{ wordCount }}</div>
            <div class="stat-label">字数</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ characterCount }}</div>
            <div class="stat-label">字符</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ readingTime }}</div>
            <div class="stat-label">阅读时间(分钟)</div>
          </div>
        </div>
        <div class="inspiration-quote">
          <div class="quote-icon">💭</div>
          <p class="quote-text">{{ dailyQuote.text }}</p>
          <p class="quote-author">—— {{ dailyQuote.author }}</p>
        </div>
      </div>
    </div>

    <!-- 右侧编辑区域 -->
    <div class="editor-main">
      <el-card class="dairy-card">
        <!-- 自定义卡片头部，确保按钮始终可见 -->
        <div class="custom-card-header">
          <div class="header-content">
            <div class="title-with-icon">
              <i class="icon-pen"></i>
              <h2>书写日记</h2>
            </div>
            <span class="subtitle">记录生活中的美好时刻</span>
          </div>
          <div class="header-actions">
            <el-button 
              type="primary" 
              @click="toggleFold"
              class="fold-btn"
              :icon="isFolded ? EditPen : Notebook"
            >
              {{ isFolded ? '翻开' : '合上' }}
            </el-button>
          </div>
        </div>
        
        <!-- 编辑区域 - 合上时隐藏 -->
        <div class="editor-content" v-if="!isFolded">
          <el-form
            :model="dairyForm"
            :rules="dairyRules"
            ref="dairyFormRef"
            label-width="90px"
            class="dairy-form"
          >
            <el-form-item label="日记标题" prop="title">
              <el-input
                v-model="dairyForm.title"
                placeholder="给这篇日记起个名字吧..."
                maxlength="100"
                show-word-limit
                class="title-input"
              >
                <template #prefix>
                  <i class="icon-title"></i>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item label="日记内容" prop="content">
              <div class="content-editor">
                <el-input
                  v-model="dairyForm.content"
                  type="textarea"
                  :rows="14"
                  placeholder="写下今天的故事..."
                  maxlength="5000"
                  show-word-limit
                  resize="none"
                  class="content-textarea"
                  @input="onContentChange"
                />
                <div class="editor-tools">
                  <div class="progress-indicator">
                    <div class="progress-bar">
                      <div 
                        class="progress-fill" 
                        :style="{ width: progressPercentage + '%' }"
                      ></div>
                    </div>
                    <div class="progress-text">
                      {{ progressPercentage }}% 完成
                    </div>
                  </div>
                  <div class="editor-actions">
                    <el-button 
                      text 
                      :icon="MagicStick" 
                      title="灵感提示"
                      @click="showInspiration"
                      class="action-btn"
                    >
                    </el-button>
                    <el-button 
                      text 
                      :icon="Clock" 
                      title="插入时间"
                      @click="insertTimestamp"
                      class="action-btn"
                    >
                    </el-button>
                  </div>
                </div>
              </div>
            </el-form-item>
            
            <el-form-item class="form-actions">
              <el-button
                type="primary"
                @click="handleSubmit"
                :loading="loading"
                :icon="Check"
                class="save-btn"
              >
                <span>保存日记</span>
              </el-button>
              <el-button 
                @click="handleReset" 
                :icon="Refresh"
                class="reset-btn"
              >
                重置
              </el-button>
              <el-button 
                @click="handlePreview" 
                :icon="View"
                class="preview-btn"
              >
                预览
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 合上状态下的提示 -->
        <div class="folded-content" v-else>
          <div class="folded-hint">
            <div class="hint-content">
              <i class="hint-icon">📝</i>
              <h3>日记已合上</h3>
              <p>点击上方"翻开"按钮继续编辑您的日记</p>
              <div class="hint-stats">
                <span>当前字数: {{ wordCount }}</span>
                <span>进度: {{ progressPercentage }}%</span>
              </div>
            </div>
          </div>
        </div>
      </el-card>
    </div>
    
    <!-- 预览模态框 -->
    <el-dialog 
      v-model="showPreview" 
      title="日记预览" 
      width="60%"
      class="preview-dialog"
    >
      <div class="preview-content">
        <h2 class="preview-title">{{ dairyForm.title || '无标题' }}</h2>
        <div class="preview-meta">
          <span class="preview-date">{{ formattedDate }}</span>
        </div>
        <div class="preview-text">
          {{ dairyForm.content || '暂无内容' }}
        </div>
      </div>
    </el-dialog>

    <!-- 灵感提示 -->
    <div class="inspiration-tooltip" :class="{ 'show': showInspirationTip }">
      <div class="tooltip-content">
        {{ inspirationTip }}
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { Check, Refresh, View, MagicStick, Clock, Notebook, EditPen } from '@element-plus/icons-vue'
import { writeDairy } from '../api'
import { ElMessage } from 'element-plus'

const dairyFormRef = ref()
const loading = ref(false)
const isFolded = ref(false)
const showPreview = ref(false)
const showInspirationTip = ref(false)
const inspirationTip = ref('')

const dairyForm = reactive({
  title: '',
  content: ''
})

// 时间相关数据
const currentTime = ref('')
const currentDay = ref('')
const currentMonthYear = ref('')
const currentWeekday = ref('')
const timeInterval = ref(null)

// 写作统计
const wordCount = ref(0)
const characterCount = ref(0)
const readingTime = ref(0)

// 每日名言
const dailyQuote = ref({
  text: '日记是写给未来的自己，记录着生命中的每一个重要时刻。',
  author: '佚名'
})

// 灵感提示列表
const inspirationTips = [
  '今天有什么让你感到开心的小事吗？',
  '描述一下今天遇到的让你印象深刻的人或事。',
  '今天学到了什么新知识或技能？',
  '有什么想法或计划想要记录下来？',
  '今天的心情如何？是什么影响了你的情绪？',
  '描述一下今天的天气和它带给你的感受。',
  '今天是否有什么值得感恩的事情？',
  '有没有遇到什么挑战，你是如何应对的？'
]

const dairyRules = {
  title: [
    { required: true, message: '请输入日记标题', trigger: 'blur' },
    { min: 1, max: 100, message: '标题长度在 1 到 100 个字符', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入日记内容', trigger: 'blur' },
    { min: 1, max: 5000, message: '内容长度在 1 到 5000 个字符', trigger: 'blur' }
  ]
}

// 计算属性
const progressPercentage = computed(() => {
  const maxChars = 5000
  return Math.min(Math.round((dairyForm.content.length / maxChars) * 100), 100)
})

const formattedDate = computed(() => {
  const now = new Date()
  return now.toLocaleDateString('zh-CN', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    weekday: 'long'
  })
})

// 方法
const updateTime = () => {
  const now = new Date()
  currentTime.value = now.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  })
  
  currentDay.value = now.getDate()
  currentMonthYear.value = now.toLocaleDateString('zh-CN', { 
    month: 'long', 
    year: 'numeric'
  })
  currentWeekday.value = now.toLocaleDateString('zh-CN', { weekday: 'long' })
}

const onContentChange = () => {
  // 计算字数（中文字符算一个字，英文单词按空格分割）
  const text = dairyForm.content
  characterCount.value = text.length
  
  // 简单的中英文混合字数统计
  const chineseChars = text.match(/[\u4e00-\u9fa5]/g) || []
  const englishWords = text.match(/\b[a-zA-Z]+\b/g) || []
  wordCount.value = chineseChars.length + englishWords.length
  
  // 计算阅读时间（按平均阅读速度200字/分钟）
  readingTime.value = Math.max(1, Math.ceil(wordCount.value / 200))
}

const toggleFold = () => {
  isFolded.value = !isFolded.value
}

const showInspiration = () => {
  const randomIndex = Math.floor(Math.random() * inspirationTips.length)
  inspirationTip.value = inspirationTips[randomIndex]
  showInspirationTip.value = true
  
  setTimeout(() => {
    showInspirationTip.value = false
  }, 3000)
}

const insertTimestamp = () => {
  const now = new Date()
  const timestamp = now.toLocaleTimeString('zh-CN', { 
    hour: '2-digit', 
    minute: '2-digit'
  })
  
  if (dairyForm.content) {
    dairyForm.content += `\n[${timestamp}] `
  } else {
    dairyForm.content = `[${timestamp}] `
  }
  
  ElMessage.info('已插入时间戳')
}

const handleSubmit = async () => {
  if (!dairyFormRef.value) return
  
  try {
    await dairyFormRef.value.validate()
    loading.value = true
    
    // 添加保存动画效果
    await new Promise(resolve => setTimeout(resolve, 800))
    await writeDairy(dairyForm)
    
    ElMessage.success({
      message: '日记保存成功',
      duration: 2000,
      showClose: true,
      customClass: 'success-message'
    })
    
    handleReset()
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error('保存失败，请重试')
  } finally {
    loading.value = false
  }
}

const handleReset = async () => {
  // 显示确认对话框
  try {
    await ElMessageBox.confirm('确定要重置表单吗？所有内容将会丢失。', '确认重置', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 彻底重置方法
    // 1. 直接重置响应式数据
    dairyForm.title = ''
    dairyForm.content = ''
    
    // 2. 强制重新创建表单引用
    if (dairyFormRef.value) {
      // 清除所有验证状态
      dairyFormRef.value.clearValidate()
      
      // 强制重新验证空值
      setTimeout(() => {
        dairyFormRef.value.validate(() => {})
      }, 100)
    }
    
    // 3. 重置统计
    wordCount.value = 0
    characterCount.value = 0
    readingTime.value = 0
    
    // 4. 确保 DOM 更新
    await nextTick()
    
    // 5. 再次检查并重置
    if (dairyForm.title || dairyForm.content) {
      dairyForm.title = ''
      dairyForm.content = ''
    }
    
    ElMessage.success('表单已重置成功')
    
  } catch (error) {
    // 用户取消重置
    console.log('用户取消重置')
  }
}

const handlePreview = () => {
  if (!dairyForm.title && !dairyForm.content) {
    ElMessage.warning('请先填写日记内容')
    return
  }
  showPreview.value = true
}

// 生命周期
onMounted(() => {
  updateTime()
  timeInterval.value = setInterval(updateTime, 1000)
  
  // 组件挂载后添加动画类
  setTimeout(() => {
    const card = document.querySelector('.dairy-card')
    if (card) {
      card.classList.add('mounted')
    }
  }, 100)
})

onUnmounted(() => {
  if (timeInterval.value) {
    clearInterval(timeInterval.value)
  }
})
</script>

<style scoped>
.write-dairy-container {
  display: flex;
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
  gap: 20px;
}

/* 左侧时间区域 */
.time-sidebar {
  flex: 0 0 300px;
  display: flex;
  flex-direction: column;
}

.time-card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  height: fit-content;
  animation: slideInLeft 0.6s ease-out;
}

.current-date {
  display: flex;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.date-number {
  font-size: 48px;
  font-weight: 700;
  color: #3498db;
  margin-right: 12px;
  line-height: 1;
}

.date-info {
  display: flex;
  flex-direction: column;
}

.month-year {
  font-size: 16px;
  color: #2c3e50;
  font-weight: 600;
}

.weekday {
  font-size: 14px;
  color: #7f8c8d;
  margin-top: 4px;
}

.current-time {
  text-align: center;
  margin-bottom: 24px;
  padding: 16px;
  background: linear-gradient(135deg, #3498db, #2980b9);
  border-radius: 12px;
  color: white;
}

.time-display {
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 8px;
  font-family: 'Courier New', monospace;
}

.time-label {
  font-size: 14px;
  opacity: 0.9;
}

.writing-stats {
  display: flex;
  justify-content: space-between;
  margin-bottom: 24px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.stat-item {
  text-align: center;
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: #3498db;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: #7f8c8d;
}

.inspiration-quote {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 12px;
  border-left: 4px solid #3498db;
}

.quote-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.quote-text {
  font-style: italic;
  color: #2c3e50;
  line-height: 1.5;
  margin-bottom: 8px;
}

.quote-author {
  text-align: right;
  color: #7f8c8d;
  font-size: 12px;
}

/* 右侧编辑区域 */
.editor-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.dairy-card {
  border-radius: 16px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  opacity: 0;
  transform: translateY(20px);
  flex: 1;
  position: relative;
  overflow: hidden;
}

.dairy-card.mounted {
  opacity: 1;
  transform: translateY(0);
}

/* 自定义卡片头部 - 始终显示 */
.custom-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
  background: white;
}

.header-content {
  display: flex;
  flex-direction: column;
}

.title-with-icon {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 4px;
}

.title-with-icon h2 {
  margin: 0;
  color: #2c3e50;
  font-weight: 600;
  background: linear-gradient(135deg, #3498db, #8e44ad);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.subtitle {
  font-size: 14px;
  color: #7f8c8d;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.fold-btn {
  transition: all 0.3s ease;
}

.fold-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.icon-pen {
  display: inline-block;
  width: 24px;
  height: 24px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%233498db"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>') no-repeat center;
}

.dairy-form {
  padding: 0 8px;
}

/* 编辑器内容区域 */
.editor-content {
  padding: 20px;
  transition: all 0.5s ease;
}

/* 合上内容区域 */
.folded-content {
  padding: 40px 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

/* 合上状态提示 */
.folded-hint {
  text-align: center;
  width: 100%;
}

.hint-content {
  padding: 20px;
}

.hint-icon {
  font-size: 48px;
  display: block;
  margin-bottom: 16px;
}

.hint-content h3 {
  margin: 0 0 12px 0;
  color: #2c3e50;
  font-weight: 600;
}

.hint-content p {
  color: #7f8c8d;
  margin-bottom: 20px;
}

.hint-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  font-size: 14px;
  color: #3498db;
  font-weight: 500;
}

/* 输入框样式 */
.title-input :deep(.el-input__inner) {
  padding-left: 36px;
  font-size: 16px;
  font-weight: 500;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.title-input :deep(.el-input__inner:focus) {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.icon-title {
  display: inline-block;
  width: 16px;
  height: 16px;
  background: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23999"><path d="M5 4v3h5.5v12h3V7H19V4z"/></svg>') no-repeat center;
}

/* 内容编辑器 */
.content-editor {
  position: relative;
}

.content-textarea :deep(.el-textarea__inner) {
  border-radius: 10px;
  padding: 16px;
  font-size: 15px;
  line-height: 1.6;
  font-family: 'Helvetica Neue', Arial, sans-serif;
  transition: all 0.3s ease;
}

.content-textarea :deep(.el-textarea__inner:focus) {
  border-color: #3498db;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.editor-tools {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
}

.progress-indicator {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  width: 120px;
  height: 6px;
  background: #ecf0f1;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #3498db, #2ecc71);
  border-radius: 3px;
  transition: width 0.5s ease;
}

.progress-text {
  font-size: 13px;
  color: #7f8c8d;
  font-weight: 500;
}

.editor-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  transition: all 0.3s ease;
}

.action-btn:hover {
  transform: scale(1.1);
  color: #3498db;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-top: 30px;
}

.save-btn, .reset-btn, .preview-btn {
  padding: 10px 24px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.save-btn {
  background: linear-gradient(135deg, #3498db, #2980b9);
  border: none;
  color: white;
  font-weight: 500;
}

.save-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.4);
}

.reset-btn:hover, .preview-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

/* 预览对话框 */
.preview-content {
  padding: 10px;
}

.preview-title {
  text-align: center;
  margin-bottom: 20px;
  color: #2c3e50;
  border-bottom: 2px solid #ecf0f1;
  padding-bottom: 10px;
}

.preview-meta {
  display: flex;
  justify-content: center;
  margin-bottom: 25px;
  color: #7f8c8d;
  font-size: 14px;
}

.preview-text {
  line-height: 1.8;
  font-size: 15px;
  white-space: pre-wrap;
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #3498db;
}

/* 灵感提示 */
.inspiration-tooltip {
  position: fixed;
  bottom: 20px;
  right: 20px;
  background: #2c3e50;
  color: white;
  padding: 12px 16px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(100px);
  opacity: 0;
  transition: all 0.5s ease;
  max-width: 300px;
  z-index: 1000;
}

.inspiration-tooltip.show {
  transform: translateY(0);
  opacity: 1;
}

.tooltip-content {
  font-size: 14px;
  line-height: 1.4;
}

/* 动画定义 */
@keyframes slideInLeft {
  from {
    opacity: 0;
    transform: translateX(-30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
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
  .write-dairy-container {
    flex-direction: column;
    padding: 10px;
  }
  
  .time-sidebar {
    flex: none;
    width: 100%;
  }
  
  .custom-card-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .form-actions .el-button {
    width: 100%;
  }
}
</style>