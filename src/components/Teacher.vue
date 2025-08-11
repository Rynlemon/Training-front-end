<template>
  <div>
    <h1>教师列表</h1>
    <table class="teacher-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>姓名</th>
          <th>性别</th>
          <th>年龄</th>
          <th>学科</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="teacher in teachers" :key="teacher.id">
          <td>{{ teacher.id }}</td>
          <td>{{ teacher.name }}</td>
          <td>{{ teacher.sex }}</td>
          <td>{{ teacher.age }}</td>
          <td>{{ teacher.course }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
<script>
import axios from 'axios';
export default {
    name:'TeacherComponent', // 组件名称
    data() {          // 响应式数据 
        return {
            teachers: []   // 存储教师列表（初始为空数组）
        }
    },
    created() {         // 组件创建时执行
        this.fetchTeachers();  // 调用fetchTeachers方法，获取教师数据
    },
    methods: {
        async fetchTeachers() {    // 异步方法：获取教师数据
            try {
                // 发送GET请求到指定API端点
                const response = await axios.get('/api/teacher/getAllTeacher');
                // 将响应数据赋值给teachers数组（触发视图更新）
                this.teachers = response.data;
            } catch (error) {        // 错误处理
                console.error('获取教师数据失败:', error);  // 控制台输出错误详情
                alert('无法加载教师数据，请检查网络连接'); // 用户提示
            }
        }
    }
}
</script>

<style scoped>
h1 {
  color: #2d8cf0;
  margin-bottom: 20px;
}
.teacher-table {
  width: 80%;
  margin: 0 auto;
  border-collapse: collapse;
  background: #fff;
}
.teacher-table th, .teacher-table td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: center;
}
.teacher-table th {
  background: #f0f7ff;
  color: #2d8cf0;
}
.teacher-table tr:nth-child(even) {
  background: #f9f9f9;
}
.teacher-table tr:hover {
  background: #f5f5f5;
}
</style>
