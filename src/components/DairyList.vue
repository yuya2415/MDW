<template>
  <div class="dairy-list-container">
    <div class="layout-wrapper">
      <!-- 左侧搜索栏 -->
      <div class="search-sidebar">
        <div class="search-card">
          <h3 class="search-title">搜索日记</h3>
          <el-form :model="searchForm" label-width="60px">
            <el-form-item label="标题">
              <el-input
                v-model="searchForm.title"
                placeholder="搜索标题"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item label="内容">
              <el-input
                v-model="searchForm.content"
                placeholder="搜索内容"
                clearable
                size="small"
              />
            </el-form-item>
            <el-form-item class="search-actions">
              <el-button 
                type="primary" 
                @click="handleSearch" 
                :icon="Search"
                size="small"
                class="animated-button"
              >
                搜索
              </el-button>
              <el-button 
                @click="handleReset" 
                :icon="Refresh"
                size="small"
                class="animated-button secondary"
              >
                重置
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 统计信息 -->
        <div class="stats-card">
          <h4>统计信息</h4>
          <div class="stat-item">
            <el-icon class="stat-icon"><Notebook /></el-icon>
            <span class="stat-text">日记总数: {{ totalDiaryCount }} 篇</span>
          </div>
          <div class="stat-item" v-if="tableData.length > 0">
            <el-icon class="stat-icon"><Document /></el-icon>
            <span class="stat-text">当前页: {{ currentPage }} / {{ totalPages }}</span>
          </div>
          <div class="search-status" v-if="isSearching">
            <el-tag type="info" size="small">搜索模式</el-tag>
            <div class="search-result">找到 {{ searchTotal }} 篇日记</div>
          </div>
        </div>
        
        <!-- 每页显示数量设置 -->
        <div class="page-size-setting">
          <h4>显示设置</h4>
          <el-select 
            v-model="pagination.pageSize" 
            @change="handleSizeChange"
            size="small"
            style="width: 100%;"
          >
            <el-option
              v-for="size in pageSizes"
              :key="size"
              :label="`每页 ${size} 篇`"
              :value="size"
            />
          </el-select>
        </div>
      </div>

      <!-- 右侧日记内容区域 -->
      <div class="dairy-content">
        <!-- 加载状态 -->
        <div v-if="loading" class="loading-container">
          <el-skeleton :rows="5" animated />
          <div class="loading-text">正在加载日记...</div>
        </div>

        <!-- 日记列表 -->
        <div v-else-if="tableData.length > 0" class="dairy-list-area">
          <transition-group name="page-flip" tag="div" class="dairy-transition-container">
            <div 
              v-for="dairy in tableData" 
              :key="dairy.dairy_id"
              class="dairy-item"
            >
              <el-card class="dairy-card" shadow="hover">
                <!-- 日期区域 -->
                <div class="dairy-date">
                  <el-icon class="date-icon"><Calendar /></el-icon>
                  <span class="date-text">{{ formatDate(dairy.time) }}</span>
                  <span class="dairy-id">#{{ dairy.dairy_id }}</span>
                </div>
                
                <!-- 标题和内容 -->
                <div class="dairy-body">
                  <h3 class="dairy-title">{{ dairy.title || '无标题' }}</h3>
                  <div class="dairy-content-text">
                    {{ dairy.content || '暂无内容' }}
                  </div>
                </div>
                
                <!-- 操作按钮 -->
                <div class="dairy-actions">
                  <el-button
                    type="danger"
                    @click="handleDelete(dairy.dairy_id)"
                    :icon="Delete"
                    size="small"
                    class="animated-button danger"
                  >
                    删除
                  </el-button>
                </div>
              </el-card>
            </div>
          </transition-group>

          <!-- 分页 -->
          <div class="pagination-container">
            <el-pagination
              v-model:current-page="currentPage"
              :page-size="pagination.pageSize"
              :page-sizes="pageSizes"
              :total="isSearching ? searchTotal : totalDiaryCount"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
              class="custom-pagination"
            />
          </div>
        </div>

        <!-- 空状态 -->
        <div v-else class="empty-state">
          <el-empty :description="isSearching ? '未找到符合条件的日记' : '暂无日记'" />
          <div class="empty-actions" v-if="!isSearching">
            <el-button type="primary" @click="$router.push('/write')" :icon="Edit">
              去写第一篇日记
            </el-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Search, Refresh, Delete, Calendar, Notebook, Document, Edit } from '@element-plus/icons-vue'
import { getDairyList, deleteDairy, getDairyCount, getDairyListTotal } from '../api'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()

const loading = ref(false)
const tableData = ref([])
const searchTotal = ref(0) // 搜索结果总数
const totalDiaryCount = ref(0) // 所有日记总数
const isSearching = ref(false) // 是否处于搜索模式

const searchForm = reactive({
  title: '',
  content: ''
})

const pagination = ref({
  page: 0, // 后端从0开始
  pageSize: 5 // 默认一页5篇
})

const pageSizes = [1, 5, 10, 20, 50]

// 计算属性：当前页码（用于显示，从1开始）
const currentPage = computed({
  get: () => pagination.value.page + 1,
  set: (value) => {
    pagination.value.page = value - 1
  }
})

// 计算属性：总页数
const totalPages = computed(() => {
  const total = isSearching.value ? searchTotal.value : totalDiaryCount.value
  return Math.ceil(total / pagination.value.pageSize)
})

// 监听搜索条件变化
watch(
  () => [searchForm.title, searchForm.content],
  () => {
    // 当搜索条件为空时，自动退出搜索模式
    if (!searchForm.title && !searchForm.content && isSearching.value) {
      handleReset()
    }
  }
)

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '未知日期'
  try {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'long'
    })
  } catch (error) {
    return dateString
  }
}

// 获取日记总数
const fetchDairyCount = async () => {
  try {
    const res = await getDairyCount()
    totalDiaryCount.value = res.data
    console.log('日记总数:', totalDiaryCount.value)
  } catch (error) {
    console.error('获取日记总数失败:', error)
    ElMessage.error('获取日记总数失败')
  }
}

// 获取默认日记列表（所有日记）
const fetchDefaultDairyList = async () => {
  try {
    loading.value = true
    const params = {
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    }
    console.log('获取所有日记，参数:', params)
    
    const res = await getDairyListTotal(params)
    console.log('所有日记响应:', res)
    
    // 处理响应数据
    if (res && res.data) {
      if (res.data.dairyList) {
        tableData.value = res.data.dairyList
        // 使用接口返回的总数
        totalDiaryCount.value = res.data.total
        console.log('设置所有日记数据:', tableData.value.length, '篇，总数:', totalDiaryCount.value)
      } else {
        // 如果没有 dairyList 字段，可能是直接返回数组
        tableData.value = Array.isArray(res.data) ? res.data : []
        totalDiaryCount.value = tableData.value.length
      }
    } else {
      console.warn('响应数据为空')
      tableData.value = []
    }
  } catch (error) {
    console.error('获取所有日记失败:', error)
    ElMessage.error('获取日记列表失败')
    tableData.value = []
  } finally {
    loading.value = false
  }
}

// 获取搜索日记列表
const fetchSearchDairyList = async () => {
  try {
    loading.value = true
    const params = {
      ...searchForm,
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    }
    console.log('搜索日记，参数:', params)
    
    const res = await getDairyList(params)
    console.log('搜索响应:', res)
    
    if (res && res.data) {
      if (res.data.dairyList) {
        tableData.value = res.data.dairyList
        searchTotal.value = res.data.total
        console.log('设置搜索结果:', tableData.value.length, '篇，搜索总数:', searchTotal.value)
      } else {
        tableData.value = Array.isArray(res.data) ? res.data : []
        searchTotal.value = tableData.value.length
      }
    } else {
      tableData.value = []
      searchTotal.value = 0
    }
  } catch (error) {
    console.error('搜索日记失败:', error)
    ElMessage.error('搜索失败')
    tableData.value = []
    searchTotal.value = 0
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  // 检查是否有搜索条件
  if (!searchForm.title && !searchForm.content) {
    ElMessage.warning('请输入搜索条件')
    return
  }
  
  isSearching.value = true
  pagination.value.page = 0 // 重置到第一页
  fetchSearchDairyList()
}

// 重置搜索
const handleReset = () => {
  searchForm.title = ''
  searchForm.content = ''
  isSearching.value = false
  pagination.value.page = 0 // 重置到第一页
  fetchDefaultDairyList()
}

// 删除日记
const handleDelete = async (id) => {
  try {
    await ElMessageBox.confirm('确定要删除这篇日记吗？此操作不可恢复。', '提示', {
      type: 'warning',
      confirmButtonText: '确定删除',
      cancelButtonText: '取消'
    })
    
    await deleteDairy(id)
    ElMessage.success('删除成功')
    
    // 重新获取数据
    if (isSearching.value) {
      fetchSearchDairyList()
    } else {
      fetchDefaultDairyList()
    }
    fetchDairyCount() // 更新总日记数
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

// 分页大小改变
const handleSizeChange = (newSize) => {
  pagination.value.pageSize = newSize
  pagination.value.page = 0 // 重置到第一页
  if (isSearching.value) {
    fetchSearchDairyList()
  } else {
    fetchDefaultDairyList()
  }
}

// 当前页改变
const handleCurrentChange = (newPage) => {
  console.log('切换页码:', newPage, '实际请求页码:', newPage - 1)
  currentPage.value = newPage
  if (isSearching.value) {
    fetchSearchDairyList()
  } else {
    fetchDefaultDairyList()
  }
}

// 初始化数据
onMounted(() => {
  console.log('初始化日记列表...')
  fetchDefaultDairyList()
  fetchDairyCount()
})
</script>

<style scoped>
.dairy-list-container {
  padding: 20px;
  min-height: calc(100vh - 60px);
  background-color: #f5f7fa;
}

.layout-wrapper {
  display: flex;
  gap: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.search-sidebar {
  width: 280px;
  flex-shrink: 0;
}

.search-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.search-title {
  margin-top: 0;
  margin-bottom: 20px;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}

.search-actions {
  margin-bottom: 0;
}

.stats-card {
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
  position: relative;
}

.stats-card h4 {
  margin-top: 0;
  margin-bottom: 15px;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.stat-item:last-child {
  margin-bottom: 0;
}

.stat-icon {
  font-size: 16px;
}

.stat-icon:first-child {
  color: #409eff;
}

.stat-icon:last-child {
  color: #e6a23c;
}

.stat-text {
  color: #606266;
  font-size: 14px;
}

.search-status {
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.search-result {
  margin-top: 5px;
  font-size: 12px;
  color: #909399;
}

.page-size-setting {
  background: #fff;
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-size-setting h4 {
  margin-top: 0;
  margin-bottom: 10px;
  color: #606266;
  font-size: 14px;
}

.dairy-content {
  flex: 1;
  min-height: 600px;
  position: relative;
}

.loading-container {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.loading-text {
  margin-top: 15px;
  color: #909399;
}

.dairy-list-area {
  min-height: 400px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 300px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.empty-actions {
  margin-top: 20px;
}

.dairy-transition-container {
  position: relative;
  min-height: 400px;
}

.dairy-item {
  margin-bottom: 20px;
}

.dairy-card {
  border-radius: 12px;
  border: none;
  transition: all 0.3s ease;
  overflow: hidden;
}

.dairy-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.dairy-date {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 15px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin: -20px -20px 20px -20px;
}

.date-icon {
  font-size: 18px;
  margin-right: 8px;
}

.date-text {
  font-size: 16px;
  font-weight: 500;
  flex: 1;
}

.dairy-id {
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
}

.dairy-body {
  padding: 0 10px 20px 10px;
}

.dairy-title {
  margin: 0 0 15px 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  border-bottom: 1px solid #e4e7ed;
  padding-bottom: 10px;
}

.dairy-content-text {
  line-height: 1.6;
  color: #606266;
  white-space: pre-wrap;
  max-height: 300px;
  overflow-y: auto;
  padding-right: 5px;
}

.dairy-content-text::-webkit-scrollbar {
  width: 4px;
}

.dairy-content-text::-webkit-scrollbar-thumb {
  background: #c0c4cc;
  border-radius: 2px;
}

.dairy-actions {
  display: flex;
  justify-content: flex-end;
  padding: 15px 20px;
  border-top: 1px solid #f0f0f0;
  margin: 0 -20px -20px -20px;
}

.animated-button {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  border-radius: 6px;
  font-weight: 500;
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

.animated-button.secondary:hover {
  color: #409eff;
  border-color: #409eff;
}

.animated-button.danger:hover {
  color: #f56c6c;
  border-color: #f56c6c;
}

.pagination-container {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

.custom-pagination {
  background: #fff;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-flip-enter-active,
.page-flip-leave-active {
  transition: all 0.6s ease;
  position: absolute;
  width: 100%;
}

.page-flip-enter-from {
  opacity: 0;
  transform: translateX(30px) rotateY(-10deg);
}

.page-flip-leave-to {
  opacity: 0;
  transform: translateX(-30px) rotateY(10deg);
}

.page-flip-enter-to,
.page-flip-leave-from {
  opacity: 1;
  transform: translateX(0) rotateY(0);
}

@media (max-width: 768px) {
  .layout-wrapper {
    flex-direction: column;
  }
  
  .search-sidebar {
    width: 100%;
  }
  
  .dairy-content {
    min-height: auto;
  }
  
  .dairy-date {
    flex-direction: column;
    text-align: center;
    gap: 5px;
  }
  
  .date-icon {
    margin-right: 0;
  }
}
</style>