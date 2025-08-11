<template>
  <div class="users">
    <div class="header">
      <h1>用户管理</h1>
      <div class="actions">
        <button 
          class="batch-btn" 
          :disabled="selectedUsers.length === 0"
          @click="handleBatchToggle"
        >
          批量{{ getBatchButtonText() }}
        </button>
      </div>
    </div>

    <!-- 用户表格 -->
    <div class="table-container">
      <table class="user-table">
        <thead>
          <tr>
            <th>
              <input 
                type="checkbox" 
                :checked="isAllSelected"
                @change="toggleSelectAll"
              >
            </th>
            <th>账号</th>
            <th>姓名</th>
            <th>性别</th>
            <th>积分</th>
            <th>邮箱</th>
            <th>注册时间</th>
            <th>禁用状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in userList" :key="user.id">
            <td>
              <input 
                type="checkbox" 
                :value="user.id"
                v-model="selectedUsers"
              >
            </td>
            <td>{{ user.account }}</td>
            <td>{{ user.account }}</td>
            <td>{{ user.sex }}</td>
            <td>{{ user.integral }}</td>
            <td>{{ user.email }}</td>
            <td>{{ formatDate(user.regtime) }}</td>
            <td>
              <span 
                class="status-badge"
                :class="{ 'disabled': user.disable === 1 }"
              >
                {{ user.disable === 1 ? '禁用' : '正常' }}
              </span>
            </td>
            <td>
              <button class="detail-btn" @click="showUserDetail(user)">
                详情
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页组件 -->
    <div class="pagination-container">
      <div class="pagination-info">
        共 {{ total }} 条记录，当前第 {{ currentPage }} 页
      </div>
      <div class="pagination">
        <button 
          class="page-btn"
          :disabled="currentPage === 1"
          @click="changePage(currentPage - 1)"
        >
          上一页
        </button>
        <button 
          v-for="page in pageNumbers" 
          :key="page"
          class="page-btn"
          :class="{ 'active': page === currentPage }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>
        <button 
          class="page-btn"
          :disabled="currentPage === totalPages"
          @click="changePage(currentPage + 1)"
        >
          下一页
        </button>
      </div>
    </div>

    <!-- 用户详情弹窗 -->
    <div v-if="showDetailModal" class="modal-overlay" @click="closeDetailModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>用户详情</h3>
          <button class="close-btn" @click="closeDetailModal">&times;</button>
        </div>
        <div class="modal-body" v-if="selectedUser">
          <div class="detail-item">
            <label>ID:</label>
            <span>{{ selectedUser.id }}</span>
          </div>
          <div class="detail-item">
            <label>账号:</label>
            <span>{{ selectedUser.account }}</span>
          </div>
          <div class="detail-item">
            <label>密码:</label>
            <span>{{ selectedUser.password }}</span>
          </div>
          <div class="detail-item">
            <label>性别:</label>
            <span>{{ selectedUser.sex }}</span>
          </div>
          <div class="detail-item">
            <label>积分:</label>
            <span>{{ selectedUser.integral }}</span>
          </div>
          <div class="detail-item">
            <label>邮箱:</label>
            <span>{{ selectedUser.email }}</span>
          </div>
          <div class="detail-item">
            <label>注册时间:</label>
            <span>{{ formatDate(selectedUser.regtime) }}</span>
          </div>
          <div class="detail-item">
            <label>状态:</label>
            <span 
              class="status-badge"
              :class="{ 'disabled': selectedUser.disable === 1 }"
            >
              {{ selectedUser.disable === 1 ? '禁用' : '正常' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'UsersList',
  data() {
    return {
      userList: [],
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      selectedUsers: [],
      showDetailModal: false,
      selectedUser: null,
      loading: false
    }
  },
  computed: {
    isAllSelected() {
      return this.userList.length > 0 && this.selectedUsers.length === this.userList.length
    },
    pageNumbers() {
      const pages = []
      const maxPages = Math.min(5, this.totalPages)
      let start = Math.max(1, this.currentPage - Math.floor(maxPages / 2))
      let end = Math.min(this.totalPages, start + maxPages - 1)
      
      if (end - start + 1 < maxPages) {
        start = Math.max(1, end - maxPages + 1)
      }
      
      for (let i = start; i <= end; i++) {
        pages.push(i)
      }
      return pages
    }
  },
  mounted() {
    this.fetchUserList()
  },
  methods: {
    async fetchUserList() {
      this.loading = true
      try {
        // 使用完整的URL路径，您可以根据实际后端地址修改
        const params= new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/pageList',params)
        console.log(response.data)
        if (response.data.code === 200) {
          const data = response.data.data
          this.userList = data.list
          this.total = data.total
          this.totalPages = data.pages
          this.currentPage = data.pageNum
        } else {
          console.error('获取用户列表失败:', response.data.msg)
        }
      } catch (error) {
        console.error('请求失败:', error)
        // 模拟数据用于演示
        this.loadMockData()
      } finally {
        this.loading = false
      }
    },
    
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page
        this.selectedUsers = []
        this.fetchUserList()
      }
    },
    
    toggleSelectAll() {
      if (this.isAllSelected) {
        this.selectedUsers = []
      } else {
        this.selectedUsers = this.userList.map(user => user.id)
      }
    },
    
    getBatchButtonText() {
      const hasDisabled = this.selectedUsers.some(id => {
        const user = this.userList.find(u => u.id === id)
        return user && user.disable === 1
      })
      return hasDisabled ? '启用' : '禁用'
    },
    
    handleBatchToggle() {
      if (this.selectedUsers.length === 0) return
      
      const hasDisabled = this.selectedUsers.some(id => {
        const user = this.userList.find(u => u.id === id)
        return user && user.disable === 1
      })
      
      const action = hasDisabled ? '启用' : '禁用'
      if (confirm(`确定要${action}选中的 ${this.selectedUsers.length} 个用户吗？`)) {
        // 这里可以调用批量操作API
        console.log(`${action}用户:`, this.selectedUsers)
        // 模拟操作成功
        this.selectedUsers = []
        this.fetchUserList()
      }
    },
    
    showUserDetail(user) {
      this.selectedUser = user
      this.showDetailModal = true
    },
    
    closeDetailModal() {
      this.showDetailModal = false
      this.selectedUser = null
    },
    
    formatDate(dateString) {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleDateString('zh-CN')
    },
    
    loadMockData() {
      // 模拟后端返回的数据结构
      const mockData = {
        code: 200,
        msg: '查询成功',
        data: {
          pageNum: this.currentPage,
          pageSize: this.pageSize,
          size: 5,
          startRow: (this.currentPage - 1) * this.pageSize + 1,
          endRow: this.currentPage * this.pageSize,
          total: 25,
          pages: 5,
          list: [
            {
              id: 1,
              account: 'admin',
              password: '123456',
              sex: '男',
              integral: 100,
              email: 'admin@163.com',
              disable: 0,
              regtime: '2021-05-01'
            },
            {
              id: 2,
              account: 'user1',
              password: '123456',
              sex: '女',
              integral: 50,
              email: 'user1@163.com',
              disable: 0,
              regtime: '2021-05-02'
            },
            {
              id: 3,
              account: 'user2',
              password: '123456',
              sex: '男',
              integral: 75,
              email: 'user2@163.com',
              disable: 1,
              regtime: '2021-05-03'
            },
            {
              id: 4,
              account: 'user3',
              password: '123456',
              sex: '女',
              integral: 30,
              email: 'user3@163.com',
              disable: 0,
              regtime: '2021-05-04'
            },
            {
              id: 5,
              account: 'user4',
              password: '123456',
              sex: '男',
              integral: 200,
              email: 'user4@163.com',
              disable: 0,
              regtime: '2021-05-05'
            }
          ]
        }
      }
      
      this.userList = mockData.data.list
      this.total = mockData.data.total
      this.totalPages = mockData.data.pages
    }
  }
}
</script>

<style scoped>
.users {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.header h1 {
  color: #333;
  margin: 0;
  font-size: 24px;
}

.batch-btn {
  background: #007bff;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.batch-btn:hover:not(:disabled) {
  background: #0056b3;
}

.batch-btn:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.table-container {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  overflow: hidden;
  margin-bottom: 20px;
}

.user-table {
  width: 100%;
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.user-table th {
  background: #f8f9fa;
  font-weight: 600;
  color: #333;
}

.user-table tbody tr:hover {
  background: #f8f9fa;
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  background: #007bff;
  color: white;
}

.status-badge.disabled {
  background: #6c757d;
}

.detail-btn {
  background: #28a745;
  color: white;
  border: none;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 12px;
}

.detail-btn:hover {
  background: #218838;
}

.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
}

.pagination-info {
  color: #666;
  font-size: 14px;
}

.pagination {
  display: flex;
  gap: 5px;
}

.page-btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  border-radius: 4px;
  font-size: 14px;
}

.page-btn:hover:not(:disabled) {
  background: #f8f9fa;
}

.page-btn.active {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.page-btn:disabled {
  background: #f8f9fa;
  color: #ccc;
  cursor: not-allowed;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 8px;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h3 {
  margin: 0;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.close-btn:hover {
  color: #333;
}

.modal-body {
  padding: 20px;
}

.detail-item {
  display: flex;
  margin-bottom: 15px;
  align-items: center;
}

.detail-item label {
  font-weight: 600;
  color: #333;
  width: 100px;
  flex-shrink: 0;
}

.detail-item span {
  color: #666;
  flex: 1;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 15px;
    align-items: center;
  }
  
  .user-table {
    font-size: 14px;
  }
  
  .user-table th,
  .user-table td {
    padding: 8px;
  }
}
</style> 