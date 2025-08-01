import { createRouter, createWebHistory } from "vue-router";
const mainview = () => import ('../views/mainview/mainview.vue');
const login = () => import ('../views/login/login.vue');
const video = () => import ('../views/video/video.vue');

// 懒加载：使用箭头函数和import()动态导入组件，实现路由级代码分割（只有访问对应路由时才加载组件代码）。
// 优点：减少初始加载时间，提高应用性能。

const routes = [
	{ path: '/', name: 'mainview', component: mainview },  //就是前面的const mainview = () => import ('../views/mainview/mainview.vue');
	{ path: '/login', name: 'login', component: login },
	{ path: '/register', name: 'register', component: login },
	{ path: '/video', name: 'video', component: video },
	{ path: '/:pathMatch(.*)' , name: '404', redirect: '/' },  //重定向到‘/’
];

export default createRouter({  //创建路由实例导出
  history: createWebHistory(),
  routes,
});
