<template>
  <div class="sidebar">
    <div class="logo">
      <h2>Shoes On Line后台管理</h2>
    </div>
    
    <nav class="menu">
      <ul>
        <li>
          <router-link to="/dashboard" class="menu-link">
            <i class="fas fa-home"></i>
            <span>主页</span>
          </router-link>
        </li>
        
        <!-- 商品管理 -->
        <li class="menu-item">
          <a href="#" class="menu-toggle" @click="toggleMenu('product')">
            <i class="fas fa-box"></i>
            <span>商品管理</span>
            <i class="fas fa-chevron-down" :class="{ 'rotated': openMenus.product }"></i>
          </a>
          <ul class="submenu" :class="{ 'active': openMenus.product }">
            <li><router-link to="/dashboard/products">产品列表</router-link></li>
            <li><router-link to="/dashboard/brands">品牌列表</router-link></li>
            <li><router-link to="/dashboard/types">类型列表</router-link></li>
            <li><router-link to="/dashboard/colors">颜色列表</router-link></li>
            <li><router-link to="/dashboard/sizes">尺寸列表</router-link></li>
          </ul>
        </li>
        
        <!-- 订单管理 -->
        <li class="menu-item">
          <a href="#" class="menu-toggle" @click="toggleMenu('order')">
            <i class="fas fa-shopping-cart"></i>
            <span>订单管理</span>
            <i class="fas fa-chevron-down" :class="{ 'rotated': openMenus.order }"></i>
          </a>
          <ul class="submenu" :class="{ 'active': openMenus.order }">
            <li><router-link to="/dashboard/pending-orders">待发货订单</router-link></li>
            <li><router-link to="/dashboard/shipping-orders">运输中订单</router-link></li>
            <li><router-link to="/dashboard/completed-orders">交易成功的订单</router-link></li>
            <li><router-link to="/dashboard/return-requests">申请退货订单</router-link></li>
            <li><router-link to="/dashboard/returned-orders">已退货订单</router-link></li>
            <li><router-link to="/dashboard/cancelled-orders">已取消订单</router-link></li>
          </ul>
        </li>
        
        <!-- 用户管理 -->
        <li class="menu-item">
          <a href="#" class="menu-toggle" @click="toggleMenu('user')">
            <i class="fas fa-users"></i>
            <span>用户管理</span>
            <i class="fas fa-chevron-down" :class="{ 'rotated': openMenus.user }"></i>
          </a>
          <ul class="submenu" :class="{ 'active': openMenus.user }">
            <li><router-link to="/dashboard/users">用户列表</router-link></li>
          </ul>
        </li>
        
        <!-- 查看报表 -->
        <li class="menu-item">
          <a href="#" class="menu-toggle" @click="toggleMenu('report')">
            <i class="fas fa-chart-bar"></i>
            <span>查看报表</span>
            <i class="fas fa-chevron-down" :class="{ 'rotated': openMenus.report }"></i>
          </a>
          <ul class="submenu" :class="{ 'active': openMenus.report }">
            <li><router-link to="/dashboard/performance-report">业绩报表</router-link></li>
            <li><router-link to="/dashboard/marketing-report">营销报表</router-link></li>
            <li><router-link to="/dashboard/traffic-report">流量报表</router-link></li>
          </ul>
        </li>
        
        <!-- 企业管理 -->
        <li class="menu-item">
          <a href="#" class="menu-toggle" @click="toggleMenu('enterprise')">
            <i class="fas fa-building"></i>
            <span>企业管理</span>
            <i class="fas fa-chevron-down" :class="{ 'rotated': openMenus.enterprise }"></i>
          </a>
          <ul class="submenu" :class="{ 'active': openMenus.enterprise }">
            <li><router-link to="/dashboard/partnership-links">合作链接管理</router-link></li>
            <li><router-link to="/dashboard/advertisements">广告管理</router-link></li>
          </ul>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script>
export default {
  name: 'SidebarMenu',
  data() {
    return {
      openMenus: {
        product: false,
        order: false,
        user: false,
        report: false,
        enterprise: false
      }
    }
  },
  methods: {
    toggleMenu(menuKey) {
      this.$set(this.openMenus, menuKey, !this.openMenus[menuKey])
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 280px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 2px 0 10px rgba(0,0,0,0.1);
}

.logo {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid rgba(255,255,255,0.1);
}

.logo h2 {
  font-size: 18px;
  font-weight: 600;
}

.menu {
  padding: 20px 0;
}

.menu ul {
  list-style: none;
}

.menu ul ul {
  margin-left: 20px;
}

.menu li {
  margin: 5px 0;
}

.menu a {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: white;
  text-decoration: none;
  transition: all 0.3s ease;
  border-radius: 5px;
  margin: 0 10px;
}

.menu a:hover {
  background-color: rgba(255,255,255,0.1);
  transform: translateX(5px);
}

.menu a i {
  margin-right: 10px;
  width: 20px;
  text-align: center;
}

.menu-toggle {
  justify-content: space-between;
  cursor: pointer;
}

.menu-link {
  justify-content: flex-start;
}

.submenu {
  display: none;
  margin-top: 5px;
}

.submenu.active {
  display: block;
}

.submenu a {
  padding: 8px 20px;
  font-size: 14px;
  margin: 0 10px;
}

.rotated {
  transform: rotate(180deg);
  transition: transform 0.3s ease;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 100%;
    order: 2;
  }
}
</style> 