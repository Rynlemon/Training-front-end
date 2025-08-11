<template>
  <div class="dashboard">
    <div class="admin-container">
      <!-- 左侧菜单 -->
      <SidebarMenu />
      
      <!-- 右侧内容区 -->
      <div class="main-content">
        <div class="header">
          <div class="user-info">
            <span>欢迎，{{ username }}</span>
            <button @click="logout" class="logout-btn">
              <i class="fas fa-sign-out-alt"></i>
              退出登录
            </button>
          </div>
        </div>
        
        <router-view />
      </div>
    </div>
  </div>
</template>

<script>
import SidebarMenu from '@/components/Sidebar.vue'

export default {
  name: 'DashboardPage',
  components: {
    SidebarMenu
  },
  data() {
    return {
      username: localStorage.getItem('username') || 'Admin'
    }
  },
  methods: {
    logout() {
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('username')
      this.$router.push('/login')
    }
  },
  mounted() {
    // 检查登录状态
    if (localStorage.getItem('isLoggedIn') !== 'true') {
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.dashboard {
  min-height: 100vh;
}

.admin-container {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  background-color: #f5f5f5;
  margin: 20px;
  border-radius: 10px;
  box-shadow: 0 0 20px rgba(0,0,0,0.1);
  overflow: hidden;
}

.header {
  background: white;
  padding: 15px 20px;
  border-bottom: 1px solid #e1e5e9;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-info span {
  color: #333;
  font-weight: 500;
}

.logout-btn {
  background: #dc3545;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 5px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.logout-btn:hover {
  background: #c82333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .admin-container {
    flex-direction: column;
  }
  
  .main-content {
    order: 1;
    margin: 10px;
  }
}
</style> 