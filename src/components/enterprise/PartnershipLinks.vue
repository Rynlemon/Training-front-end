<template>
  <div class="partnership-links">
    <div class="header">
      <div class="header-content">
        <h1>合作链接管理</h1>
        <p class="subtitle">管理您的合作伙伴链接信息</p>
      </div>
      <div class="actions">
        <button 
          class="batch-delete-btn" 
          @click="batchDelete"
          :disabled="selectedPartners.length === 0"
        >
          <i class="fas fa-trash"></i>
          批量删除 ({{ selectedPartners.length }})
        </button>
        <button 
          class="add-link-btn" 
          @click="showAddLinkModal = true"
        >
          <i class="fas fa-plus"></i>
          新增合作链接
        </button>
      </div>
    </div>

    <!-- 合作商表格 -->
    <div class="table-container">
      <table class="partner-table">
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
            <th>链接名称</th>
            <th>链接URL</th>
            <th>链接图片</th>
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
                <button @click="fetchPartnershipLinks" class="retry-btn">
                  <i class="fas fa-redo"></i>
                  重新加载
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else-if="partners.length === 0">
          <tr>
            <td colspan="6" class="no-data">
              <div class="empty-state">
                <i class="fas fa-handshake"></i>
                <p>暂无合作商信息</p>
                <button @click="showAddLinkModal = true" class="add-first-btn">
                  <i class="fas fa-plus"></i>
                  添加第一个合作链接
                </button>
              </div>
            </td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="partner in partners" :key="partner.id" class="partner-row">
            <td class="checkbox-col">
              <input 
                type="checkbox" 
                v-model="selectedPartners" 
                :value="partner.id"
              >
            </td>
            <td>{{ partner.id }}</td>
            <td class="partner-name">{{ partner.name }}</td>
                         <td>
               <a 
                 :href="partner.linkUrl" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 class="partner-url"
                 :title="partner.linkUrl"
               >
                 {{ formatUrl(partner.linkUrl) }}
                 <i class="fas fa-external-link-alt"></i>
               </a>
             </td>
            <td>
              <div class="partner-image">
                <img 
                  :src="partner.imageUrl ? `http://localhost:8083/image/${partner.imageUrl}` : defaultImage" 
                  :alt="partner.name"
                  @error="handleImageError"
                >
              </div>
            </td>
            <td class="action-col">
              <div class="action-buttons">
                <button class="edit-btn" @click="editPartner(partner)" title="编辑">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="delete-btn" @click="deletePartner(partner.id)" title="删除">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 分页组件 -->
    <div class="pagination-container" v-if="total > 0">
      <div class="pagination-info">
        共 {{ total }} 条记录，当前第 {{ currentPage }} 页，每页 {{ pageSize }} 条
      </div>
      <div class="pagination">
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
          <i class="fas fa-chevron-right"></i>
        </button>
      </div>
    </div>

    <!-- 新增/编辑合作链接表单模态框 -->
    <div v-if="showAddLinkModal" class="modal-overlay" @click="closeAddLinkModal">
      <div class="modal-content modern-modal" @click.stop>
        <div class="modal-header modern-header">
          <div class="header-content">
            <div class="header-icon">
              <i class="fas fa-handshake"></i>
            </div>
            <div class="header-text">
              <h3>{{ isEditing ? '编辑合作链接' : '新增合作链接' }}</h3>
              <p>{{ isEditing ? '修改合作商的基本信息' : '请填写合作商的基本信息' }}</p>
            </div>
          </div>
          <button class="close-btn modern-close" @click="closeAddLinkModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body modern-body">
          <form @submit.prevent="submitNewLink" class="add-link-form modern-form">
            <div class="form-group modern-group">
              <label for="linkName" class="modern-label">
                <i class="fas fa-tag"></i>
                链接名称 <span class="required">*</span>
              </label>
              <div class="input-wrapper">
                <input 
                  type="text" 
                  id="linkName" 
                  v-model="newLink.name" 
                  required
                  class="form-control modern-input"
                  placeholder="请输入合作商名称"
                  maxlength="50"
                >
                <div class="input-icon">
                  <i class="fas fa-building"></i>
                </div>
              </div>
            </div>
            
            <div class="form-group modern-group">
              <label for="linkUrl" class="modern-label">
                <i class="fas fa-link"></i>
                链接URL <span class="required">*</span>
              </label>
              <div class="input-wrapper">
                <input 
                  type="url" 
                  id="linkUrl" 
                  v-model="newLink.linkUrl" 
                  required
                  class="form-control modern-input"
                  placeholder="https://example.com"
                >
                <div class="input-icon">
                  <i class="fas fa-globe"></i>
                </div>
              </div>
            </div>
            
            <div class="form-group modern-group">
              <label for="linkImage" class="modern-label">
                <i class="fas fa-image"></i>
                链接图片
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
                    <img :src="uploadedImageUrl" :alt="newLink.name" class="preview-image">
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
              <button type="button" class="btn btn-secondary modern-btn" @click="closeAddLinkModal">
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
          <div class="delete-content">
            <i class="fas fa-exclamation-triangle"></i>
            <p>确定要删除这个合作链接吗？此操作不可撤销。</p>
            <div class="delete-info" v-if="deleteTarget">
              <strong>链接名称：</strong>{{ deleteTarget.name }}
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-secondary" @click="closeDeleteModal">
              取消
            </button>
            <button 
              class="btn btn-danger" 
              @click="confirmDelete"
              :disabled="deleting"
            >
              <i class="fas fa-spinner fa-spin" v-if="deleting"></i>
              {{ deleting ? '删除中...' : '确认删除' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  name: 'PartnershipLinks',
  data() {
    return {
      partners: [],
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      loading: false,
      error: null,
      selectAll: false,
      selectedPartners: [],
      showAddLinkModal: false,
      showDeleteModal: false,
      isEditing: false,
      submitting: false,
      deleting: false,
      deleteTarget: null,
      newLink: {
        name: '',
        linkUrl: '',
        imageUrl: ''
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
    selectedPartners(newVal) {
      this.selectAll = newVal.length === this.partners.length && this.partners.length > 0;
    }
  },
  mounted() {
    this.fetchPartnershipLinks();
  },
  methods: {
    async fetchPartnershipLinks() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/getCooperation', params);

        if (response.data.code === 200) {
          // 根据实际后端返回的数据结构解析
          const responseData = response.data.data;
          this.partners = responseData.list || [];
          this.total = responseData.total || 0;
          this.totalPages = responseData.lastPage || Math.ceil(this.total / this.pageSize);
          console.log('获取合作商信息成功:', this.partners);
        } else {
          throw new Error(response.data.msg || '获取合作商信息失败');
        }
      } catch (error) {
        console.error('获取合作商信息失败:', error);
        this.error = error.message || '获取合作商信息失败';
        this.loadMockData();
      } finally {
        this.loading = false;
      }
    },

    async addPartnershipLink(linkData) {
      try {
        const response = await axios.post('/api/addCooperation', linkData);
        if (response.data.code === 200) {
          this.$toast('添加成功');
          // 添加成功后回到第一页
          this.currentPage = 1;
          this.fetchPartnershipLinks();
          return true;
        } else {
          throw new Error(response.data.msg || '添加失败');
        }
      } catch (error) {
        console.error('添加合作链接失败:', error);
        this.$toast.fail(error.message || '添加失败');
        return false;
      }
    },

    async updatePartnershipLink(id, linkData) {
      try {
        const response = await axios.post('/api/edit', {
          id,
          ...linkData
        });
        if (response.data.code === 200) {
          this.$toast('修改成功');
          this.fetchPartnershipLinks();
          return true;
        } else {
          throw new Error(response.data.msg || '修改失败');
        }
      } catch (error) {
        console.error('修改合作链接失败:', error);
        this.$toast.fail(error.message || '修改失败');
        return false;
      }
    },

    async deletePartnershipLink(id) {
      try {
        const response = await axios.post('/api/deleteCooperation', { id });
        if (response.data.code === 200) {
          this.$toast('删除成功');
          // 如果当前页没有数据了，回到上一页
          if (this.partners.length === 1 && this.currentPage > 1) {
            this.currentPage--;
          }
          this.fetchPartnershipLinks();
          return true;
        } else {
          throw new Error(response.data.msg || '删除失败');
        }
      } catch (error) {
        console.error('删除合作链接失败:', error);
        this.$toast.fail(error.message || '删除失败');
        return false;
      }
    },

    async batchDeletePartnershipLinks(ids) {
      try {
        const response = await axios.post('/api/batchDeleteCooperation', { ids });
        if (response.data.code === 200) {
          this.$toast(`成功删除 ${ids.length} 个合作链接`);
          this.selectedPartners = [];
          // 如果当前页没有数据了，回到上一页
          if (this.partners.length <= ids.length && this.currentPage > 1) {
            this.currentPage--;
          }
          this.fetchPartnershipLinks();
          return true;
        } else {
          throw new Error(response.data.msg || '批量删除失败');
        }
      } catch (error) {
        console.error('批量删除合作链接失败:', error);
        this.$toast.fail(error.message || '批量删除失败');
        return false;
      }
    },

    handleImageError(event) {
      event.target.src = this.defaultImage;
    },

    handlePreviewError(event) {
      event.target.style.display = 'none';
      if (event.target.nextElementSibling) {
        event.target.nextElementSibling.style.display = 'block';
      }
    },

    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.currentPage = page;
        this.fetchPartnershipLinks();
      }
    },

    formatUrl(url) {
      if (!url) return '';
      if (url.length > 30) {
        return url.substring(0, 30) + '...';
      }
      return url;
    },

    loadMockData() {
      // 模拟后端分页数据
      const allMockData = [
        {
          id: 1,
          name: "淘宝网",
          linkUrl: "http://www.taobao.com",
          imageUrl: null
        },
        {
          id: 2,
          name: "京东商城",
          linkUrl: "http://www.jd.com",
          imageUrl: "https://www.jd.com/img/logo.png"
        },
        {
          id: 3,
          name: "天猫商城",
          linkUrl: "http://www.tmall.com",
          imageUrl: "https://www.tmall.com/img/logo.png"
        },
        {
          id: 4,
          name: "拼多多",
          linkUrl: "http://www.pinduoduo.com",
          imageUrl: "https://www.pinduoduo.com/img/logo.png"
        },
        {
          id: 5,
          name: "苏宁易购",
          linkUrl: "http://www.suning.com",
          imageUrl: "https://www.suning.com/img/logo.png"
        },
        {
          id: 6,
          name: "唯品会",
          linkUrl: "http://www.vip.com",
          imageUrl: "https://www.vip.com/img/logo.png"
        },
        {
          id: 7,
          name: "网易严选",
          linkUrl: "http://www.you.163.com",
          imageUrl: "https://www.you.163.com/img/logo.png"
        },
        {
          id: 8,
          name: "小米商城",
          linkUrl: "http://www.mi.com",
          imageUrl: "https://www.mi.com/img/logo.png"
        },
        {
          id: 9,
          name: "华为商城",
          linkUrl: "http://www.vmall.com",
          imageUrl: "https://www.vmall.com/img/logo.png"
        },
        {
          id: 10,
          name: "苹果官网",
          linkUrl: "http://www.apple.com",
          imageUrl: "https://www.apple.com/img/logo.png"
        }
      ];
      
      this.total = allMockData.length;
      this.totalPages = Math.ceil(this.total / this.pageSize);
      
      // 模拟分页逻辑
      const start = (this.currentPage - 1) * this.pageSize;
      const end = start + this.pageSize;
      this.partners = allMockData.slice(start, end);
    },

    toggleSelectAll() {
      if (this.selectAll) {
        this.selectedPartners = this.partners.map(p => p.id);
      } else {
        this.selectedPartners = [];
      }
    },

    async batchDelete() {
      if (this.selectedPartners.length === 0) {
        this.$toast('请选择要删除的合作链接');
        return;
      }

      try {
        await this.$dialog.confirm({
          title: '批量删除确认',
          message: `确定要删除选中的 ${this.selectedPartners.length} 个合作链接吗？`,
          confirmButtonText: '确定',
          cancelButtonText: '取消'
        });
        
        const success = await this.batchDeletePartnershipLinks(this.selectedPartners);
        if (success) {
          this.selectedPartners = [];
        }
      } catch (error) {
        // 用户取消操作
      }
    },

    editPartner(partner) {
      this.isEditing = true;
      this.newLink = {
        name: partner.name,
        linkUrl: partner.linkUrl,
        imageUrl: partner.imageUrl || ''
      };
      this.editingId = partner.id;
      // 如果有现有图片，显示预览
      if (partner.imageUrl) {
        this.uploadedImageUrl = partner.imageUrl;
      }
      this.showAddLinkModal = true;
    },

    async deletePartner(id) {
      const partner = this.partners.find(p => p.id === id);
      this.deleteTarget = partner;
      this.showDeleteModal = true;
    },

    async confirmDelete() {
      if (!this.deleteTarget) return;
      
      this.deleting = true;
      const success = await this.deletePartnershipLink(this.deleteTarget.id);
      this.deleting = false;
      
      if (success) {
        this.closeDeleteModal();
      }
    },

    closeDeleteModal() {
      this.showDeleteModal = false;
      this.deleteTarget = null;
    },

    closeAddLinkModal() {
      this.showAddLinkModal = false;
      this.isEditing = false;
      this.editingId = null;
      this.newLink = {
        name: '',
        linkUrl: '',
        imageUrl: ''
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

    async submitNewLink() {
      if (!this.newLink.name.trim() || !this.newLink.linkUrl.trim()) {
        this.$toast('请填写必填字段');
        return;
      }

      this.submitting = true;
      let success = false;

      try {
        // 如果有上传的图片，先上传图片
        if (this.selectedFile) {
          const imageUrl = await this.uploadImage(this.selectedFile);
          if (imageUrl) {
            this.newLink.imageUrl = imageUrl;
          } else {
            this.$toast('图片上传失败');
            return;
          }
        }

        if (this.isEditing) {
          success = await this.updatePartnershipLink(this.editingId, this.newLink);
        } else {
          success = await this.addPartnershipLink(this.newLink);
        }

        if (success) {
          this.closeAddLinkModal();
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
          this.$toast('图片上传成功');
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
    }
  }
}
</script>

<style scoped>
.partnership-links {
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

.batch-delete-btn, .add-link-btn {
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

.add-link-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.add-link-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.table-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  overflow: hidden;
  margin-bottom: 24px;
}

.partner-table {
  width: 100%;
  border-collapse: collapse;
}

.partner-table th,
.partner-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}

.partner-table th {
  background: #f8fafc;
  font-weight: 600;
  color: #374151;
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.checkbox-col {
  width: 50px;
  text-align: center;
}

.action-col {
  width: 120px;
  text-align: center;
}

.partner-table tbody tr:hover {
  background: #f8fafc;
}

.partner-row {
  transition: all 0.2s ease;
}

.partner-name {
  font-weight: 600;
  color: #1a202c;
}

.partner-url {
  color: #3182ce;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}

.partner-url:hover {
  text-decoration: underline;
  color: #2c5282;
}

.partner-url i {
  font-size: 12px;
  opacity: 0.7;
}

.partner-image {
  width: 60px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f8fafc;
  border-radius: 8px;
  overflow: hidden;
}

.partner-image img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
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
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  font-size: 12px;
}

.edit-btn {
  background: #e6fffa;
  color: #319795;
}

.edit-btn:hover {
  background: #b2f5ea;
  transform: scale(1.1);
}

.delete-btn {
  background: #fed7d7;
  color: #c53030;
}

.delete-btn:hover {
  background: #feb2b2;
  transform: scale(1.1);
}

.loading, .error, .no-data {
  text-align: center;
  padding: 60px 20px;
}

.loading-spinner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #667eea;
  font-size: 16px;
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
  background: #3182ce;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s ease;
}

.retry-btn:hover {
  background: #2c5282;
  transform: translateY(-1px);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #718096;
}

.empty-state i {
  font-size: 48px;
  color: #cbd5e0;
}

.empty-state p {
  font-size: 16px;
  margin: 0;
}

.add-first-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.add-first-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 20px 24px;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.pagination-info {
  color: #718096;
  font-size: 14px;
}

.pagination {
  display: flex;
  gap: 8px;
}

.page-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border: 2px solid #e2e8f0;
  background: white;
  cursor: pointer;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  border-color: #667eea;
  color: #667eea;
  transform: translateY(-1px);
}

.page-btn.active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-color: transparent;
}

.page-btn:disabled {
  background: #f7fafc;
  color: #cbd5e0;
  cursor: not-allowed;
  transform: none;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: white;
  border-radius: 16px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.9);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  color: #1a202c;
  font-size: 20px;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #718096;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #f7fafc;
  color: #1a202c;
}

.modal-body {
  padding: 24px;
}

/* 现代化表单样式 */
.modern-modal {
  max-width: 600px;
}

.modern-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px 16px 0 0;
  padding: 0;
  border: none;
}

.header-content {
  display: flex;
  align-items: center;
  padding: 24px;
  gap: 16px;
}

.header-icon {
  width: 48px;
  height: 48px;
  background: rgba(255,255,255,0.2);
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

.modern-close {
  position: absolute;
  top: 16px;
  right: 16px;
  width: 32px;
  height: 32px;
  background: rgba(255,255,255,0.2);
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.modern-close:hover {
  background: rgba(255,255,255,0.3);
  transform: scale(1.1);
}

.modern-body {
  padding: 32px;
  background: #fafbfc;
}

.modern-form {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.modern-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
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
  display: flex;
  align-items: center;
}

.modern-input {
  width: 100%;
  padding: 16px 48px 16px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 14px;
  background: white;
  transition: all 0.3s ease;
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.modern-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  transform: translateY(-1px);
}

.modern-input::placeholder {
  color: #a0aec0;
}

.input-icon {
  position: absolute;
  right: 16px;
  color: #a0aec0;
  font-size: 16px;
  pointer-events: none;
}

.image-preview-container {
  margin-top: 12px;
  padding: 16px;
  background: white;
  border-radius: 12px;
  border: 2px dashed #e2e8f0;
}

.preview-label {
  font-size: 12px;
  color: #718096;
  margin-bottom: 8px;
  font-weight: 500;
}

.image-preview {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80px;
}

.preview-image {
  max-width: 100%;
  max-height: 120px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  object-fit: contain;
}

.modern-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #e2e8f0;
}

.modern-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  text-transform: none;
}

.modern-btn i {
  font-size: 12px;
}

.btn-secondary.modern-btn {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
}

.btn-secondary.modern-btn:hover {
  background: #edf2f7;
  border-color: #cbd5e0;
  transform: translateY(-1px);
}

.btn-primary.modern-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-primary.modern-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-primary.modern-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* 删除确认模态框 */
.delete-modal {
  max-width: 400px;
}

.delete-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  text-align: center;
  margin-bottom: 24px;
}

.delete-content i {
  font-size: 48px;
  color: #f56565;
}

.delete-content p {
  margin: 0;
  color: #4a5568;
  font-size: 16px;
  line-height: 1.5;
}

.delete-info {
  background: #f7fafc;
  padding: 12px 16px;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  color: #2d3748;
  font-size: 14px;
}

.form-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-secondary {
  background: #f7fafc;
  color: #4a5568;
  border: 2px solid #e2e8f0;
}

.btn-secondary:hover {
  background: #edf2f7;
}

.btn-danger {
  background: #fed7d7;
  color: #c53030;
  border: 2px solid #feb2b2;
}

.btn-danger:hover:not(:disabled) {
  background: #feb2b2;
}

.btn-danger:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 图片上传样式 */
.upload-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.upload-area {
  position: relative;
  min-height: 200px;
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #fafbfc;
  overflow: hidden;
}

.upload-area:hover {
  border-color: #667eea;
  background: #f7fafc;
}

.upload-area.dragover {
  border-color: #667eea;
  background: #edf2f7;
  transform: scale(1.02);
}

.upload-area.has-image {
  border-style: solid;
  border-color: #667eea;
  background: white;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  text-align: center;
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
  color: #4a5568;
}

.upload-hint {
  font-size: 12px;
  color: #a0aec0;
}

.uploaded-image {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.uploaded-image .preview-image {
  max-width: 100%;
  max-height: 180px;
  border-radius: 8px;
  object-fit: contain;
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
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.change-image-btn {
  background: #3182ce;
  color: white;
}

.change-image-btn:hover {
  background: #2c5282;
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
  border: 1px solid #e2e8f0;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e2e8f0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 12px;
  font-weight: 600;
  color: #4a5568;
  min-width: 40px;
  text-align: center;
}

.upload-error {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: #fed7d7;
  border: 1px solid #feb2b2;
  border-radius: 8px;
  color: #c53030;
  font-size: 14px;
}

.upload-error i {
  font-size: 16px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .partnership-links {
    padding: 16px;
  }
  
  .header {
    flex-direction: column;
    gap: 20px;
    align-items: stretch;
  }
  
  .actions {
    justify-content: stretch;
  }
  
  .batch-delete-btn, .add-link-btn {
    flex: 1;
    justify-content: center;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 16px;
    align-items: center;
  }
  
  .partner-table {
    font-size: 14px;
  }
  
  .partner-table th,
  .partner-table td {
    padding: 12px 8px;
  }
  
  .partner-image {
    width: 50px;
    height: 35px;
  }
  
  .modern-modal {
    margin: 20px;
    max-width: none;
  }
  
  .modern-body {
    padding: 24px;
  }
  
  .header-content {
    padding: 20px;
  }
  
  .modern-actions {
    flex-direction: column;
  }
  
  .modern-btn {
    width: 100%;
    justify-content: center;
  }
  
  .upload-area {
    min-height: 150px;
  }
  
  .upload-placeholder i {
    font-size: 36px;
  }
  
  .upload-placeholder p {
    font-size: 14px;
  }
  
  .change-image-btn, .remove-image-btn {
    padding: 6px 12px;
    font-size: 11px;
  }
}
</style>