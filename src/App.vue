<template>
	<div id="app">
		<!-- <router-view> 是 Vue Router 的核心组件，用于显示当前路由匹配的组件。
        当 URL 变化时，Vue Router 会根据路由配置找到对应的组件，
		并将其渲染在 <router-view> 的位置。 -->
		<router-view v-slot="{ Component }">
			<!-- <transition> 是 Vue 内置组件，用于为插入、删除或替换的元素添加过渡效果。 -->
			<transition name="fade">
				<component :is="Component" />
			</transition>
		</router-view>
	</div>
</template>
<!-- <router-view> 检测到路由变化，通过插槽提供新的 Component。
<transition> 组件捕获到组件替换，并触发过渡动画：
旧组件添加 .fade-leave-active 和 .fade-leave-to 类，淡出消失。
新组件添加 .fade-enter-active 和 .fade-enter 类，淡入显示。
动画结束后，移除过渡类，完成路由切换。 -->

<script>
import cookies from 'vue-cookies'
// export defaul的作用是将一个对象、函数或类作为模块的默认导出，其他模块可以通过简单的方式导入这个默认导出值。
// App就是这个对象的名字，其他vue要用直接import App from './App.vue'
export default {
	name: 'App',
	data() {
		return {
			
		}
	},
	watch: {
		
	},
	// 通过检查 Cookie 中的登录标识（origin），在组件初始化时进行验证是否登录。在挂载前执行
	created() {
		const origin = cookies.get('origin')
		if(origin == null){
			this.$router.push({ path: '/login' })
		}
	},
	methods: {

	}	
}
</script>

<style scoped>
/* 在 Vue 单文件组件（.vue）中，<style scoped> 是一个特殊的属性，
用于限制 CSS 样式的作用域，使其仅应用于当前组件。这样可以避免全局样式冲突，实现组件样式的局部化。 */
</style>

<style>
/* 这段 CSS 代码的主要作用是：

引入图标字体库，为页面提供图标支持。
重置页面的基础样式，确保不同浏览器下的显示一致性。
自定义滚动条的外观，让它看起来更加美观，并且与整体设计风格相匹配。 */

@import '@/assets/iconfont/iconfont.css';
/* body 和 html 标签分别代表页面的可见区域和根元素。
#app 是 Vue 应用的根容器，对应的是 HTML 里的 <div id="app"></div>。 */
	body,html,#app{ 
		width: 100%;
		height: auto;
		margin: 0;
		padding: 0;
		top: 0;
		left: 0;
	}

	/* 后面都是设置滚动条样式 */
	::-webkit-scrollbar {
		width:12px;
		height: 12px;
	}
	
	::-webkit-scrollbar-track {
		-webkit-box-shadow: inset006px rgba(0,0,0,0.5);
		border-radius:3px;
	}
	
	::-webkit-scrollbar-thumb {
		background:#999;
		border-radius: 7px;
		outline: 2px solid #fff;
		outline-offset: -2px;
		border: 2px solid #fff;
		-webkit-box-shadow: inset006px rgba(0,0,0,0.5);
	}
	::-webkit-scrollbar-thumb:hover{
		background:#b8b8b8;
	}
</style>