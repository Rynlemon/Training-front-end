<template>
  <div class="advertisements">
    <div class="header">
      <div class="header-content">
        <h1>广告管理</h1>
        <p class="subtitle">管理您的广告信息</p>
      </div>
      <div class="actions">
        <button 
          class="batch-delete-btn" 
          @click="batchDelete"
          :disabled="selectedAds.length === 0"
        >
          <i class="fas fa-trash"></i>
          批量删除 ({{ selectedAds.length }})
        </button>
        <button 
          class="add-ad-btn" 
          @click="showAddAdModal = true"
        >
          <i class="fas fa-plus"></i>
          新增广告
        </button>
      </div>
    </div>

    <!-- 广告表格 -->
    <div class="table-container">
      <table class="ad-table">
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
            <th>广告标题</th>
            <th>广告图片</th>
            <th>广告内容</th>
            <th>开始时间</th>
            <th class="action-col">操作</th>
          </tr>
        </thead>
        <tbody v-if="loading">
          <tr>
            <td colspan="7" class="loading">
              <div class="loading-spinner">
                <i class="fas fa-spinner fa-spin"></i>
                加载中...
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else-if="error">
          <tr>
            <td colspan="7" class="error">
              <div class="error-content">
                <i class="fas fa-exclamation-triangle"></i>
                <span>加载失败: {{ error }}</span>
                <button @click="fetchAdvertisements" class="retry-btn">
                  <i class="fas fa-redo"></i>
                  重新加载
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else-if="ads.length === 0">
          <tr>
            <td colspan="7" class="no-data">
              <div class="empty-state">
                <i class="fas fa-ad"></i>
                <p>暂无广告信息</p>
                <button @click="showAddAdModal = true" class="add-first-btn">
                  <i class="fas fa-plus"></i>
                  添加第一个广告
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="ad in ads" :key="ad.id" class="ad-row">
            <td class="checkbox-col">
              <input 
                type="checkbox" 
                v-model="selectedAds" 
                :value="ad.id"
              >
            </td>
            <td>{{ ad.id }}</td>
            <td class="ad-title">{{ ad.adTitle }}</td>
            <td>
              <div class="ad-image">
                <img 
                  :src="ad.adImageUrl ? `http://localhost:8083/image/${ad.adImageUrl}` : defaultImage" 
                  :alt="ad.adTitle"
                  @error="handleImageError"
                >
              </div>
            </td>
            <td class="ad-content">{{ ad.adContent }}</td>
            <td class="ad-time">{{ formatDate(ad.startTime) }}</td>
            <td class="action-col">
              <div class="action-buttons">
                <button 
                  class="edit-btn" 
                  @click="editAd(ad)"
                  title="编辑"
                >
                  <i class="fas fa-edit"></i>
                </button>
                <button 
                  class="delete-btn" 
                  @click="confirmDelete(ad)"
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

    <!-- 新增/编辑广告表单模态框 -->
    <div v-if="showAddAdModal" class="modal-overlay" @click="closeAddAdModal">
      <div class="modal-content modern-modal" @click.stop>
        <div class="modal-header modern-header">
          <div class="header-content">
            <div class="header-icon">
              <i class="fas fa-ad"></i>
            </div>
            <div class="header-text">
              <h3>{{ isEditing ? '编辑广告' : '新增广告' }}</h3>
              <p>{{ isEditing ? '修改广告的基本信息' : '请填写广告的基本信息' }}</p>
            </div>
          </div>
          <button class="close-btn modern-close" @click="closeAddAdModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body modern-body">
          <form @submit.prevent="submitNewAd" class="add-ad-form modern-form">
            <div class="form-group modern-group">
              <label for="adTitle" class="modern-label">
                <i class="fas fa-heading"></i>
                广告标题 <span class="required">*</span>
              </label>
              <div class="input-wrapper">
                <input 
                  type="text" 
                  id="adTitle" 
                  v-model="newAd.adTitle" 
                  required
                  class="form-control modern-input"
                  placeholder="请输入广告标题"
                  maxlength="100"
                >
                <div class="input-icon">
                  <i class="fas fa-tag"></i>
                </div>
              </div>
            </div>
            
            <div class="form-group modern-group">
              <label for="adContent" class="modern-label">
                <i class="fas fa-align-left"></i>
                广告内容 <span class="required">*</span>
              </label>
              <div class="input-wrapper">
                <textarea 
                  id="adContent" 
                  v-model="newAd.adContent" 
                  required
                  class="form-control modern-textarea"
                  placeholder="请输入广告内容"
                  rows="4"
                  maxlength="500"
                ></textarea>
                <div class="input-icon">
                  <i class="fas fa-file-text"></i>
                </div>
              </div>
            </div>
            
            <div class="form-group modern-group">
              <label for="startTime" class="modern-label">
                <i class="fas fa-calendar"></i>
                开始时间 <span class="required">*</span>
              </label>
              <div class="input-wrapper">
                <input 
                  type="datetime-local" 
                  id="startTime" 
                  v-model="newAd.startTime" 
                  required
                  class="form-control modern-input"
                >
                <div class="input-icon">
                  <i class="fas fa-clock"></i>
                </div>
              </div>
            </div>
            
            <div class="form-group modern-group">
              <label for="adImage" class="modern-label">
                <i class="fas fa-image"></i>
                广告图片
              </label>
              <div class="upload-container">
                <div 
                  class="upload-area"
                  :class="{ 'dragover': isDragOver, 'has-image': uploadedImageUrl }"
                  @drop="handleDrop"
                  @dragover.prevent="isDragOver = true"
                  @dragleave.prevent="isDragOver = false"
                  @click="triggerFileInput"
                >
                  <input 
                    ref="fileInput"
                    type="file" 
                    accept="image/*"
                    @change="handleFileSelect"
                    style="display: none;"
                  >
                  <div v-if="!uploadedImageUrl" class="upload-placeholder">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>拖拽图片到此处或点击上传</p>
                    <span class="upload-hint">支持 JPG、PNG、GIF 格式，最大 5MB</span>
                  </div>
                  <div v-else class="uploaded-image">
                    <img :src="uploadedImageUrl" :alt="newAd.title" class="preview-image">
                    <div class="image-overlay">
                      <button type="button" class="change-image-btn" @click.stop="triggerFileInput">
                        <i class="fas fa-edit"></i>
                        更换图片
                      </button>
                      <button type="button" class="remove-image-btn" @click.stop="removeImage">
                        <i class="fas fa-trash"></i>
                        删除
                      </button>
                    </div>
                  </div>
                </div>
                <div v-if="uploadProgress > 0 && uploadProgress < 100" class="upload-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: uploadProgress + '%' }"></div>
                  </div>
                  <span class="progress-text">{{ uploadProgress }}%</span>
                </div>
                <div v-if="uploadError" class="upload-error">
                  <i class="fas fa-exclamation-circle"></i>
                  {{ uploadError }}
                </div>
              </div>
            </div>
            
            <div class="form-actions modern-actions">
              <button type="button" class="btn btn-secondary modern-btn" @click="closeAddAdModal">
                <i class="fas fa-times"></i>
                取消
              </button>
              <button 
                type="submit" 
                class="btn btn-primary modern-btn"
                :disabled="submitting"
              >
                <i class="fas fa-spinner fa-spin" v-if="submitting"></i>
                <i class="fas fa-check" v-else></i>
                {{ submitting ? '提交中...' : (isEditing ? '确认修改' : '确认添加') }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 确认删除模态框 -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="closeDeleteModal">
      <div class="modal-content delete-modal" @click.stop>
        <div class="modal-header">
          <h3>确认删除</h3>
          <button class="close-btn" @click="closeDeleteModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <p>确定要删除这个广告吗？此操作不可撤销。</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeDeleteModal">
            取消
          </button>
          <button 
            class="btn btn-danger" 
            @click="deleteAd"
            :disabled="deleting"
          >
            <i class="fas fa-spinner fa-spin" v-if="deleting"></i>
            {{ deleting ? '删除中...' : '确认删除' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'

export default {
  name: 'AdvertisementsList',
  data() {
    return {
      // 表格数据
      ads: [],
      loading: false,
      error: null,
      
      // 分页
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      
      // 选择
      selectedAds: [],
      selectAll: false,
      
      // 模态框
      showAddAdModal: false,
      showDeleteModal: false,
      isEditing: false,
      submitting: false,
      deleting: false,
      deleteTarget: null,
      newAd: {
        adTitle: '',
        adContent: '',
        adImageUrl: '',
        startTime: ''
      },
      editingId: null,
      defaultImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2NjYyIvPjx0ZXh0IHg9IjUwIiB5PSI1MCIgZm9udC1zaXplPSIxMiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==',
      
      // 图片上传相关
      isDragOver: false,
      uploadedImageUrl: '',
      uploadProgress: 0,
      uploadError: '',
      selectedFile: null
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
    selectedAds(newVal) {
      this.selectAll = newVal.length === this.ads.length && this.ads.length > 0;
    }
  },
  mounted() {
    this.fetchAdvertisements();
  },
  methods: {
    async fetchAdvertisements() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/getAdvertisement', params);

        if (response.data.code === 200) {
          // 根据实际后端返回的数据结构解析
          const responseData = response.data.data;
          this.ads = responseData.list || [];
          this.total = responseData.total || 0;
          this.totalPages = responseData.lastPage || Math.ceil(this.total / this.pageSize);
          console.log('获取广告信息成功:', this.ads);
        } else {
          throw new Error(response.data.msg || '获取广告信息失败');
        }
      } catch (error) {
        console.error('获取广告信息失败:', error);
        this.error = error.message || '获取广告信息失败';
        this.loadMockData();
      } finally {
        this.loading = false;
      }
    },

    async addAdvertisement(adData) {
      try {
        const response = await axios.post('/api/addAdvertisement', adData);
        console.log('添加广告成功:', adData);
        if (response.data.code === 200) {
          this.$toast.success('添加成功');
          // 添加成功后回到第一页
          this.currentPage = 1;
          this.fetchAdvertisements();
          return true;
        } else {
          throw new Error(response.data.msg || '添加失败');
        }
      } catch (error) {
        console.error('添加广告失败:', error);
        this.$toast.fail(error.message || '添加失败');
        return false;
      }
    },

    async updateAdvertisement(id, adData) {
      try {
        const response = await axios.post('/api/editAdvertisement', {
          id,
          ...adData
        });
        if (response.data.code === 200) {
          this.$toast.success('修改成功');
          this.fetchAdvertisements();
          return true;
        } else {
          throw new Error(response.data.msg || '修改失败');
        }
      } catch (error) {
        console.error('修改广告失败:', error);
        this.$toast.fail(error.message || '修改失败');
        return false;
      }
    },

    async deleteAdvertisement(id) {
      try {
        const params = new URLSearchParams();
        params.append('id', id);
        const response = await axios.post('/api/deleteAdvertisement', params);
        if (response.data.code === 200) {
          this.$toast.success('删除成功');
          // 如果当前页没有数据了，回到上一页
          if (this.ads.length === 1 && this.currentPage > 1) {
            this.currentPage--;
          }
          this.fetchAdvertisements();
          return true;
        } else {
          throw new Error(response.data.msg || '删除失败');
        }
      } catch (error) {
        console.error('删除广告失败:', error);
        this.$toast.fail(error.message || '删除失败');
        return false;
      }
    },

    async batchDeleteAdvertisements(ids) {
      try {
        const response = await axios.post('/api/batchDeleteAdvertisement', { ids });
        if (response.data.code === 200) {
          this.$toast.success(`成功删除 ${ids.length} 个广告`);
          this.selectedAds = [];
          // 如果当前页没有数据了，回到上一页
          if (this.ads.length <= ids.length && this.currentPage > 1) {
            this.currentPage--;
          }
          this.fetchAdvertisements();
          return true;
        } else {
          throw new Error(response.data.msg || '批量删除失败');
        }
      } catch (error) {
        console.error('批量删除广告失败:', error);
        this.$toast.fail(error.message || '批量删除失败');
        return false;
      }
    },

    // 分页方法
    changePage(page) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        this.fetchAdvertisements();
      }
    },

    // 选择方法
    toggleSelectAll() {
      if (this.selectAll) {
        this.selectedAds = this.ads.map(ad => ad.id);
      } else {
        this.selectedAds = [];
      }
    },

    // 批量删除
    async batchDelete() {
      if (this.selectedAds.length === 0) {
        this.$toast.fail('请选择要删除的广告');
        return;
      }

      if (confirm(`确定要删除选中的 ${this.selectedAds.length} 个广告吗？`)) {
        await this.batchDeleteAdvertisements(this.selectedAds);
      }
    },

    // 编辑广告
    editAd(ad) {
      this.isEditing = true;
      this.editingId = ad.id;
      this.newAd = {
        adTitle: ad.adTitle || '',
        adContent: ad.adContent || '',
        adImageUrl: ad.adImageUrl || '',
        startTime: ad.startTime ? this.formatDateTimeLocal(ad.startTime) : ''
      };
      
      // 如果有现有图片，显示预览
      if (ad.imageUrl) {
        this.uploadedImageUrl = `http://localhost:8083/image/${ad.imageUrl}`;
      }
      
      this.showAddAdModal = true;
    },

    // 确认删除
    confirmDelete(ad) {
      this.deleteTarget = ad;
      this.showDeleteModal = true;
    },

    // 执行删除
    async deleteAd() {
      if (!this.deleteTarget) return;
      
      this.deleting = true;
      try {
        const success = await this.deleteAdvertisement(this.deleteTarget.id);
        if (success) {
          this.closeDeleteModal();
        }
      } finally {
        this.deleting = false;
      }
    },

    // 关闭删除模态框
    closeDeleteModal() {
      this.showDeleteModal = false;
      this.deleteTarget = null;
    },

    // 关闭新增/编辑模态框
    closeAddAdModal() {
      this.showAddAdModal = false;
      this.isEditing = false;
      this.editingId = null;
      this.newAd = {
        adTitle: '',
        adContent: '',
        adImageUrl: '',
        adStartTime: ''
      };
      
      // 重置上传相关状态
      this.isDragOver = false;
      this.uploadedImageUrl = '';
      this.uploadProgress = 0;
      this.uploadError = '';
      this.selectedFile = null;
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = '';
      }
    },

    // 提交表单
    async submitNewAd() {
      this.submitting = true;
      let success = false;

      try {
        // 如果有上传的图片，先上传图片
        if (this.selectedFile) {
          const imageUrl = await this.uploadImage(this.selectedFile);
          if (imageUrl) {
            this.newAd.adImageUrl = imageUrl;
          } else {
            this.$toast.fail('图片上传失败');
            return;
          }
        }

        if (this.isEditing) {
          success = await this.updateAdvertisement(this.editingId, this.newAd);
        } else {
          success = await this.addAdvertisement(this.newAd);
        }

        if (success) {
          this.closeAddAdModal();
        }
      } finally {
        this.submitting = false;
      }
    },

    // 图片上传相关方法
    triggerFileInput() {
      this.$refs.fileInput.click();
    },

    handleFileSelect(event) {
      const file = event.target.files[0];
      if (file) {
        this.processFile(file);
      }
    },

    handleDrop(event) {
      event.preventDefault();
      this.isDragOver = false;
      
      const files = event.dataTransfer.files;
      if (files.length > 0) {
        this.processFile(files[0]);
      }
    },

    processFile(file) {
      // 验证文件类型
      if (!file.type.startsWith('image/')) {
        this.uploadError = '请选择图片文件';
        return;
      }

      // 验证文件大小 (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.uploadError = '图片大小不能超过 5MB';
        return;
      }

      this.uploadError = '';
      this.selectedFile = file;

      // 创建预览
      const reader = new FileReader();
      reader.onload = (e) => {
        this.uploadedImageUrl = e.target.result;
      };
      reader.readAsDataURL(file);
    },

    removeImage() {
      this.uploadedImageUrl = '';
      this.selectedFile = null;
      this.uploadError = '';
      this.uploadProgress = 0;
      if (this.$refs.fileInput) {
        this.$refs.fileInput.value = '';
      }
    },

    async uploadImage(file) {
      this.uploadProgress = 0;
      this.uploadError = '';

      try {
        const formData = new FormData();
        formData.append('flimage', file);

        const response = await axios.post('/api/uploadImage', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          },
          onUploadProgress: (progressEvent) => {
            this.uploadProgress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
          }
        });

        if (response.data.code === 200) {
          this.uploadProgress = 100;
          this.$toast.success('图片上传成功');
          return response.data.data; // 返回图片URL
        } else {
          throw new Error(response.data.msg || '上传失败');
        }
      } catch (error) {
        console.error('图片上传失败:', error);
        this.uploadError = error.message || '图片上传失败';
        this.$toast.fail(this.uploadError);
        return null;
      }
    },

    // 工具方法
    formatDate(dateString) {
      if (!dateString) return '-';
      const date = new Date(dateString);
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    },

    formatDateTimeLocal(dateString) {
      if (!dateString) return '';
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    },

    handleImageError(event) {
      event.target.src = this.defaultImage;
    },

    // 模拟数据（当API不可用时）
    loadMockData() {
      this.ads = [
        {
          id: 1,
          title: '示例广告1',
          content: '这是一个示例广告内容，展示广告的基本信息。',
          imageUrl: 'ad1.jpg',
          startTime: '2024-01-01T10:00:00'
        },
        {
          id: 2,
          title: '示例广告2',
          content: '另一个示例广告，用于演示界面功能。',
          imageUrl: 'ad2.jpg',
          startTime: '2024-01-02T14:30:00'
        }
      ];
      this.total = this.ads.length;
      this.totalPages = Math.ceil(this.total / this.pageSize);
    }
  }
}
</script>

<style scoped>
.advertisements {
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

.batch-delete-btn, .add-ad-btn {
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

.add-ad-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.add-ad-btn:hover {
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

.ad-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.ad-table th {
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

.ad-table td {
  padding: 16px 12px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.ad-table tbody tr:hover {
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

.ad-title {
  font-weight: 600;
  color: #2d3748;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ad-content {
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #4a5568;
}

.ad-time {
  color: #718096;
  font-size: 13px;
}

.ad-image {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f7fafc;
}

.ad-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 8px;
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

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 600px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.modern-modal {
  max-width: 700px;
}

.modal-header {
  padding: 24px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modern-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px 16px 0 0;
  border-bottom: none;
}

.modern-header .header-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.header-text h3 {
  margin: 0 0 4px 0;
  font-size: 20px;
  font-weight: 600;
}

.header-text p {
  margin: 0;
  opacity: 0.9;
  font-size: 14px;
}

.close-btn {
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.modern-close {
  background: rgba(255, 255, 255, 0.2);
  color: white;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.1);
}

.modal-body {
  padding: 24px;
}

.modern-body {
  padding: 32px;
}

/* 表单样式 */
.add-ad-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.modern-form {
  gap: 28px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modern-group {
  gap: 12px;
}

.modern-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: #2d3748;
  font-size: 14px;
}

.modern-label i {
  color: #667eea;
  width: 16px;
}

.required {
  color: #e53e3e;
}

.input-wrapper {
  position: relative;
}

.form-control {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.2s ease;
  box-sizing: border-box;
}

.modern-input {
  padding: 14px 16px 14px 44px;
  border-radius: 10px;
  font-size: 15px;
  background: #f8fafc;
  border-color: #e2e8f0;
}

.modern-textarea {
  padding: 14px 16px 14px 44px;
  border-radius: 10px;
  font-size: 15px;
  background: #f8fafc;
  border-color: #e2e8f0;
  resize: vertical;
  min-height: 100px;
}

.form-control:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.modern-input:focus,
.modern-textarea:focus {
  background: white;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.input-icon {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #a0aec0;
  font-size: 16px;
}

.modern-textarea + .input-icon {
  top: 20px;
  transform: none;
}

/* 图片上传样式 */
.upload-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upload-area {
  border: 2px dashed #cbd5e0;
  border-radius: 12px;
  padding: 32px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f8fafc;
  position: relative;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.upload-area:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.upload-area.dragover {
  border-color: #667eea;
  background: #f0f4ff;
  transform: scale(1.02);
}

.upload-area.has-image {
  padding: 0;
  border-style: solid;
  border-color: #667eea;
  background: white;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #718096;
}

.upload-placeholder i {
  font-size: 48px;
  color: #cbd5e0;
}

.upload-placeholder p {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.upload-hint {
  font-size: 12px;
  color: #a0aec0;
}

.uploaded-image {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 10px;
  overflow: hidden;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.uploaded-image:hover .image-overlay {
  opacity: 1;
}

.change-image-btn, .remove-image-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.change-image-btn {
  background: #667eea;
  color: white;
}

.change-image-btn:hover {
  background: #5a67d8;
  transform: translateY(-1px);
}

.remove-image-btn {
  background: #e53e3e;
  color: white;
}

.remove-image-btn:hover {
  background: #c53030;
  transform: translateY(-1px);
}

.upload-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f7fafc;
  border-radius: 8px;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  color: #4a5568;
  font-weight: 600;
  min-width: 40px;
}

.upload-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fed7d7;
  color: #c53030;
  border-radius: 8px;
  font-size: 14px;
}

.upload-error i {
  font-size: 16px;
}

/* 表单操作按钮 */
.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
}

.modern-actions {
  gap: 16px;
  padding-top: 32px;
}

.btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.modern-btn {
  padding: 14px 28px;
  border-radius: 10px;
  font-size: 15px;
}

.btn-secondary {
  background: #e2e8f0;
  color: #4a5568;
}

.btn-secondary:hover {
  background: #cbd5e0;
  transform: translateY(-1px);
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-danger {
  background: #e53e3e;
  color: white;
}

.btn-danger:hover:not(:disabled) {
  background: #c53030;
  transform: translateY(-1px);
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 删除确认模态框 */
.delete-modal {
  max-width: 400px;
}

.delete-modal .modal-header {
  background: #fed7d7;
  color: #c53030;
  border-radius: 16px 16px 0 0;
}

.delete-modal .modal-body {
  text-align: center;
  padding: 32px 24px;
}

.delete-modal .modal-footer {
  padding: 24px;
  display: flex;
  gap: 12px;
  justify-content: center;
  border-top: 1px solid #e2e8f0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .advertisements {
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
  
  .ad-table {
    font-size: 12px;
  }
  
  .ad-table th,
  .ad-table td {
    padding: 12px 8px;
  }
  
  .ad-title,
  .ad-content {
    max-width: 120px;
  }
  
  .ad-image {
    width: 40px;
    height: 40px;
  }
  
  .modal-content {
    margin: 10px;
    max-height: 95vh;
  }
  
  .modern-body {
    padding: 24px;
  }
  
  .form-actions {
    flex-direction: column;
  }
  
  .modern-actions {
    flex-direction: column;
  }
  
  .btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .ad-table {
    display: block;
    overflow-x: auto;
  }
  
  .ad-table th,
  .ad-table td {
    min-width: 100px;
  }
  
  .checkbox-col {
    min-width: 50px;
  }
  
  .action-col {
    min-width: 120px;
  }
}
</style> 