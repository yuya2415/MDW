<template>
  <div id="app">
    <template v-if="$route.path === '/login' || $route.path === '/register'">
      <router-view />
    </template>
    
    <!-- 主应用布局 -->
    <template v-else>
      <el-container>
        <el-header>
          <el-menu
            mode="horizontal"
            :default-active="$route.path"
            router
            style="border-bottom: none;"
          >
            <el-menu-item index="/dairy">
              <el-icon><Notebook /></el-icon>
              <span>日记本</span>
            </el-menu-item>
            <el-menu-item index="/write">
              <el-icon><Edit /></el-icon>
              <span>书写</span>
            </el-menu-item>
            <el-menu-item index="/user">
              <el-icon><User /></el-icon>
              <span>日记主人</span>
            </el-menu-item>
            <!-- 修复后的退出登录按钮 -->
            <el-menu-item 
              style="margin-left: auto;" 
              @click.native="logout"
            >
              <el-icon><SwitchButton /></el-icon>
              <span>退出登录</span>
            </el-menu-item>
          </el-menu>
        </el-header>
        
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </template>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useUserStore } from './store'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Notebook, Edit, User, SwitchButton } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const logout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消'
    })
    
    // 使用 clearUser 方法清除所有用户信息
    userStore.clearUser()
    
    // 跳转到登录页面
    router.push('/login')
    
    ElMessage.success('已退出登录')
  } catch (error) {
    // 用户取消退出，不做任何操作
    console.log('用户取消退出登录')
  }
}
</script>

<style>
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
}

.el-header {
  padding: 0;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.el-main {
  padding: 20px;
  min-height: calc(100vh - 60px);
}
</style>