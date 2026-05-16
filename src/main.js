import { createApp } from 'vue';
import App from './App.vue';
import ViewUIPlus from 'view-ui-plus';
import 'view-ui-plus/dist/styles/viewuiplus.css';
import router from './router/index.js';   // 从你的路由文件导入 router

const app = createApp(App);
app.use(ViewUIPlus);
app.use(router);   // 使用正确的 router 实例
app.mount('#app');