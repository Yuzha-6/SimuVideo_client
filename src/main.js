import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
// 当导入目录时（如 './router'），JavaScript 
// 默认会查找该目录下的 index.js 文件。因此，这行代码实际上导入的是 router/index.js 中导出的路由实例。
//router 是导入时自己定义的变量名，与导出的内容无关，完全可以取别的名字。
import { createPinia } from 'pinia';
import VueCookies from 'vue-cookies';   //导入vue的一些组件或者模块或者函数
import AlertMsg from '@/components/AlertMsg/AlertMsg.vue';
import VHSelect from '@/components/VH-Select/VH-Select.vue';
import VHPage from '@/components/VH-Page/VH-Page.vue';
import Headers from '@/views/header/header.vue';
import VHDialog from '@/components/VH-Dialog/VH-Dialog.vue';   //导入一些公用的组件

const app = createApp(App);       //创建一个 Vue 应用实例，把根组件App作为参数传入。
app.use(router);
app.use(createPinia);
app.use(VueCookies);              //路由，pinia，cookies
app.component("AlertMsg",AlertMsg)
app.component("VHSelect",VHSelect)
app.component("VHPage",VHPage)
app.component("Headers",Headers)
app.component("VHDialog",VHDialog)   //将这些组件作为全局组件，这样就不用再import了
app.mount('#app');     //挂载到DOM的app标签上