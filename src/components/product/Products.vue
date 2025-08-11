<template>
  <div>
    <div class="products">
      <div class="header">
        <div class="header-content">
          <h1>产品管理</h1>
          <p class="subtitle">管理您的产品信息</p>
        </div>
        <div class="actions">
          <button 
            class="add-product-btn" @click="showAddProductModal = true">
            <i class="fas fa-plus"></i>
            新增产品
          </button>
        </div>
      </div>
      <!-- 产品表格 -->
      <div class="table-container">
        <table class="product-table">
          <thead>
            <tr>
              <th>编号</th>
              <th>名称</th>
              <th>图片</th>
              <th>品牌</th>
              <th>类型</th>
              <th>原价</th>
              <th>折扣价</th>
              <th>上市时间</th>
              <th>产地</th>
              <th>性别</th>
              <th>颜色</th>
              <th>状态</th>
              <th class="action-col">操作</th>
            </tr>
          </thead>
          <tbody v-if="loading">
            <tr>
              <td colspan="13" class="loading">
                <div class="loading-spinner">
                  <i class="fas fa-spinner fa-spin"></i>
                  加载中...
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="error">
            <tr>
              <td colspan="13" class="error">
                <div class="error-content">
                  <i class="fas fa-exclamation-triangle"></i>
                  <span>加载失败: {{ error }}</span>
                  <button @click="fetchProducts" class="retry-btn">
                    <i class="fas fa-redo"></i>
                    重新加载
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else-if="products.length === 0">
            <tr>
              <td colspan="13" class="no-data">
                <div class="empty-state">
                  <i class="fas fa-tags"></i>
                  <p>暂无产品信息</p>
                </div>
              </td>
            </tr>
          </tbody>
          <tbody v-else>
            <tr v-for="product in products" :key="product.shoeId" class="product-row">
              <td>{{ product.shoeId }}</td>
              <td class="product-name">{{ product.name || '未设置' }}</td>
              <td style="text-align: center;">
                <div v-if="(product.productImageUrls && product.productImageUrls.length > 0) || product.productImageUrl" class="product-images-container">
                  <img 
                    v-for="(imageUrl, index) in (product.productImageUrls || (product.productImageUrl ? [product.productImageUrl] : [])).slice(0, 3)"
                    :key="index"
                    :src="'http://localhost:8083/image/' + imageUrl"
                    :alt="product.name || '产品图片'"
                    class="product-table-image"
                    @error="handleImageError($event)"
                  >
                  <div v-if="(product.productImageUrls || (product.productImageUrl ? [product.productImageUrl] : [])).length > 3" class="more-images-indicator">
                    +{{ (product.productImageUrls || (product.productImageUrl ? [product.productImageUrl] : [])).length - 3 }}
                  </div>
                </div>
                <div 
                  v-else
                  class="no-image-placeholder"
                ></div>
              </td>
              <td>{{ product.brand && product.brand.brandName }}</td>
              <td>{{ product.shoesType && product.shoesType.typeName }}</td>
              <td>{{ product.originalPrice }}</td>
              <td>{{ product.discountPrice }}</td>
              <td>{{ product.launchDate }}</td>
              <td>{{ product.origin }}</td>
              <td>{{ product.genderApplication }}</td>
              <td>{{ product.color && product.color.colorName }}</td>
              <td>
                <button 
                  class="status-btn" 
                  :class="getStatusClass(product.disableStatus)"
                  @click="toggleStatus(product)"
                  :title="getStatusText(product.disableStatus)"
                >
                  {{ getStatusText(product.disableStatus) }}
                </button>
              </td>
              <td class="action-col">
                <div class="action-buttons">
                  <button 
                    class="edit-btn" 
                    @click="onEdit(product)"
                    title="编辑"
                  >
                    <i class="fas fa-edit"></i>
                  </button>
                  <button 
                    class="delete-btn" 
                    @click="onDelete(product)"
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

    <!-- 新增产品模态框 -->
    <div v-if="showAddProductModal" class="modal-overlay" @click="showAddProductModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>新增产品</h2>
          <button class="close-btn" @click="showAddProductModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitAddProduct">
            <div class="form-row">
              <div class="form-group">
                <label>产品类型 *</label>
                <select v-model="addProductForm.shoesType.typeId" required>
                  <option value="">请选择产品类型</option>
                  <option v-for="type in shoesTypes" :key="type.typeId" :value="type.typeId">
                    {{ type.typeName }}
                  </option>
                </select>
              </div>
              
              <div class="form-group">
                <label>品牌 *</label>
                <select v-model="addProductForm.brand.brandId" required>
                  <option value="">请选择品牌</option>
                  <option v-for="brand in brands" :key="brand.brandId" :value="brand.brandId">
                    {{ brand.brandName }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>编号 *</label>
                <input type="text" v-model="addProductForm.serialNumber" required>
              </div>
              
              <div class="form-group">
                <label>颜色 *</label>
                <select v-model="addProductForm.color.colorId" required>
                  <option value="">请选择颜色</option>
                  <option v-for="color in colors" :key="color.colorId" :value="color.colorId">
                    {{ color.colorName }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>折扣价 *</label>
                <input type="number" v-model="addProductForm.discountPrice" required>
              </div>
              
              <div class="form-group">
                <label>上市时间 *</label>
                <input type="date" v-model="addProductForm.launchDate" required>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>产地 *</label>
                <input type="text" v-model="addProductForm.origin" required>
              </div>
              
              <div class="form-group">
                <label>性别 *</label>
                <select v-model="addProductForm.genderApplication" required>
                  <option value="">请选择性别</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                  <option value="通用">通用</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>原价 *</label>
                <input type="number" v-model="addProductForm.originalPrice" required>
              </div>
              
              <div class="form-group">
                <label>状态 *</label>
                <select v-model="addProductForm.disableStatus" required>
                  <option value="0">启用</option>
                  <option value="1">禁用</option>
                </select>
              </div>
            </div>
            
            <div class="form-group">
              <label>产品名称 *</label>
              <input type="text" v-model="addProductForm.name" required>
            </div>
            
            <div class="form-group">
              <label>产品描述</label>
              <textarea v-model="addProductForm.productDescription"></textarea>
            </div>
            
            <div class="form-group">
              <label>详细信息</label>
              <textarea v-model="addProductForm.detailedInfo"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>商品积分</label>
                <input type="number" v-model.number="addProductForm.singleItemPoint" placeholder="请输入商品积分">
              </div>
            </div>
            
            <div class="form-group">
              <label>产品图片</label>
              <div class="image-upload-container">
                <div class="image-upload-area" @click="triggerImageUpload">
                  <input 
                    type="file" 
                    @change="handleImageUpload" 
                    accept="image/*" 
                    ref="imageInput"
                    style="display: none;"
                  >
                  <div class="upload-placeholder">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>点击上传图片</p>
                    <span>支持 JPG、PNG、GIF 格式</span>
                  </div>
                </div>
                <div v-if="addProductForm.productImageUrls.length > 0" class="image-preview-container">
                  <div class="image-preview-grid">
                    <div class="image-preview-item" v-for="(imageUrl, index) in addProductForm.productImageUrls" :key="index">
                      <img 
                        :src="'http://localhost:8083/image/' + imageUrl" 
                        alt="预览图片"
                        class="preview-image"
                        @error="handleImageError($event)"
                      >
                      <div class="image-actions">
                        <button 
                          type="button" 
                          class="preview-btn" 
                          @click="previewImage('http://localhost:8083/image/' + imageUrl)"
                          title="预览"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                        <button 
                          type="button" 
                          class="delete-btn" 
                          @click="removeImage(index)"
                          title="删除"
                        >
                          <i class="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>  
                  </div>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label>尺寸库存 *</label>
              <div class="size-inventory" v-for="(inventory, index) in addProductForm.inventoryList" :key="index">
                <select v-model="inventory.sizeId" required>
                  <option value="">请选择尺寸</option>
                  <option v-for="size in sizes" :key="size.sizeId" :value="size.sizeId">
                    {{ size.sizeNumber }}
                  </option>
                </select>
                <input type="number" v-model.number="inventory.quantity" placeholder="库存量" required>
                <button type="button" class="remove-btn" @click="removeInventory(index)" v-if="addProductForm.inventoryList.length > 1">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
              <button type="button" class="add-size-btn" @click="addInventory">
                <i class="fas fa-plus"></i> 添加尺寸
              </button>
            </div>
            
            <div class="form-actions">
              <button type="button" class="cancel-btn" @click="showAddProductModal = false">取消</button>
              <button type="submit" class="submit-btn">保存</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- 编辑产品模态框 -->
    <div v-if="showEditProductModal" class="modal-overlay" @click="showEditProductModal = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>编辑产品</h2>
          <button class="close-btn" @click="showEditProductModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitEditProduct">
            <div class="form-row">
              <div class="form-group">
                <label>产品类型 *</label>
                <select v-model="editProductForm.shoesType.typeId" required>
                  <option value="">请选择产品类型</option>
                  <option v-for="type in shoesTypes" :key="type.typeId" :value="type.typeId">
                    {{ type.typeName }}
                  </option>
                </select>
              </div>
              
              <div class="form-group">
                <label>品牌 *</label>
                <select v-model="editProductForm.brand.brandId" required>
                  <option value="">请选择品牌</option>
                  <option v-for="brand in brands" :key="brand.brandId" :value="brand.brandId">
                    {{ brand.brandName }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>编号 *</label>
                <input type="text" v-model="editProductForm.serialNumber" required>
              </div>
              
              <div class="form-group">
                <label>颜色 *</label>
                <select v-model="editProductForm.color.colorId" required>
                  <option value="">请选择颜色</option>
                  <option v-for="color in colors" :key="color.colorId" :value="color.colorId">
                    {{ color.colorName }}
                  </option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>折扣价 *</label>
                <input type="number" v-model="editProductForm.discountPrice" required>
              </div>
              
              <div class="form-group">
                <label>上市时间 *</label>
                <input type="date" v-model="editProductForm.launchDate" required>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>产地 *</label>
                <input type="text" v-model="editProductForm.origin" required>
              </div>
              
              <div class="form-group">
                <label>性别 *</label>
                <select v-model="editProductForm.genderApplication" required>
                  <option value="">请选择性别</option>
                  <option value="男">男</option>
                  <option value="女">女</option>
                  <option value="通用">通用</option>
                </select>
              </div>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>原价 *</label>
                <input type="number" v-model="editProductForm.originalPrice" required>
              </div>
              
              <div class="form-group">
                <label>状态 *</label>
                <select v-model="editProductForm.disableStatus" required>
                  <option value="0">启用</option>
                  <option value="1">禁用</option>
                </select>
              </div>
            </div>
            
            <div class="form-group">
              <label>产品名称 *</label>
              <input type="text" v-model="editProductForm.name" required>
            </div>
            
            <div class="form-group">
              <label>产品描述</label>
              <textarea v-model="editProductForm.productDescription"></textarea>
            </div>
            
            <div class="form-group">
              <label>详细信息</label>
              <textarea v-model="editProductForm.detailedInfo"></textarea>
            </div>
            
            <div class="form-row">
              <div class="form-group">
                <label>商品积分</label>
                <input type="number" v-model.number="editProductForm.singleItemPoint" placeholder="请输入商品积分">
              </div>
            </div>
            
            <div class="form-group">
              <label>产品图片</label>
              <div class="image-upload-container">
                <div class="image-upload-area" @click="triggerEditImageUpload">
                  <input 
                    type="file" 
                    @change="handleEditImageUpload" 
                    accept="image/*" 
                    ref="editImageInput"
                    style="display: none;"
                  >
                  <div class="upload-placeholder">
                    <i class="fas fa-cloud-upload-alt"></i>
                    <p>点击上传图片</p>
                    <span>支持 JPG、PNG、GIF 格式</span>
                  </div>
                </div>
                <div v-if="editProductForm.productImageUrls.length > 0" class="image-preview-container">
                  <div class="image-preview-grid">
                    <div class="image-preview-item" v-for="(imageUrl, index) in editProductForm.productImageUrls" :key="index">
                      <img 
                        :src="'http://localhost:8083/image/' + imageUrl" 
                        alt="预览图片"
                        class="preview-image"
                        @error="handleImageError($event)"
                      >
                      <div class="image-actions">
                        <button 
                          type="button" 
                          class="preview-btn" 
                          @click="previewImage('http://localhost:8083/image/' + imageUrl)"
                          title="预览"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                        <button 
                          type="button" 
                          class="delete-btn" 
                          @click="removeEditImage(index)"
                          title="删除"
                        >
                          <i class="fas fa-trash"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="form-group">
              <label>尺寸库存 *</label>
              <div class="size-inventory-grid">
                <div class="size-inventory-item" v-for="(inventory, index) in editProductForm.inventoryList" :key="index">
                  <div class="size-display">
                    <span class="size-label">尺寸:</span>
                    <span class="size-value">{{ getSizeName(inventory.sizeId) }}</span>
                  </div>
                  <div class="quantity-input">
                    <span class="quantity-label">数量:</span>
                    <input 
                      type="number" 
                      v-model.number="inventory.quantity" 
                      placeholder="库存量" 
                      required
                      min="0"
                    >
                  </div>
                  <button 
                    type="button" 
                    class="remove-inventory-btn" 
                    @click="removeEditInventory(index)" 
                    v-if="editProductForm.inventoryList.length > 1"
                    title="删除"
                  >
                    <i class="fas fa-times"></i>
                  </button>
                </div>
              </div>
              <div class="add-size-section">
                <div class="add-size-form">
                  <select v-model="newSizeId" class="new-size-select">
                    <option value="">选择新尺寸</option>
                    <option v-for="size in availableSizes" :key="size.sizeId" :value="size.sizeId">
                      {{ size.sizeNumber }}
                    </option>
                  </select>
                  <input 
                    type="number" 
                    v-model.number="newQuantity" 
                    placeholder="数量" 
                    min="0"
                    class="new-quantity-input"
                  >
                  <button 
                    type="button" 
                    class="add-new-size-btn" 
                    @click="addNewSizeQuantity"
                    :disabled="!newSizeId || !newQuantity || newQuantity <= 0"
                  >
                    <i class="fas fa-plus"></i>
                  </button>
                </div>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="button" class="cancel-btn" @click="showEditProductModal = false">取消</button>
              <button type="submit" class="submit-btn">保存</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
export default {
  name: 'ProductList',
  data() {
    return {
      products: [],
      loading: false,
      error: null,
      currentPage: 1,
      pageSize: 5,
      total: 0,
      totalPages: 0,
      showAddProductModal: false,
      showEditProductModal: false,
      shoesTypes: [],
      brands: [],
      colors: [],
      sizes: [],
      addProductForm: {
        shoesType: {
          typeId: null,
          typeName: '',
          typeNotes: '',
          typeStatus: 0
        },
        brand: {
          brandId: null,
          brandGender: '',
          brandDisabledStatus: 0,
          brandName: '',
          brandNotes: ''
        },
        serialNumber: '',
        color: {
          colorId: null,
          colorName: '',
          colorDisabledStatus: 0,
          colorNotes: ''
        },
        discountPrice: '',
        launchDate: '',
        origin: '',
        genderApplication: '',
        originalPrice: '',
        disableStatus: '0',
        name: '',
        productDescription: '',
        detailedInfo: '',
        singleItemPoint: 0,
        productImageUrls: [],
        inventoryList: [
          { sizeId: null, quantity: null }
        ]
      },
      editProductForm: {
        shoeId: null,
        shoesType: {
          typeId: null,
          typeName: '',
          typeNotes: '',
          typeStatus: 0
        },
        brand: {
          brandId: null,
          brandGender: '',
          brandDisabledStatus: 0,
          brandName: '',
          brandNotes: ''
        },
        serialNumber: '',
        color: {
          colorId: null,
          colorName: '',
          colorDisabledStatus: 0,
          colorNotes: ''
        },
        discountPrice: '',
        launchDate: '',
        origin: '',
        genderApplication: '',
        originalPrice: '',
        disableStatus: '0',
        name: '',
        productDescription: '',
        detailedInfo: '',
        singleItemPoint: 0,
        productImageUrls: [],
        inventoryList: [
          { sizeId: null, quantity: null }
        ]
      },
      defaultImage: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjUwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjZTJlOGYwIi8+PHRleHQgeD0iMjUiIHk9IjI1IiBmb250LXNpemU9IjgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5OTyBJTUFHRTwvdGV4dD48L3N2Zz4=',
      newSizeId: null,
      newQuantity: null,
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
    },
    availableSizes() {
      // 过滤掉已经选择的尺寸
      const usedSizeIds = this.editProductForm.inventoryList
        .map(item => item.sizeId)
        .filter(id => id !== null)
      
      return this.sizes.filter(size => !usedSizeIds.includes(size.sizeId))
    }
  },
  mounted() {
    this.fetchProducts();
    this.fetchShoesTypes();
    this.fetchBrands();
    this.fetchColors();
    this.fetchSizes();
  },
  methods: {
    async fetchProducts() {
      this.loading = true;
      this.error = null;
      try {
        const params = new URLSearchParams();
        params.append('pageNum', this.currentPage);
        params.append('pageSize', this.pageSize);
        const response = await axios.post('/api/getShoesList', params);
        if (response.data.code === 200) {
          const responseData = response.data.data;
          this.products = responseData.list || [];
          this.total = responseData.total || 0;
          this.totalPages = responseData.pages || Math.ceil(this.total / this.pageSize);
        } else {
          throw new Error(response.data.msg || '获取产品信息失败');
        }
      } catch (error) {
        this.error = error.message || '获取产品信息失败';
      } finally {
        this.loading = false;
      }
    },
    async fetchShoesTypes() {
      try {
        const response = await axios.post('/api/getAllShoesTypeList');
        if (response.data.code === 200) {
          this.shoesTypes = response.data.data || [];
        }
      } catch (error) {
        console.error('获取产品类型失败:', error);
      }
    },
    async fetchBrands() {
      try {
        const response = await axios.post('/api/getAllBrandList');
        if (response.data.code === 200) {
          this.brands = response.data.data || [];
        }
      } catch (error) {
        console.error('获取品牌失败:', error);
      }
    },
    async fetchColors() {
      try {
        const response = await axios.post('/api/getAllColorList');
        if (response.data.code === 200) {
          this.colors = response.data.data || [];
        }
      } catch (error) {
        console.error('获取颜色失败:', error);
      }
    },
    async fetchSizes() {
      try {
        const response = await axios.post('/api/getAllShoesSizeList');
        if (response.data.code === 200) {
          this.sizes = response.data.data || [];
        }
      } catch (error) {
        console.error('获取尺寸失败:', error);
      }
    },
    changePage(page) {
      if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
        this.currentPage = page;
        this.fetchProducts();
      }
    },
    getStatusClass(status) {
      return status === '1' || status === 1 ? 'inactive status-badge' : 'active status-badge';
    },
    getStatusText(status) {
      return status === '1' || status === 1 ? '禁用' : '启用';
    },
    async toggleStatus(product) {
      const currentStatus = product.disableStatus === 1 || product.disableStatus === '1' ? 1 : 0;
      const newStatus = currentStatus === 0 ? 1 : 0;
      try {
        const params = new URLSearchParams();
        params.append('shoeId', product.shoeId);
        params.append('disableStatus', newStatus);
        const response = await axios.post('/api/updateDisableStatus', params);
        if (response.data && response.data.code === 200) {
          product.disableStatus = newStatus;
          this.$toast && this.$toast.success('状态切换成功');
        } else {
          this.$toast && this.$toast.fail('状态切换失败');
          console.error('切换状态失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('状态切换异常');
        console.error('切换状态异常:', error);
      }
    },
    async onDelete(product) {
      try {
        const params = new URLSearchParams();
        params.append('shoeId', product.shoeId);
        const response = await axios.post('/api/deleteShoes', params);
        if (response.data && response.data.code === 200) {
          this.$toast && this.$toast.success('删除成功');
          this.fetchProducts();
        } else {
          this.$toast && this.$toast.fail('删除失败');
          console.error('删除失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('删除异常');
        console.error('删除异常:', error);
      }
    },
    addInventory() {
      this.addProductForm.inventoryList.push({ sizeId: null, quantity: null });
    },
    removeInventory(index) {
      this.addProductForm.inventoryList.splice(index, 1);
    },
    addEditInventory() {
      this.editProductForm.inventoryList.push({ sizeId: null, quantity: null });
    },
    removeEditInventory(index) {
      this.editProductForm.inventoryList.splice(index, 1);
    },
    async handleImageUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('flimage', file);

      try {
        const response = await axios.post('/api/uploadImage', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        if (response.data && response.data.code === 200) {
          this.addProductForm.productImageUrls.push(response.data.data);
          this.$toast && this.$toast.success('图片上传成功');
        } else {
          this.$toast && this.$toast.fail('图片上传失败: ' + (response.data.msg || ''));
          console.error('图片上传失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('图片上传异常');
        console.error('图片上传异常:', error);
      }
    },
    async handleEditImageUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const formData = new FormData();
      formData.append('flimage', file);

      try {
        const response = await axios.post('/api/uploadImage', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        if (response.data && response.data.code === 200) {
          this.editProductForm.productImageUrls.push(response.data.data);
          this.$toast && this.$toast.success('图片上传成功');
        } else {
          this.$toast && this.$toast.fail('图片上传失败: ' + (response.data.msg || ''));
          console.error('图片上传失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('图片上传异常');
        console.error('图片上传异常:', error);
      }
    },
    async submitAddProduct() {
      try {
        // 构建请求数据
        const payload = {
          brand: {
            brandDisabledStatus: 0,
            brandGender: '',
            brandId: this.addProductForm.brand.brandId,
            brandName: '',
            brandNotes: ''
          },
          color: {
            colorDisabledStatus: 0,
            colorId: this.addProductForm.color.colorId,
            colorName: '',
            colorNotes: ''
          },
          detailedInfo: this.addProductForm.detailedInfo||'',
          disableStatus: this.addProductForm.disableStatus,
          discountPrice: this.addProductForm.discountPrice,
          genderApplication: this.addProductForm.genderApplication,
          inventoryList: this.addProductForm.inventoryList.map(item => ({
            quantity: item.quantity,
            shoeId: 0,
            sizeId: item.sizeId
          })),
          launchDate: this.addProductForm.launchDate,
          name: this.addProductForm.name,
          origin: this.addProductForm.origin,
          originalPrice: this.addProductForm.originalPrice,
          productDescription: this.addProductForm.productDescription,
          productImageUrls: this.addProductForm.productImageUrls,
          serialNumber: this.addProductForm.serialNumber,
          shoeId: 0,
          shoesType: {
            typeId: this.addProductForm.shoesType.typeId,
            typeName: '',
            typeNotes: '',
            typeStatus: 0
          },
          singleItemPoint: (this.addProductForm.singleItemPoint || 0),
          totalSales: (this.addProductForm.totalSales || 0),
        };

        const response = await axios.post('/api/addShoes', payload);
        if (response.data && response.data.code === 200) {
          this.$toast && this.$toast.success('新增成功');
          console.log('新增成功:', payload);
          this.showAddProductModal = false;
          // 重置表单
          this.resetAddProductForm();
          this.fetchProducts();
        } else {
          this.$toast && this.$toast.fail('新增失败: ' + (response.data.msg || ''));
          console.error('新增失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('新增异常');
        console.error('新增异常:', error);
      }
    },
    async submitEditProduct() {
      console.log(this.editProductForm);
      console.log(this.editProductForm.inventoryList);
      try {
        // 构建请求数据
        const payload = {
          brand: {
            brandDisabledStatus: this.editProductForm.brand.brandDisabledStatus,
            brandGender: this.editProductForm.brand.brandGender,
            brandId: this.editProductForm.brand.brandId,
            brandName: this.editProductForm.brand.brandName,
            brandNotes: this.editProductForm.brand.brandNotes
          },
          color: {
            colorDisabledStatus: this.editProductForm.color.colorDisabledStatus,
            colorId: this.editProductForm.color.colorId,
            colorName: this.editProductForm.color.colorName,
            colorNotes: this.editProductForm.color.colorNotes
          },
          detailedInfo: this.editProductForm.detailedInfo || '',
          disableStatus: this.editProductForm.disableStatus,
          discountPrice: this.editProductForm.discountPrice,
          genderApplication: this.editProductForm.genderApplication,
          inventoryList: this.editProductForm.inventoryList.map(item => ({
            quantity: item.quantity,
            shoeId: this.editProductForm.shoeId,
            sizeId: item.sizeId
          })),
          launchDate: this.editProductForm.launchDate,
          name: this.editProductForm.name,
          origin: this.editProductForm.origin,
          originalPrice: this.editProductForm.originalPrice,
          productDescription: this.editProductForm.productDescription,
          productImageUrls: this.editProductForm.productImageUrls,
          serialNumber: this.editProductForm.serialNumber,
          shoeId: this.editProductForm.shoeId,
          shoesType: {
            typeId: this.editProductForm.shoesType.typeId,
            typeName: this.editProductForm.shoesType.typeName,
            typeNotes: this.editProductForm.shoesType.typeNotes,
            typeStatus: this.editProductForm.shoesType.typeStatus
          },
          singleItemPoint: (this.editProductForm.singleItemPoint || 0),
          totalSales: 0
        };

        const response = await axios.post('/api/editShoes', payload);
        if (response.data && response.data.code === 200) {
          this.$toast && this.$toast.success('编辑成功');
          this.showEditProductModal = false;
          this.fetchProducts();
        } else {
          this.$toast && this.$toast.fail('编辑失败: ' + (response.data.msg || ''));
          console.error('编辑失败:', response.data);
        }
      } catch (error) {
        this.$toast && this.$toast.fail('编辑异常');
        console.error('编辑异常:', error);
      }
    },
    resetAddProductForm() {
      this.addProductForm = {
        shoesType: {
          typeId: null,
          typeName: '',
          typeNotes: '',
          typeStatus: 0
        },
        brand: {
          brandId: null,
          brandGender: '',
          brandDisabledStatus: 0,
          brandName: '',
          brandNotes: ''
        },
        serialNumber: '',
        color: {
          colorId: null,
          colorName: '',
          colorDisabledStatus: 0,
          colorNotes: ''
        },
        discountPrice: '',
        launchDate: '',
        origin: '',
        genderApplication: '',
        originalPrice: '',
        disableStatus: '0',
        name: '',
        productDescription: '',
        detailedInfo: '',
        singleItemPoint: 0,
        productImageUrls: [],
        inventoryList: [
          { sizeId: null, quantity: null }
        ]
      };
      // 重置图片输入框
      if (this.$refs.imageInput) {
        this.$refs.imageInput.value = '';
      }
    },
    handleImageError(event) {
      // 图片加载失败时显示默认图片
      event.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAiIGhlaWdodD0iNTAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHJlY3Qgd2lkdGg9IjUwIiBoZWlnaHQ9IjUwIiBmaWxsPSIjZTJlOGYwIi8+PHRleHQgeD0iMjUiIHk9IjI1IiBmb250LXNpemU9IjgiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5OTyBJTUFHRTwvdGV4dD48L3N2Zz4=';
    },
    onEdit(product) {
      // 将选中的产品数据填充到编辑表单中
      this.editProductForm = {
        shoeId: product.shoeId,
        shoesType: {
          typeId: product.shoesType ? product.shoesType.typeId : null,
          typeName: product.shoesType ? product.shoesType.typeName : '',
          typeNotes: product.shoesType ? product.shoesType.typeNotes : '',
          typeStatus: product.shoesType ? product.shoesType.typeStatus : 0
        },
        brand: {
          brandId: product.brand ? product.brand.brandId : null,
          brandGender: product.brand ? product.brand.brandGender : '',
          brandDisabledStatus: product.brand ? product.brand.brandDisabledStatus : 0,
          brandName: product.brand ? product.brand.brandName : '',
          brandNotes: product.brand ? product.brand.brandNotes : ''
        },
        serialNumber: product.serialNumber || '',
        color: {
          colorId: product.color ? product.color.colorId : null,
          colorName: product.color ? product.color.colorName : '',
          colorDisabledStatus: product.color ? product.color.colorDisabledStatus : 0,
          colorNotes: product.color ? product.color.colorNotes : ''
        },
        discountPrice: product.discountPrice || '',
        launchDate: product.launchDate || '',
        origin: product.origin || '',
        genderApplication: product.genderApplication || '',
        originalPrice: product.originalPrice || '',
        disableStatus: product.disableStatus !== undefined ? product.disableStatus.toString() : '0',
        name: product.name || '',
        productDescription: product.productDescription || '',
        detailedInfo: product.detailedInfo || '',
        singleItemPoint: product.singleItemPoint || 0,
        productImageUrls: product.productImageUrls || (product.productImageUrl ? [product.productImageUrl] : []),
        inventoryList: product.inventoryList && product.inventoryList.length > 0 
          ? product.inventoryList.map(item => ({...item})) 
          : [{ sizeId: null, quantity: null }]
      };
      
      // 重置新增尺寸表单
      this.newSizeId = null;
      this.newQuantity = null;
      
      // 显示编辑模态框
      this.showEditProductModal = true;
    },
         triggerImageUpload() {
       this.$refs.imageInput.click();
     },
     triggerEditImageUpload() {
       this.$refs.editImageInput.click();
     },
     previewImage(url) {
       window.open(url, '_blank');
     },
     removeImage(index) {
       this.addProductForm.productImageUrls.splice(index, 1);
       this.$toast && this.$toast.success('图片已删除');
     },
     removeEditImage(index) {
       this.editProductForm.productImageUrls.splice(index, 1);
       this.$toast && this.$toast.success('图片已删除');
     },
     getSizeName(sizeId) {
       const size = this.sizes.find(s => s.sizeId === sizeId)
       return size ? size.sizeNumber : '未选择'
     },
     addNewSizeQuantity() {
       if (this.newSizeId && this.newQuantity && this.newQuantity > 0) {
         this.editProductForm.inventoryList.push({
           sizeId: this.newSizeId,
           quantity: this.newQuantity
         })
         this.newSizeId = null
         this.newQuantity = null
         this.$toast && this.$toast.success('尺寸库存已添加')
       }
     }
  }
}
</script>

<style scoped>
.products {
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
.table-container {
  background: white;
  border-radius: 16px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  overflow: hidden;
  margin-bottom: 24px;
}
.product-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.product-table th {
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
.product-table td {
  padding: 16px 12px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}
.product-table tbody tr:hover {
  background: #f8fafc;
}
.product-name {
  font-weight: 600;
  color: #2d3748;
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.status-badge.active {
  background: #c6f6d5;
  color: #22543d;
}
.status-badge.inactive {
  background: #fed7d7;
  color: #c53030;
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
.action-col {
  width: 120px; /* Adjust as needed for action buttons */
  text-align: center;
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
.add-product-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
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
.add-product-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}
.add-product-btn i {
  font-size: 18px;
}

.product-images-container {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
}

.product-table-image {
  width: 40px;
  height: 40px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #e2e8f0;
}

.more-images-indicator {
  background: #667eea;
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
  line-height: 1;
}

.no-image-placeholder {
  width: 50px;
  height: 50px;
  background-color: #e2e8f0;
  border-radius: 4px;
  margin: 0 auto;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 16px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  max-width: 700px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  animation: modalAppear 0.3s ease-out;
  /* 隐藏滚动条但保持滚动功能 */
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE 10+ */
}

.modal-content::-webkit-scrollbar {
  width: 0px;
  background: transparent; /* Chrome/Safari/Webkit */
}

@keyframes modalAppear {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #edf2f7;
  background: linear-gradient(135deg, #f7fafc 0%, #ffffff 100%);
  border-radius: 16px 16px 0 0;
}

.modal-header h2 {
  margin: 0;
  color: #2d3748;
  font-weight: 700;
  font-size: 22px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #a0aec0;
  padding: 0;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: #edf2f7;
  color: #4a5568;
}

.modal-body {
  padding: 24px;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  flex: 1;
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #4a5568;
  font-size: 14px;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 15px;
  box-sizing: border-box;
  transition: all 0.2s ease;
  background-color: #ffffff;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
  font-family: inherit;
}

.size-inventory-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.size-inventory-item {
  background: #f8fafc;
  border: 1px solid #edf2f7;
  border-radius: 10px;
  padding: 15px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.size-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.size-label {
  font-weight: 600;
  color: #4a5568;
  font-size: 14px;
}

.size-value {
  background: #e2e8f0;
  padding: 4px 8px;
  border-radius: 6px;
  font-weight: 600;
  color: #2d3748;
  font-size: 14px;
}

.quantity-input {
  display: flex;
  align-items: center;
  gap: 8px;
}

.quantity-label {
  font-weight: 600;
  color: #4a5568;
  font-size: 14px;
}

.quantity-input input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.quantity-input input:focus {
  outline: none;
  border-color: #3182ce;
  box-shadow: 0 0 0 3px rgba(49, 130, 206, 0.1);
}

.remove-inventory-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  background: #fed7d7;
  color: #e53e3e;
  border: none;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: all 0.2s ease;
}

.remove-inventory-btn:hover {
  background: #feb2b2;
  transform: scale(1.1);
}

.add-size-section {
  margin-top: 15px;
  padding: 15px;
  background: #f0fff4;
  border: 1px solid #c6f6d5;
  border-radius: 10px;
}

.add-size-form {
  display: flex;
  gap: 10px;
  align-items: center;
}

.new-size-select,
.new-quantity-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 14px;
  background: white;
}

.new-size-select:focus,
.new-quantity-input:focus {
  outline: none;
  border-color: #38a169;
  box-shadow: 0 0 0 3px rgba(56, 161, 105, 0.1);
}

.add-new-size-btn {
  background: #38a169;
  color: white;
  border: none;
  border-radius: 6px;
  width: 36px;
  height: 36px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s ease;
}

.add-new-size-btn:hover:not(:disabled) {
  background: #2f855a;
  transform: translateY(-1px);
}

.add-new-size-btn:disabled {
  background: #cbd5e0;
  cursor: not-allowed;
}

.size-inventory {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  align-items: center;
  padding: 15px;
  background: #f8fafc;
  border-radius: 10px;
  border: 1px solid #edf2f7;
}

.size-inventory select,
.size-inventory input {
  flex: 1;
  margin-bottom: 0;
  padding: 10px 14px;
}

.remove-btn {
  background: #fff5f5;
  color: #fc8181;
  border: 2px solid #fed7d7;
  border-radius: 8px;
  width: 40px;
  height: 40px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-btn:hover {
  background: #fed7d7;
  color: #e53e3e;
  transform: translateY(-1px);
}

.add-size-btn {
  background: #ebf8ff;
  color: #3182ce;
  border: 2px solid #bee3f8;
  border-radius: 10px;
  padding: 12px 20px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  transition: all 0.2s ease;
  width: 100%;
  justify-content: center;
}

.add-size-btn:hover {
  background: #bee3f8;
  border-color: #90cdf4;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 30px;
  padding-top: 25px;
  border-top: 1px solid #edf2f7;
}

.cancel-btn,
.submit-btn {
  padding: 12px 24px;
  border-radius: 10px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 600;
  border: none;
  transition: all 0.2s ease;
}

.cancel-btn {
  background: #f7fafc;
  color: #4a5568;
}

.cancel-btn:hover {
  background: #edf2f7;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.submit-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.image-upload-container {
  margin-top: 10px;
}

.image-upload-area {
  border: 2px dashed #cbd5e0;
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f8fafc;
  position: relative;
  overflow: hidden;
}

.image-upload-area:hover {
  border-color: #667eea;
  background: #edf2f7;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  color: #718096;
}

.upload-placeholder i {
  font-size: 32px;
  color: #a0aec0;
  margin-bottom: 8px;
}

.upload-placeholder p {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  color: #4a5568;
}

.upload-placeholder span {
  font-size: 14px;
  color: #a0aec0;
}

.image-preview-container {
  margin-top: 20px;
}

.image-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 15px;
}

.image-preview-item {
  position: relative;
  display: inline-block;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  background: white;
  transition: transform 0.2s ease;
}

.image-preview-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.preview-image {
  max-width: 200px;
  max-height: 200px;
  display: block;
  object-fit: cover;
  border-radius: 12px;
}

.image-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-preview-item:hover .image-actions {
  opacity: 1;
}

.preview-btn,
.image-actions .delete-btn {
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  transition: all 0.2s ease;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.9);
}

.preview-btn {
  color: #3182ce;
}

.preview-btn:hover {
  background: #3182ce;
  color: white;
  transform: scale(1.1);
}

.image-actions .delete-btn {
  color: #e53e3e;
}

.image-actions .delete-btn:hover {
  background: #e53e3e;
  color: white;
  transform: scale(1.1);
}

.image-preview {
  margin-top: 15px;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid #edf2f7;
  padding: 10px;
  background: #f8fafc;
}

.image-preview img {
  max-width: 100%;
  max-height: 200px;
  display: block;
  margin: 0 auto;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}



@media (max-width: 768px) {
  .products {
    padding: 16px;
  }
  .header {
    flex-direction: column;
    gap: 16px;
    align-items: stretch;
  }
  .product-table {
    font-size: 12px;
  }
  .product-table th,
  .product-table td {
    padding: 12px 8px;
  }
  .product-name {
    max-width: 120px;
  }
  .action-col {
    width: 100px; /* Adjust for smaller screens */
  }
  .action-buttons {
    flex-direction: column;
    gap: 8px;
  }
  .edit-btn, .delete-btn {
    width: 100%;
    justify-content: flex-start;
    padding-left: 0;
  }
  
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
  
  .size-inventory-grid {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  
  .size-inventory-item {
    padding: 12px;
  }
  
  .add-size-form {
    flex-direction: column;
    gap: 8px;
  }
  
  .new-size-select,
  .new-quantity-input {
    width: 100%;
  }
  
  .add-new-size-btn {
    width: 100%;
    height: 40px;
  }
  
  .size-inventory {
    flex-direction: column;
    align-items: stretch;
  }
  
  .size-inventory select,
  .size-inventory input {
    width: 100%;
  }
  
  .modal-content {
    margin: 10px;
  }
  
  .modal-header,
  .modal-body {
    padding: 24px;
  }
  
  .modal-header h2 {
    font-size: 24px;
  }
  
  .image-upload-area {
    padding: 20px;
  }
  
  .upload-placeholder i {
    font-size: 24px;
  }
  
  .upload-placeholder p {
    font-size: 14px;
  }
  
  .upload-placeholder span {
    font-size: 12px;
  }
  
  .image-preview-grid {
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 10px;
  }
  
  .preview-image {
    max-width: 120px;
    max-height: 120px;
  }
}

@media (max-width: 480px) {
  .product-table {
    display: block;
    overflow-x: auto;
  }
  .product-table th,
  .product-table td {
    min-width: 100px;
  }
  .action-col {
    width: 100px; /* Adjust for smaller screens */
  }
  .action-buttons {
    flex-direction: column;
    gap: 8px;
  }
  .edit-btn, .delete-btn {
    width: 100%;
    justify-content: flex-start;
    padding-left: 0;
  }
}
</style>