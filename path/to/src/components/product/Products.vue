<template>
  <div>
    <!-- ... existing code ... -->
    <van-table>
      <van-tr>
        <van-th>编号</van-th>
        <van-th>类型</van-th>
        <van-th>品牌</van-th>
        <van-th>名称</van-th>
        <van-th>原价</van-th>
        <van-th>产地</van-th>
        <van-th>性别</van-th>
        <van-th>颜色</van-th>
        <van-th>禁用状态</van-th>
        <van-th>操作</van-th>
      </van-tr>
      <van-tr v-for="item in products" :key="item.shoeId">
        <van-td>{{ item.shoeId }}</van-td>
        <van-td>{{ item.shoesType.typeName }}</van-td>
        <van-td>{{ item.brand.brandName }}</van-td>
        <van-td>{{ item.name }}</van-td>
        <van-td>{{ item.originalPrice }}</van-td>
        <van-td>{{ item.origin }}</van-td>
        <van-td>{{ item.genderApplication }}</van-td>
        <van-td>{{ item.color.colorName }}</van-td>
        <van-td>
          <van-switch v-model="item.disableStatus === '0'" @change="toggleStatus(item)" />
        </van-td>
        <van-td>
          <van-button type="primary" size="small" @click="editProduct(item)">编辑</van-button>
        </van-td>
      </van-tr>
    </van-table>
    <van-pagination
      v-model="currentPage"
      :total-items="totalItems"
      :items-per-page="pageSize"
      @change="handlePageChange"
    />
    <!-- ... existing code ... -->
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      products: [],
      totalItems: 0,
      currentPage: 1,
      pageSize: 5,
      pageNum: 1,
    };
  },
  created() {
    this.fetchProducts();
  },
  methods: {
    async fetchProducts() {
      try {
        const response = await axios.post('/api/getShoesList', {
          pageNum: this.pageNum,
          pageSize: this.pageSize,
        });
        if (response.data.code === 200) {
          this.products = response.data.data.list;
          this.totalItems = response.data.data.total;
        } else {
          console.error('Failed to fetch products:', response.data.msg);
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      }
    },
    handlePageChange(page) {
      this.pageNum = page;
      this.fetchProducts();
    },
    toggleStatus(item) {
      // Handle status toggle logic here
    },
    editProduct(item) {
      // Handle product edit logic here
    },
  },
};
</script>

<style scoped>
/* ... existing code ... */
</style>