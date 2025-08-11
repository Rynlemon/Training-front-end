// vue.config.js

// 引入 defineConfig，这是 Vue CLI 推荐的方式
const { defineConfig } = require('@vue/cli-service')

// 导出配置对象
module.exports = defineConfig({
  // 这里可以放置 Babel、TypeScript 等的转译依赖，通常保持默认即可
  transpileDependencies: true,

  // 开发服务器配置
  devServer: {
    // 代理配置
    proxy: {
      // 当前端请求路径以 '/admin' 开头时，例如 '/admin/login'
      '/admin': {
        target: 'http://localhost:8083', // 这是你的后端 API 运行的地址和端口
        changeOrigin: true, // 这是解决跨域的关键，它会将请求头中的 Host 字段改为 target 的值
        // pathRewrite: { '^/admin': '/admin' } // 这行在这种情况下可以省略，因为默认会保留 '/admin'
                                                // 如果你后端接口是 http://localhost:8083/login (不带 /admin)，
                                                // 并且你想通过 /admin/login 访问它，那么这里应该改为 { '^/admin': '' }
      },
      '/api': {
        target: 'http://localhost:8083', // 这是你的后端 API 运行的地址和端口
        changeOrigin: true, // 这是解决跨域的关键，它会将请求头中的 Host 字段改为 target 的值
        // pathRewrite: { '^/admin': '/admin' } // 这行在这种情况下可以省略，因为默认会保留 '/admin'
                                                // 如果你后端接口是 http://localhost:8083/login (不带 /admin)，
                                                // 并且你想通过 /admin/login 访问它，那么这里应该改为 { '^/admin': '' }
      },
      // 如果你还有其他后端接口前缀（例如 /student），可以再添加一个代理规则：
      // '/student': {
      //   target: 'http://localhost:8083',
      //   changeOrigin: true,
      //   // pathRewrite: { '^/student': '' } // 如果后端 /student 接口实际是 /student，可以不写
      // }
    }
  }

  // 你也可以在这里添加其他 Webpack 配置，例如链式操作 Webpack 配置等，但对于代理来说，上面的就足够了。
  // configureWebpack: {
  //   plugins: [
  //     // ...
  //   ]
  // }
});