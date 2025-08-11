<template>
  <div class="login-container">
    <div class="login-box">
      <div class="login-header">
        <h1>Shoes On Line</h1>
        <p>后台管理系统</p>
      </div>
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">
            <i class="fas fa-user"></i>
            用户名
          </label>
          <input type="text" id="username" v-model="username" placeholder="请输入用户名" required />
        </div>
        <div class="form-group">
          <label for="password">
            <i class="fas fa-lock"></i>
            密码
          </label>
          <input type="password" id="password" v-model="password" placeholder="请输入密码" required />
        </div>
        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="loading"><i class="fas fa-spinner fa-spin"></i> 登录中...</span>
          <span v-else>登录</span>
        </button>
      </form>
      <div class="login-footer">
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios'
export default {
  name: 'LoginPage',
  data() {
    return {
      username: '',
      password: '',
      loading: false
    }
  },
  methods: {
    async handleLogin() {
      this.loading = true
      try{
        const loginData ={
          username: this.username,
          password: this.password
        };
        const response = await axios.post('/admin/login', loginData);
        console.log(response.data);
        console.log(response.data.code);

        if (response.data.code === 200) {
          localStorage.setItem('isLoggedIn', 'true')
          localStorage.setItem('username', this.username)
          this.$router.push('/dashboard'); 
          return Promise.resolve()
        } else {
          return Promise.reject(new Error(response.data.message || '用户名或密码错误'))
        }
      }catch(error){
        console.error('登录失败:', error);
        return Promise.reject(new Error('登录失败'))
      }
    }
  },
  mounted() {
    if (localStorage.getItem('isLoggedIn') === 'true') {
      this.$router.push('/dashboard')
    }
  }
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}
.login-box {
  background: white;
  border-radius: 15px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}
.login-header {
  text-align: center;
  margin-bottom: 30px;
}
.login-header h1 {
  color: #333;
  font-size: 28px;
  margin-bottom: 5px;
  font-weight: 600;
}
.login-header p {
  color: #666;
  font-size: 16px;
  margin: 0;
}
.login-form {
  margin-bottom: 20px;
}
.form-group {
  margin-bottom: 20px;
}
.form-group label {
  display: flex;
  align-items: center;
  color: #333;
  font-weight: 500;
  margin-bottom: 8px;
}
.form-group label i {
  margin-right: 8px;
  color: #667eea;
}
.form-group input[type="text"],
.form-group input[type="password"] {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}
.form-group input[type="text"]:focus,
.form-group input[type="password"]:focus {
  outline: none;
  border-color: #667eea;
}
.login-btn {
  width: 100%;
  padding: 12px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}
.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}
.login-btn i {
  margin-right: 8px;
}
.login-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}
.login-footer p {
  color: #666;
  font-size: 14px;
  margin: 0;
}
@media (max-width: 480px) {
  .login-box {
    padding: 30px 20px;
  }
  .login-header h1 {
    font-size: 24px;
  }
}
</style> 