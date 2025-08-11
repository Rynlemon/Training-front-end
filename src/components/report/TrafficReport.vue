<template>
  <div class="traffic-report">
    <h1>流量报表</h1>
    <div class="content">
      <p>这是流量报表页面的内容</p>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TrafficReport'
}
</script>

<style scoped>
.traffic-report {
  padding: 20px;
}

.traffic-report h1 {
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