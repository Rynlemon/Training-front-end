import Vue from 'vue'
import Router from 'vue-router'
import Login from '@/components/Login.vue'
import Dashboard from '@/components/Dashboard.vue'
import Home from '@/components/Home.vue'
import Products from '@/components/product/Products.vue'
import Brands from '@/components/product/Brands.vue'
import Types from '@/components/product/Types.vue'
import Colors from '@/components/product/Colors.vue'
import Sizes from '@/components/product/Sizes.vue'
import PendingOrders from '@/components/order/PendingOrders.vue'
import ShippingOrders from '@/components/order/ShippingOrders.vue'
import CompletedOrders from '@/components/order/CompletedOrders.vue'
import ReturnRequests from '@/components/order/ReturnRequests.vue'
import ReturnedOrders from '@/components/order/ReturnedOrders.vue'
import CancelledOrders from '@/components/order/CancelledOrders.vue'
import Users from '@/components/user/Users.vue'
import PerformanceReport from '@/components/report/PerformanceReport.vue'
import MarketingReport from '@/components/report/MarketingReport.vue'
import TrafficReport from '@/components/report/TrafficReport.vue'
import PartnershipLinks from '@/components/enterprise/PartnershipLinks.vue'
import Advertisements from '@/components/enterprise/Advertisements.vue'

Vue.use(Router)

const routes = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: Login
  },
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    children: [
      {
        path: '',
        name: 'Home',
        component: Home
      },
      // 商品管理
      {
        path: 'products',
        name: 'Products',
        component: Products
      },
      {
        path: 'brands',
        name: 'Brands',
        component: Brands
      },
      {
        path: 'types',
        name: 'Types',
        component: Types
      },
      {
        path: 'colors',
        name: 'Colors',
        component: Colors
      },
      {
        path: 'sizes',
        name: 'Sizes',
        component: Sizes
      },
      // 订单管理
      {
        path: 'pending-orders',
        name: 'PendingOrders',
        component: PendingOrders
      },
      {
        path: 'shipping-orders',
        name: 'ShippingOrders',
        component: ShippingOrders
      },
      {
        path: 'completed-orders',
        name: 'CompletedOrders',
        component: CompletedOrders
      },
      {
        path: 'return-requests',
        name: 'ReturnRequests',
        component: ReturnRequests
      },
      {
        path: 'returned-orders',
        name: 'ReturnedOrders',
        component: ReturnedOrders
      },
      {
        path: 'cancelled-orders',
        name: 'CancelledOrders',
        component: CancelledOrders
      },
      // 用户管理
      {
        path: 'users',
        name: 'Users',
        component: Users
      },
      // 查看报表
      {
        path: 'performance-report',
        name: 'PerformanceReport',
        component: PerformanceReport
      },
      {
        path: 'marketing-report',
        name: 'MarketingReport',
        component: MarketingReport
      },
      {
        path: 'traffic-report',
        name: 'TrafficReport',
        component: TrafficReport
      },
      // 企业管理
      {
        path: 'partnership-links',
        name: 'PartnershipLinks',
        component: PartnershipLinks
      },
      {
        path: 'advertisements',
        name: 'Advertisements',
        component: Advertisements
      }
    ]
  }
]

const router = new Router({
  mode: 'history',
  base: process.env.BASE_URL,
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  
  if (to.path === '/login') {
    if (isLoggedIn) {
      next('/dashboard')
    } else {
      next()
    }
  } else if (to.path.startsWith('/dashboard')) {
    if (isLoggedIn) {
      next()
    } else {
      next('/login')
    }
  } else {
    next()
  }
})

export default router   
