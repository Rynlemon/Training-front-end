# 用户管理界面

这是一个基于Vue 2的用户管理界面，提供了完整的用户数据展示、分页、批量操作和详情查看功能。

## 功能特性

### 1. 用户列表展示
- 表格形式展示用户信息
- 包含：复选框、账号、姓名、性别、积分、邮箱、注册时间、禁用状态、操作
- 每页显示5条数据
- 响应式设计，支持移动端

### 2. 批量操作
- 全选/取消全选功能
- 批量禁用/启用用户
- 智能按钮文本（根据选中用户状态显示"批量禁用"或"批量启用"）

### 3. 分页功能
- 显示总记录数和当前页码
- 上一页/下一页导航
- 页码按钮导航
- 最多显示5个页码按钮

### 4. 用户详情
- 点击"详情"按钮查看用户完整信息
- 弹窗形式展示
- 包含所有用户字段信息

### 5. 状态显示
- 胶囊型状态标签
- 正常状态：蓝色背景
- 禁用状态：灰色背景

## 数据结构

### 用户对象结构
```javascript
{
  "id": 1,
  "account": "admin",
  "password": "123456",
  "sex": "男",
  "integral": 100,
  "email": "admin@163.com",
  "disable": 0,  // 0: 正常, 1: 禁用
  "regtime": "2021-05-01"
}
```

### 分页响应结构
```javascript
{
  "code": 200,
  "msg": "查询成功",
  "data": {
    "pageNum": 1,
    "pageSize": 5,
    "total": 25,
    "pages": 5,
    "list": [...]
  }
}
```

## API接口

### 获取用户列表
- **URL**: `/user/pageList`
- **方法**: POST
- **参数**:
  ```javascript
  {
    "pageNum": 1,    // 页码
    "pageSize": 5    // 每页数量
  }
  ```

## 配置说明

### 1. API基础URL配置
在 `src/main.js` 中配置axios的基础URL：
```javascript
axios.defaults.baseURL = 'http://localhost:8080'
```

### 2. 修改API地址
如果需要修改API地址，请更新 `src/components/user/Users.vue` 中的请求URL：
```javascript
const response = await axios.post('http://your-api-url/user/pageList', {
  pageNum: this.currentPage,
  pageSize: this.pageSize
})
```

## 使用方法

1. 确保后端API服务已启动
2. 启动Vue开发服务器：
   ```bash
   npm run serve
   ```
3. 访问用户管理页面

## 模拟数据

当后端API不可用时，系统会自动加载模拟数据进行演示。模拟数据包含5个用户，分布在5页中。

## 样式定制

所有样式都在 `Users.vue` 文件的 `<style>` 部分，可以根据需要修改：
- 颜色主题
- 布局样式
- 响应式断点
- 组件尺寸

## 扩展功能

可以轻松添加以下功能：
- 用户搜索/筛选
- 用户编辑
- 用户删除
- 数据导出
- 权限控制

## 技术栈

- Vue 2.6.14
- Axios 1.11.0
- Vue Router 3.6.5
- CSS3 (响应式设计) 