import Vue from 'vue';
import App from './App.vue'
import router from './router/index.js'
import axios from 'axios'
import Vant from 'vant'
import 'vant/lib/index.css'

Vue.config.productionTip = false

// 配置axios
axios.defaults.baseURL = process.env.VUE_APP_API_BASE_URL || 'http://localhost:8080'
axios.defaults.timeout = 10000

// 请求拦截器
axios.interceptors.request.use(
  config => {
    // 可以在这里添加token等认证信息
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
axios.interceptors.response.use(
  response => {
    return response
  },
  error => {
    console.error('请求错误:', error)
    return Promise.reject(error)
  }
)

// 使用Vant
Vue.use(Vant)

// 将axios挂载到Vue原型上
Vue.prototype.$http = axios

// 添加Font Awesome图标库
const link = document.createElement('link')
link.rel = 'stylesheet'
link.href = 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
document.head.appendChild(link)

new Vue({
  router,
  render: h => h(App),
}).$mount('#app')
