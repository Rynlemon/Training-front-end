<template>
  <div>
    <!-- ... existing code ... -->
    <el-table :data="shoesList" style="width: 100%">
      <el-table-column prop="id" label="编号" width="180"></el-table-column>
      <el-table-column prop="type" label="类型"></el-table-column>
      <el-table-column prop="brand" label="品牌"></el-table-column>
      <el-table-column prop="name" label="名称"></el-table-column>
      <el-table-column prop="originalPrice" label="原价"></el-table-column>
      <el-table-column prop="origin" label="产地"></el-table-column>
      <el-table-column prop="gender" label="性别"></el-table-column>
      <el-table-column prop="color" label="颜色"></el-table-column>
      <el-table-column prop="status" label="禁用状态">
        <template slot-scope="scope">
          <el-switch v-model="scope.row.status"></el-switch>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template slot-scope="scope">
          <el-button size="mini" @click="handleEdit(scope.$index, scope.row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[5, 10, 20, 50]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total">
    </el-pagination>
    <!-- ... existing code ... -->
  </div>
</template>

<script>
export default {
  data() {
    return {
      shoesList: [], // 商品列表
      pageNum: 1, // 当前页码
      pageSize: 5, // 每页显示条数
      total: 0 // 总条数
    };
  },
  created() {
    this.fetchShoesList();
  },
  methods: {
    async fetchShoesList() {
      try {
        const response = await this.$axios.post('/api/getShoesList', {
          pageNum: this.pageNum,
          pageSize: this.pageSize
        });
        this.shoesList = response.data.list;
        this.total = response.data.total;
      } catch (error) {
        console.error('Failed to fetch shoes list:', error);
      }
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.fetchShoesList();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.fetchShoesList();
    },
    handleEdit(index, row) {
      // 编辑操作
    }
  }
};
</script>