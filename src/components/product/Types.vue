<template>
  <div>
    <div class="types">
      <div class="header">
        <div class="header-content">
          <h1>鞋子类型管理</h1>
          <p class="subtitle">管理鞋子类型信息</p>
        </div>
        <div class="actions">
          <button class="add-type-btn" @click="openAddTypeModal">
            <i class="fas fa-plus"></i> 新增类型
          </button>
        </div>
      </div>
      <div class="table-container">
        <table class="type-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>鞋子类型</th>
              <th>状态</th>
              <th>备注</th>
              <th class="action-col">操作</th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr><td colspan="5" class="loading">加载中...</td></tr>
          </tbody>
          <tbody v-else-if="error">
            <tr><td colspan="5" class="error">{{ error }}</td></tr>
          </tbody>
          <tbody v-else-if="types.length === 0">
            <tr><td colspan="5" class="no-data">暂无数据</td></tr>
          </tbody>
          <tbody v-else>
            <tr v-for="type in types" :key="type.typeId">
              <td>{{ type.typeId }}</td>
              <td>{{ type.typeName }}</td>
                             <td>
                 <button 
                   class="status-btn" 
                   :class="type.typeStatus === 0 ? 'active' : 'inactive'"
                   @click="toggleStatus(type)"
                   :title="type.typeStatus === 0 ? '点击禁用' : '点击启用'"
                 >
                   {{ type.typeStatus === 0 ? '启用' : '禁用' }}
                 </button>
               </td>
              <td>{{ type.typeNotes }}</td>
                             <td class="action-col">
                 <div class="action-buttons">
                   <button 
                     class="edit-btn" 
                     @click="openEditTypeModal(type)"
                     title="编辑"
                   >
                     <i class="fas fa-edit"></i>
                   </button>
                   <button 
                     class="delete-btn" 
                     @click="deleteType(type)"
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
      <div class="pagination" v-if="totalPages > 1">
        <button class="page-btn" :disabled="currentPage === 1" @click="changePage(currentPage - 1)"><i class="fas fa-chevron-left"></i></button>
        <button v-for="page in pageNumbers" :key="page" class="page-btn" :class="{ active: currentPage === page }" @click="changePage(page)">{{ page }}</button>
        <button class="page-btn" :disabled="currentPage === totalPages" @click="changePage(currentPage + 1)"><i class="fas fa-chevron-right"></i></button>
      </div>
    </div>
    <!-- 新增类型弹窗 -->
    <div v-if="showAddTypeModal" class="modal-overlay">
      <div class="modal beautified-modal">
        <button class="modal-close" @click="closeAddTypeModal" title="关闭">×</button>
        <h2><i class="fas fa-plus-circle modal-title-icon"></i> 新增鞋子类型</h2>
        <form @submit.prevent="submitAddType">
          <div class="form-group beautified-form-group">
            <label>鞋子类型 <span class="required">*</span></label>
            <input v-model="addTypeForm.typeName" required placeholder="请输入鞋子类型" />
          </div>
          <div class="form-group beautified-form-group">
            <label>状态 <span class="required">*</span></label>
            <select v-model.number="addTypeForm.typeStatus" required>
              <option :value="0">启用</option>
              <option :value="1">禁用</option>
            </select>
          </div>
          <div class="form-group beautified-form-group">
            <label>备注 <span class="required">*</span></label>
            <textarea v-model="addTypeForm.typeNotes" rows="2" required placeholder="请输入备注" />
          </div>
          <div class="modal-actions beautified-modal-actions">
            <button type="submit" class="save-btn beautified-save-btn">保存</button>
            <button type="button" class="cancel-btn beautified-cancel-btn" @click="closeAddTypeModal">取消</button>
          </div>
        </form>
      </div>
    </div>
    <!-- 编辑类型弹窗 -->
    <div v-if="showEditTypeModal" class="modal-overlay">
      <div class="modal beautified-modal">
        <button class="modal-close" @click="closeEditTypeModal" title="关闭">×</button>
        <h2><i class="fas fa-edit modal-title-icon"></i> 编辑鞋子类型</h2>
        <form @submit.prevent="submitEditType">
          <div class="form-group beautified-form-group">
            <label>鞋子类型 <span class="required">*</span></label>
            <input v-model="editTypeForm.typeName" required placeholder="请输入鞋子类型" />
          </div>
          <div class="form-group beautified-form-group">
            <label>状态 <span class="required">*</span></label>
            <select v-model.number="editTypeForm.typeStatus" required>
              <option :value="0">启用</option>
              <option :value="1">禁用</option>
            </select>
          </div>
          <div class="form-group beautified-form-group">
            <label>备注 <span class="required">*</span></label>
            <textarea v-model="editTypeForm.typeNotes" rows="2" required placeholder="请输入备注" />
          </div>
          <div class="modal-actions beautified-modal-actions">
            <button type="submit" class="save-btn beautified-save-btn">保存</button>
            <button type="button" class="cancel-btn beautified-cancel-btn" @click="closeEditTypeModal">取消</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
export default {
  name: 'TypesList',
  data() {
    return {
      types: [],
      loading: false,
      error: null,
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      showAddTypeModal: false,
      showEditTypeModal: false,
      addTypeForm: {
        typeId: 0,
        typeName: '',
        typeNotes: '',
        typeStatus: 0
      },
      editTypeForm: {
        typeId: 0,
        typeName: '',
        typeNotes: '',
        typeStatus: 0
      }
    };
  },
  computed: {
    pageNumbers() {
      const pages = [];
      const maxPages = Math.min(5, this.totalPages);
      let start = Math.max(1, this.currentPage - Math.floor(maxPages / 2));
      let end = Math.min(this.totalPages, start + maxPages - 1);
      if (end - start + 1 < maxPages) {
        start = Math.max(1, end - maxPages + 1);
      }
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      return pages;
    }
  },
  mounted() {
    this.fetchTypes();
  },
  methods: {
    async fetchTypes() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/getShoesTypeList', params);
        if (response.data.code === 200) {
          const data = response.data.data;
          this.types = data.list || [];
          this.total = data.total || 0;
          this.totalPages = data.pages || Math.ceil(this.total / this.pageSize);
        } else {
          this.error = response.data.msg || '获取数据失败';
        }
      } catch (e) {
        this.error = '获取数据失败';
      } finally {
        this.loading = false;
      }
    },
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        this.fetchTypes();
      }
    },
    openAddTypeModal() {
      this.addTypeForm = { typeId: 0, typeName: '', typeNotes: '', typeStatus: 0 };
      this.showAddTypeModal = true;
    },
    closeAddTypeModal() {
      this.showAddTypeModal = false;
    },
    async submitAddType() {
      // 校验必填
      if (!this.addTypeForm.typeName.trim() || !this.addTypeForm.typeNotes.trim()) {
        this.$toast && this.$toast.fail('类型和备注不能为空');
        return;
      }
      const data = { ...this.addTypeForm };
      try {
        const response = await axios.post('/api/addShoesType', data);
        if (response.data.code === 200) {
          this.$toast && this.$toast.success('新增成功');
          this.showAddTypeModal = false;
          this.fetchTypes();
        } else {
          this.$toast && this.$toast.fail('新增失败');
        }
      } catch (e) {
        this.$toast && this.$toast.fail('新增异常');
      }
    },
    openEditTypeModal(type) {
      this.editTypeForm = { ...type };
      this.showEditTypeModal = true;
    },
    closeEditTypeModal() {
      this.showEditTypeModal = false;
    },
    async submitEditType() {
      // 自动填充空内容为原值
      const old = this.types.find(t => t.typeId === this.editTypeForm.typeId) || {};
      const data = {
        typeId: this.editTypeForm.typeId,
        typeName: this.editTypeForm.typeName.trim() || old.typeName,
        typeNotes: this.editTypeForm.typeNotes.trim() || old.typeNotes,
        typeStatus: typeof this.editTypeForm.typeStatus === 'number' ? this.editTypeForm.typeStatus : old.typeStatus
      };
      try {
        const response = await axios.post('/api/editShoesType', data);
        if (response.data.code === 200) {
          this.$toast && this.$toast.success('编辑成功');
          this.showEditTypeModal = false;
          this.fetchTypes();
        } else {
          this.$toast && this.$toast.fail('编辑失败');
        }
      } catch (e) {
        this.$toast && this.$toast.fail('编辑异常');
      }
    },
      async deleteType(type) {
       try {
         const params = new URLSearchParams();
         params.append('typeId', type.typeId);
         const response = await axios.post('/api/deleteShoesType', params);
         if (response.data.code === 200) {
           this.$toast && this.$toast.success('删除成功');
           // 从本地数组中删除该行数据
           this.fetchTypes();
         } else {
           this.$toast && this.$toast.fail('删除失败');
         }
       } catch (e) {
         this.$toast && this.$toast.fail('删除异常');
       }
     },
     async toggleStatus(type) {
       const newStatus = type.typeStatus === 0 ? 1 : 0;
       const data = {
         typeId: type.typeId,
         typeName: type.typeName,
         typeNotes: type.typeNotes,
         typeStatus: newStatus
       };
       try {
         const response = await axios.post('/api/editShoesType', data);
         if (response.data.code === 200) {
           this.$toast && this.$toast.success('状态修改成功');
           // 本地更新状态，避免刷新整个页面
           type.typeStatus = newStatus;
         } else {
           this.$toast && this.$toast.fail('状态修改失败');
         }
       } catch (e) {
         this.$toast && this.$toast.fail('状态修改异常');
       }
     }
  }
};
</script>

<style scoped>
.types {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  background: #f8fafc;
  min-height: 100vh;
}
.header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
.header-content h1 { color: #1a202c; margin: 0 0 8px 0; font-size: 28px; font-weight: 700; }
.subtitle { color: #718096; margin: 0; font-size: 16px; }
.actions { display: flex; gap: 12px; }
.add-type-btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border: none; border-radius: 10px; padding: 12px 20px; font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3); transition: all 0.3s ease; }
.add-type-btn:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4); }
.table-container { background: white; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); overflow: hidden; margin-bottom: 24px; }
.type-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.type-table th { background: #f7fafc; padding: 16px 12px; text-align: left; font-weight: 600; color: #4a5568; border-bottom: 2px solid #e2e8f0; }
.type-table td { padding: 16px 12px; border-bottom: 1px solid #f1f5f9; vertical-align: middle; }
.type-table td:nth-child(2) { font-weight: 600; color: #2d3748; }
.type-table tbody tr:hover { background: #f8fafc; }
.action-col { width: 120px; text-align: center; }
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
.status-btn {
  border: none;
  border-radius: 12px;
  padding: 4px 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 12px;
}

.status-btn.active {
  background: #c6f6d5;
  color: #22543d;
}

.status-btn.active:hover {
  background: #9ae6b4;
  transform: translateY(-1px);
}

.status-btn.inactive {
  background: #fed7d7;
  color: #c53030;
}

.status-btn.inactive:hover {
  background: #feb2b2;
  transform: translateY(-1px);
}
.loading, .error, .no-data { text-align: center; padding: 40px; color: #718096; }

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
/* 弹窗美化同Brands.vue ... */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.2); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal { border-radius: 18px; box-shadow: 0 8px 32px rgba(0,0,0,0.18); min-width: 380px; padding: 36px 32px 28px 32px; position: relative; background: linear-gradient(135deg, #f8fafc 80%, #e6fffa 100%); }
.modal-title-icon { color: #3182ce; margin-right: 8px; font-size: 22px; vertical-align: -2px; }
.modal-close { position: absolute; top: 16px; right: 18px; background: none; border: none; font-size: 26px; color: #a0aec0; cursor: pointer; transition: color 0.2s; z-index: 2; }
.modal-close:hover { color: #3182ce; }
.beautified-form-group { margin-bottom: 22px; }
.beautified-form-group label { font-weight: 600; color: #2d3748; font-size: 15px; margin-bottom: 7px; display: block; }
.required { color: #e53e3e; font-size: 13px; margin-left: 2px; }
.beautified-form-group input, .beautified-form-group select, .beautified-form-group textarea { width: 100%; padding: 10px 12px; border: 1.5px solid #cbd5e0; border-radius: 8px; font-size: 15px; outline: none; background: #fff; transition: border 0.2s, box-shadow 0.2s; box-shadow: 0 1px 2px rgba(0,0,0,0.03); }
.beautified-form-group input:focus, .beautified-form-group select:focus, .beautified-form-group textarea:focus { border-color: #3182ce; box-shadow: 0 0 0 2px #bee3f8; }
.beautified-modal-actions { display: flex; justify-content: flex-end; gap: 14px; margin-top: 18px; }
.beautified-save-btn { background: linear-gradient(90deg, #38a169 70%, #68d391 100%); color: #fff; border: none; border-radius: 7px; padding: 9px 28px; font-size: 16px; font-weight: 700; cursor: pointer; box-shadow: 0 2px 8px rgba(56,161,105,0.08); transition: background 0.2s, box-shadow 0.2s; }
.beautified-save-btn:hover { background: linear-gradient(90deg, #2f855a 70%, #38a169 100%); box-shadow: 0 4px 16px rgba(56,161,105,0.13); }
.beautified-cancel-btn { background: #e2e8f0; color: #4a5568; border: none; border-radius: 7px; padding: 9px 28px; font-size: 16px; font-weight: 700; cursor: pointer; transition: background 0.2s; }
.beautified-cancel-btn:hover { background: #cbd5e0; }
</style> 