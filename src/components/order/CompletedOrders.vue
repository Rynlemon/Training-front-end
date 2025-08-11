<template>
  <div class="completed-orders">
    <h1>交易成功的订单</h1>
    <div class="content">
      <p>这是交易成功的订单页面的内容</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CompletedOrders'
}
</script>

<style scoped>
.completed-orders {
  padding: 20px;
}

.completed-orders h1 {
  color: #333;
  margin-bottom: 20px;
  font-size: 28px;
}

.content {
  background: #f8f9fa;
  padding: 30px;
  border-radius: 8px;
  text-align: center;
}

.content p {
  color: #666;
  font-size: 18px;
  margin: 0;
}
</style> 