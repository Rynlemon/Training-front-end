<template> 
<div> 
  <h1>学生列表</h1>
  <table class="table table-striped"> 
    <thead>
      <tr>
        <th>ID</th>
        <th>姓名</th>
        <th>性别</th>
        <th>年龄</th>
        <th>操作</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="student in students" :key="student.id">
        <td>{{ student.id }}</td>
        <td>{{ student.name }}</td>
        <td>{{ student.sex }}</td>
        <td>{{ student.age }}</td>
        <td>
          <button class="btn btn-primary" @click="editStudent(student.id)">编辑</button>
          <button class="btn btn-danger" @click="deleteStudent(student.id)">删除</button>
        </td>
      </tr>
    </tbody>
  </table>
</div>
</template>
<script>
    import axios from 'axios';  // 导入HTTP请求库

export default {
  name: 'StudentList',         // 组件名称
  data() {
    return {
      students: []             // 响应式数据：存储学生列表（初始为空数组）
    }
  },
  created() {                  // 生命周期钩子：组件创建后立即执行
    this.fetchStudents();      // 调用数据获取方法
  },
  methods: {
    async fetchStudents() {    // 异步方法：获取学生数据
      try {
        // 发送GET请求到指定API端点
        const response = await axios.get('/api/student/getAllStudent');
        // 将响应数据赋值给students数组（触发视图更新）
        this.students = response.data.data;
      } catch (error) {        // 错误处理
        console.error('获取学生数据失败:', error);  // 控制台输出错误详情
        alert('无法加载学生数据，请检查网络连接'); // 用户提示
      }
    }
  }
}
</script>
<style scoped>
h1 {
  color: #42b983;
  margin-bottom: 20px;
}
.table {
  width: 80%;
  margin: 0 auto;
  border-collapse: collapse;
}
th, td {
  border: 1px solid #ddd;
  padding: 8px;
}
th {
  background: #f5f5f5;
}
.btn {
  padding: 4px 12px;
  margin-right: 6px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.btn-primary {
  background: #42b983;
  color: #fff;
}
.btn-danger {
  background: #e74c3c;
  color: #fff;
}
</style>
