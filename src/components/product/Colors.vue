<template>
  <div>
    <!-- 主内容 -->
  <div class="colors">
      <div class="header">
        <div class="header-content">
          <h1>颜色管理</h1>
          <p class="subtitle">管理您的颜色信息</p>
        </div>
        <div class="actions">
          <button 
            class="batch-delete-btn" 
            @click="batchDelete"
            :disabled="selectedColors.length === 0"
          >
            <i class="fas fa-trash"></i>
            批量删除 ({{ selectedColors.length }})
          </button>
          <button 
            class="add-color-btn" 
            @click="showAddColorModal = true"
          >
            <i class="fas fa-plus"></i>
            新增颜色
          </button>
        </div>
      </div>

      <!-- 颜色表格 -->
      <div class="table-container">
        <table class="color-table">
          <thead>
            <tr>
              <th class="checkbox-col">
                <input 
                  type="checkbox" 
                  v-model="selectAll"
                  @change="toggleSelectAll"
                >
              </th>
              <th>序号</th>
              <th>颜色名称</th>
              <th>状态</th>
              <th>备注</th>
              <th class="action-col">操作</th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr>
              <td colspan="6" class="loading">
                <div class="loading-spinner">
                  <i class="fas fa-spinner fa-spin"></i>
                  加载中...
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="error">
            <tr>
              <td colspan="6" class="error">
                <div class="error-content">
                  <i class="fas fa-exclamation-triangle"></i>
                  <span>加载失败: {{ error }}</span>
                  <button @click="fetchColors" class="retry-btn">
                    <i class="fas fa-redo"></i>
                    重新加载
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="colors.length === 0">
            <tr>
              <td colspan="6" class="no-data">
                <div class="empty-state">
                  <i class="fas fa-tags"></i>
                  <p>暂无颜色信息</p>
                  <button @click="showAddColorModal = true" class="add-first-btn">
                    <i class="fas fa-plus"></i>
                    添加第一个颜色
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="color in colors" :key="color.colorId" class="color-row">
              <td class="checkbox-col">
                <input 
                  type="checkbox" 
                  v-model="selectedColors" 
                  :value="color.colorId"
                >
              </td>
              <td>{{ color.colorId }}</td>
              <td class="color-name">{{ color.colorName || '未设置' }}</td>
              <td>
                <button 
                  class="status-btn" 
                  :class="getStatusClass(color.colorDisabledStatus)"
                  @click="toggleStatus(color)"
                  :title="getStatusText(color.colorDisabledStatus)"
                >
                  {{ getStatusText(color.colorDisabledStatus) }}
                </button>
              </td>
              <td class="color-notes">{{ color.colorNotes || '无' }}</td>
              <td class="action-col">
                <div class="action-buttons">
                  <button 
                    class="edit-btn" 
                    @click="editColor(color)"
                    title="编辑"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button 
                    class="delete-btn" 
                    @click="deleteColor(color)"
                    title="删除"
                  >
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="pagination" v-if="totalPages > 1">
        <button 
          class="page-btn"
          :disabled="currentPage === 1"
          @click="changePage(currentPage - 1)"
        >
          <i class="fas fa-chevron-left"></i>
        </button>
        <button 
          v-for="page in pageNumbers" 
          :key="page"
          class="page-btn"
          :class="{ active: currentPage === page }"
          @click="changePage(page)"
        >
          {{ page }}
        </button>
        <button 
          class="page-btn"
          :disabled="currentPage === totalPages"
          @click="changePage(currentPage + 1)"
        >
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>
    <!-- 编辑弹窗 -->
    <div v-if="showEditColorModal" class="modal-overlay">
      <div class="modal beautified-modal">
        <button class="modal-close" @click="closeEditColorModal" title="关闭">×</button>
        <h2><i class="fas fa-edit modal-title-icon"></i> 编辑颜色</h2>
        <form @submit.prevent="submitEditColor">
          <div class="form-group beautified-form-group">
            <label>颜色名称 <span class="required">*</span></label>
            <input v-model="editColorForm.colorName" required placeholder="请输入颜色名称" />
          </div>
          <div class="form-group beautified-form-group">
            <label>状态 <span class="required">*</span></label>
            <select v-model.number="editColorForm.colorDisabledStatus" required>
              <option :value="0">启用</option>
              <option :value="1">禁用</option>
            </select>
          </div>
          <div class="form-group beautified-form-group">
            <label>备注</label>
            <textarea v-model="editColorForm.colorNotes" rows="2" placeholder="请输入备注（可选）" />
          </div>
          <div class="modal-actions beautified-modal-actions">
            <button type="submit" class="save-btn beautified-save-btn">保存</button>
            <button type="button" class="cancel-btn beautified-cancel-btn" @click="closeEditColorModal">取消</button>
          </div>
        </form>
      </div>
    </div>
    <!-- 新增颜色弹窗 -->
    <div v-if="showAddColorModal" class="modal-overlay">
      <div class="modal beautified-modal">
        <button class="modal-close" @click="closeAddColorModal" title="关闭">×</button>
        <h2><i class="fas fa-plus-circle modal-title-icon"></i> 新增颜色</h2>
        <form @submit.prevent="submitAddColor">
          <div class="form-group beautified-form-group">
            <label>颜色名称 <span class="required">*</span></label>
            <input v-model="addColorForm.colorName" required placeholder="请输入颜色名称" />
          </div>
          <div class="form-group beautified-form-group">
            <label>状态 <span class="required">*</span></label>
            <select v-model.number="addColorForm.colorDisabledStatus" required>
              <option :value="0">启用</option>
              <option :value="1">禁用</option>
            </select>
          </div>
          <div class="form-group beautified-form-group">
            <label>备注</label>
            <textarea v-model="addColorForm.colorNotes" rows="2" placeholder="请输入备注（可选）" />
          </div>
          <div class="modal-actions beautified-modal-actions">
            <button type="submit" class="save-btn beautified-save-btn">保存</button>
            <button type="button" class="cancel-btn beautified-cancel-btn" @click="closeAddColorModal">取消</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'ColorsList',
  data() {
    return {
      // 表格数据
      colors: [],
      loading: false,
      error: null,
      
      // 分页
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      
      // 选择
      selectedColors: [],
      selectAll: false,
      showEditColorModal: false,
      editColorForm: {
        colorId: '',
        colorName: '',
        colorNotes: '',
        colorDisabledStatus: 0
      },
      showAddColorModal: false,
      addColorForm: {
        colorId: 0,
        colorName: '',
        colorNotes: '',
        colorDisabledStatus: 0
      },
    }
  },
  computed: {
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
  watch: {
    selectedColors(newVal) {
      this.selectAll = newVal.length === this.colors.length && this.colors.length > 0;
    }
  },
  mounted() {
    this.fetchColors();
  },
  methods: {
    async fetchColors() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/getColorList', params);

        if (response.data.code === 200) {
          const responseData = response.data.data;
          this.colors = responseData.list || [];
          this.total = responseData.total || 0;
          this.totalPages = responseData.pages || Math.ceil(this.total / this.pageSize);
          console.log('获取颜色信息成功:', this.colors);
        } else {
          throw new Error(response.data.msg || '获取颜色信息失败');
        }
      } catch (error) {
        console.error('获取颜色信息失败:', error);
        this.error = error.message || '获取颜色信息失败';
        this.loadMockData();
      } finally {
        this.loading = false;
      }
    },

    // 分页方法
    changePage(page) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        this.fetchColors();
      }
    },

    // 选择方法
    toggleSelectAll() {
      if (this.selectAll) {
        this.selectedColors = this.colors.map(color => color.colorId);
      } else {
        this.selectedColors = [];
      }
    },

    // 批量删除
    async batchDelete() {
      if (this.selectedColors.length === 0) {
        this.$toast.fail('请选择要删除的颜色');
        return;
      }

      if (confirm(`确定要删除选中的 ${this.selectedColors.length} 个颜色吗？`)) {
        // 这里可以调用批量删除API
        console.log('批量删除颜色:', this.selectedColors);
      }
    },

    // 打开编辑颜色弹窗
    openEditColorModal(color) {
      this.editColorForm = {
        colorId: color.colorId,
        colorName: color.colorName,
        colorNotes: color.colorNotes,
        colorDisabledStatus: color.colorDisabledStatus
      };
      this.showEditColorModal = true;
    },
    // 关闭编辑弹窗
    closeEditColorModal() {
      this.showEditColorModal = false;
    },
    // 提交编辑
    async submitEditColor() {
      const data = { ...this.editColorForm };
      try {
        const response = await axios.post('/api/editColor', data);
        if (response.data.code === 200) {
          this.$toast.success('编辑成功');
          this.showEditColorModal = false;
          // 只更新本地colors数组中对应项
          const idx = this.colors.findIndex(c => c.colorId === data.colorId);
          if (idx !== -1) {
            this.$set(this.colors, idx, { ...data });
          }
        } else {
          throw new Error('编辑失败');
        }
      } catch (error) {
        this.$toast.fail('编辑失败');
      }
    },

    // 编辑颜色按钮
    editColor(color) {
      this.openEditColorModal(color);
    },

    // 确认删除
    async deleteColor(color) {
      try {
        const params = new URLSearchParams();
        params.append('colorId', color.colorId);
        const response = await axios.post('/api/deleteColor', params);
        if (response.data && response.data.code === 200) {
          this.$toast && this.$toast.success('删除成功');
          this.fetchColors();
        } else {
          this.$toast && this.$toast.fail('删除失败');
          console.error('删除失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('删除异常');
        console.error('删除异常:', error);
      }
    },

    // 切换状态
    async toggleStatus(color) {
      const currentStatus = color.colorDisabledStatus;
      const newStatus = currentStatus === 0 ? 1 : 0;
      try {
        const requestData = {
          colorId: color.colorId,
          colorName: color.colorName || '',
          colorNotes: color.colorNotes || '',
          colorDisabledStatus: newStatus
        };
        const response = await axios.post('/api/editColor', requestData);
        if (response.data && response.data.code === 200) {
          color.colorDisabledStatus = newStatus;
        } else {
          console.error('切换状态失败:', response.data);
        }
      } catch (error) {
        console.error('切换状态异常:', error);
      }
    },

    // 打开新增颜色弹窗
    openAddColorModal() {
      this.addColorForm = {
        colorId: 0,
        colorName: '',
        colorNotes: '',
        colorDisabledStatus: 0
      };
      this.showAddColorModal = true;
    },
    // 关闭新增弹窗
    closeAddColorModal() {
      this.showAddColorModal = false;
    },
    // 提交新增
    async submitAddColor() {
      const data = { ...this.addColorForm };
      try {
        const response = await axios.post('/api/addColor', data);
        if (response.data && response.data.code === 200) {
          this.$toast && this.$toast.success('新增成功');
          this.showAddColorModal = false;
          // 将新颜色添加到本地colors数组
          this.fetchColors();
        } else {
          this.$toast && this.$toast.fail('新增失败');
          console.error('新增失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('新增异常');
        console.error('新增异常:', error);
      }
    },

    // 工具方法
    getStatusClass(status) {
      return status === 1 ? 'inactive' : 'active';
    },

    getStatusText(status) {
      return status === 1 ? '禁用' : '启用';
    },

    // 模拟数据（当API不可用时）
    loadMockData() {
      this.colors = [
        {
          colorId: 1,
          colorName: "红色",
          colorDisabledStatus: 0,
          colorNotes: "鲜艳的红色"
        },
        {
          colorId: 2,
          colorName: "蓝色",
          colorDisabledStatus: 1,
          colorNotes: "深蓝色"
        },
        {
          colorId: 3,
          colorName: "绿色",
          colorDisabledStatus: 0,
          colorNotes: "草绿色"
        }
      ];
      this.total = this.colors.length;
      this.totalPages = Math.ceil(this.total / this.pageSize);
    }
  }
}
</script>

<style scoped>
.colors {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f8fafc;
  min-height: 100vh;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32px;
  background: white;
  padding: 24px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.header-content h1 {
  color: #1a202c;
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
}

.subtitle {
  color: #718096;
  margin: 0;
  font-size: 16px;
}

.actions {
  display: flex;
  gap: 12px;
}

.batch-delete-btn, .add-color-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.batch-delete-btn {
  background: #fed7d7;
  color: #c53030;
  border: 2px solid #feb2b2;
}

.batch-delete-btn:hover:not(:disabled) {
  background: #feb2b2;
  transform: translateY(-1px);
}

.batch-delete-btn:disabled {
  background: #e2e8f0;
  color: #a0aec0;
  cursor: not-allowed;
  transform: none;
}

.add-color-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.add-color-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* 表格样式 */
.table-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  overflow: hidden;
  margin-bottom: 24px;
}

.color-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.color-table th {
  background: #f7fafc;
  padding: 16px 12px;
  text-align: left;
  font-weight: 600;
  color: #4a5568;
  border-bottom: 2px solid #e2e8f0;
  position: sticky;
  top: 0;
  z-index: 10;
}

.color-table td {
  padding: 16px 12px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.color-table tbody tr:hover {
  background: #f8fafc;
}

.checkbox-col {
  width: 50px;
  text-align: center;
}

.action-col {
  width: 120px;
  text-align: center;
}

.color-name {
  font-weight: 600;
  color: #2d3748;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.color-notes {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #4a5568;
}

.status-btn {
  display: inline-block;
  padding: 6px 16px;
  border: none;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 60px;
}

.status-btn.active {
  background: #c6f6d5;
  color: #22543d;
  border: 2px solid #9ae6b4;
}

.status-btn.active:hover {
  background: #9ae6b4;
  color: #22543d;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(34, 84, 61, 0.2);
}

.status-btn.inactive {
  background: #fed7d7;
  color: #c53030;
  border: 2px solid #feb2b2;
}

.status-btn.inactive:hover {
  background: #feb2b2;
  color: #c53030;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(197, 48, 48, 0.2);
}

.action-buttons {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.edit-btn, .delete-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-size: 12px;
}

.edit-btn {
  background: #bee3f8;
  color: #3182ce;
}

.edit-btn:hover {
  background: #90cdf4;
  transform: translateY(-1px);
}

.delete-btn {
  background: #fed7d7;
  color: #c53030;
}

.delete-btn:hover {
  background: #feb2b2;
  transform: translateY(-1px);
}

/* 加载状态 */
.loading {
  text-align: center;
  padding: 40px;
}

.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #718096;
  font-size: 16px;
}

.loading-spinner i {
  font-size: 20px;
  color: #667eea;
}

/* 错误状态 */
.error {
  text-align: center;
  padding: 40px;
}

.error-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #e53e3e;
}

.error-content i {
  font-size: 24px;
}

.retry-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: #5a67d8;
  transform: translateY(-1px);
}

/* 空状态 */
.no-data {
  text-align: center;
  padding: 60px 40px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #a0aec0;
}

.empty-state i {
  font-size: 48px;
  color: #cbd5e0;
}

.empty-state p {
  font-size: 18px;
  margin: 0;
}

.add-first-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.add-first-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* 分页 */
.pagination {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 24px;
}

.page-btn {
  min-width: 40px;
  height: 40px;
  border: 1px solid #e2e8f0;
  background: white;
  color: #4a5568;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  background: #f7fafc;
  border-color: #cbd5e0;
}

.page-btn.active {
  background: #667eea;
  color: white;
  border-color: #667eea;
}

.page-btn:disabled {
  background: #f7fafc;
  color: #a0aec0;
  cursor: not-allowed;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .colors {
    padding: 16px;
  }
  
  .header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  
  .actions {
    justify-content: center;
  }
  
  .color-table {
    font-size: 12px;
  }
  
  .color-table th,
  .color-table td {
    padding: 12px 8px;
  }
  
  .color-name,
  .color-notes {
    max-width: 120px;
  }
}

@media (max-width: 480px) {
  .color-table {
    display: block;
    overflow-x: auto;
  }
  
  .color-table th,
  .color-table td {
    min-width: 100px;
  }
  
  .checkbox-col {
    min-width: 50px;
  }
  
  .action-col {
    min-width: 120px;
  }
}

/* 编辑弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}
.modal {
  background: #fff;
  border-radius: 12px;
  padding: 32px 24px 24px 24px;
  min-width: 340px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.15);
}
.modal h2 {
  margin-top: 0;
  margin-bottom: 24px;
  font-size: 22px;
  font-weight: 700;
  color: #2d3748;
}
.form-group {
  margin-bottom: 18px;
}
.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #4a5568;
  font-size: 14px;
}
.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  font-size: 15px;
  outline: none;
  transition: border 0.2s;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: #3182ce;
}
.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 18px;
}
.save-btn {
  background: #38a169;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.save-btn:hover {
  background: #2f855a;
}
.cancel-btn {
  background: #e2e8f0;
  color: #4a5568;
  border: none;
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}
.cancel-btn:hover {
  background: #cbd5e0;
}

/* 美化弹窗样式 */
.beautified-modal {
  border-radius: 18px;
  box-shadow: 0 8px 32px rgba(0,0,0,0.18);
  min-width: 380px;
  padding: 36px 32px 28px 32px;
  position: relative;
  background: linear-gradient(135deg, #f8fafc 80%, #e6fffa 100%);
}
.modal-title-icon {
  color: #3182ce;
  margin-right: 8px;
  font-size: 22px;
  vertical-align: -2px;
}
.modal-close {
  position: absolute;
  top: 16px;
  right: 18px;
  background: none;
  border: none;
  font-size: 26px;
  color: #a0aec0;
  cursor: pointer;
  transition: color 0.2s;
  z-index: 2;
}
.modal-close:hover {
  color: #3182ce;
}
.beautified-form-group {
  margin-bottom: 22px;
}
.beautified-form-group label {
  font-weight: 600;
  color: #2d3748;
  font-size: 15px;
  margin-bottom: 7px;
  display: block;
}
.required {
  color: #e53e3e;
  font-size: 13px;
  margin-left: 2px;
}
.beautified-form-group input,
.beautified-form-group select,
.beautified-form-group textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1.5px solid #cbd5e0;
  border-radius: 8px;
  font-size: 15px;
  outline: none;
  background: #fff;
  transition: border 0.2s, box-shadow 0.2s;
  box-shadow: 0 1px 2px rgba(0,0,0,0.03);
}
.beautified-form-group input:focus,
.beautified-form-group select:focus,
.beautified-form-group textarea:focus {
  border-color: #3182ce;
  box-shadow: 0 0 0 2px #bee3f8;
}
.beautified-modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 14px;
  margin-top: 18px;
}
.beautified-save-btn {
  background: linear-gradient(90deg, #38a169 70%, #68d391 100%);
  color: #fff;
  border: none;
  border-radius: 7px;
  padding: 9px 28px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(56,161,105,0.08);
  transition: background 0.2s, box-shadow 0.2s;
}
.beautified-save-btn:hover {
  background: linear-gradient(90deg, #2f855a 70%, #38a169 100%);
  box-shadow: 0 4px 16px rgba(56,161,105,0.13);
}
.beautified-cancel-btn {
  background: #e2e8f0;
  color: #4a5568;
  border: none;
  border-radius: 7px;
  padding: 9px 28px;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}
.beautified-cancel-btn:hover {
  background: #cbd5e0;
}
</style>