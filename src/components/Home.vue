<template>
  <div class="home">
    <h1>欢迎使用 Shoes On Line 后台管理系统</h1>
    <p>请从左侧菜单选择要管理的内容</p>
    
    <div class="dashboard-cards">
      <div class="card">
        <i class="fas fa-box"></i>
        <h3>商品总数</h3>
        <p>1,234</p>
      </div>
      <div class="card">
        <i class="fas fa-shopping-cart"></i>
        <h3>今日订单</h3>
        <p>56</p>
      </div>
      <div class="card">
        <i class="fas fa-users"></i>
        <h3>用户总数</h3>
        <p>8,901</p>
      </div>
      <div class="card">
        <i class="fas fa-dollar-sign"></i>
        <h3>今日收入</h3>
        <p>¥12,345</p>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage'
}
</script>

<style scoped>
.home {
  padding: 20px;
}

.home h1 {
  color: #333;
  margin-bottom: 20px;
  font-size: 28px;
}

.home p {
  color: #666;
  font-size: 16px;
  line-height: 1.6;
  margin-bottom: 40px;
}

.dashboard-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-top: 30px;
}

.card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 10px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transition: transform 0.3s ease;
}

.card:hover {
  transform: translateY(-5px);
}

.card i {
  font-size: 40px;
  margin-bottom: 15px;
}

.card h3 {
  font-size: 18px;
  margin-bottom: 10px;
  font-weight: 500;
}

.card p {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
}
</style> 