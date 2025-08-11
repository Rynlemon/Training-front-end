<template>
  <div class="cancelled-orders">
    <h1>已取消订单</h1>
    <div class="content">
      <p>这是已取消订单页面的内容</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'CancelledOrders'
}
</script>

<style scoped>
.cancelled-orders {
  padding: 20px;
}

.cancelled-orders h1 {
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