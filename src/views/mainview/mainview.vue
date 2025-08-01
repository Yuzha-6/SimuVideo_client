<template>
	<div class="main-box">
		<!-- 展示页面头部（可能包含标题、搜索框、导航菜单等）。
属性与事件：
:nameChar="titleName"：通过 props 向 Headers 子组件传递 titleName 数据（可能是页面标题文字）。
@search="goSearch"：监听子组件触发的 search 事件，触发时执行当前组件的 goSearch 方法（可能处理搜索逻辑）。
@go="goHeader"：监听子组件的 go 事件，执行 goHeader 方法（可能处理导航跳转）。 -->
		<Headers :nameChar="titleName" @search="goSearch" @go="goHeader"></Headers>
		<div class="video-list-box">
			<!-- 当分类数据未加载完成（isLoadClass 为 false）时显示，用于优化加载时的用户体验（避免页面空白）。 -->
			<VH-ClassSelectSkeleton v-if="!isLoadClass"></VH-ClassSelectSkeleton>
			<!-- 加载完成后显示，用户可选择分类筛选视频；选择后触发 cilickOnClass 方法（可能重新请求对应分类的视频列表）。 -->
			<VH-ClassSelect v-if="isLoadClass" :itemData="classData" label="classname" vhKey="cid" :cid="cid"
				@select="cilickOnClass"></VH-ClassSelect>
			<!-- 骨架屏（VH-VideoCoverSkeleton）：视频列表加载中（isLoad 为 true）时显示，通过 v-for 循环生成 21 个占位卡片，模拟视频封面的布局。 -->
			<div class="bond-box" v-if="isLoad">
				<VH-VideoCoverSkeleton class="mar-3" v-for="(_, k) in 21" :key="k"></VH-VideoCoverSkeleton>
			</div>
			<!-- 视频封面组件（VH-VideoCover）：加载完成后显示真实视频数据，每个卡片对应一个视频；点击时触发 goVideo 方法（通常跳转到视频播放页）。 -->
			<VH-VideoCover class="mar-3" @go="goVideo(item.vid)" v-for="(item, key) in videoData" :key="key"
				:vid="item.vid" :uid="item.uid" :cover="apiUrl + '/file/cover/' + item.vid + '.png'" :title="item.detail"
				:time="item.vtime" :watch="item.watch" :master="item.username"></VH-VideoCover>

			<VH-Empty v-if="isNull" description="无相关视频"></VH-Empty>
			<VH-Page v-if="!isNull" class="page" :all="allCount" :curpage="curPage" @gowhere="goWhere"
				@page="onPage"></VH-Page>

		</div>
		<VH-Dialog v-if="showDlialog" @close="showDlialog = false">
			<VH-Infomation v-if="dialogBox == 1"></VH-Infomation>
			<VH-Upload v-if="dialogBox == 2"></VH-Upload>
		</VH-Dialog>
		<AlertMsg ref="AlertMsg"></AlertMsg>
	</div>
</template>

<script>
import { postRequest } from '@/api';
import VHVideoCover from '@/components/VH-VideoCover/VH-VideoCover.vue';
import VHVideoCoverSkeleton from '@/components/VH-VideoCoverSkeleton/VH-VideoCoverSkeleton.vue';  //skeleton是骨架的意思
import VHEmpty from '@/components/VH-Empty/VH-Empty.vue';
import VHInfomation from '@/components/VH-Infomation/VH-Infomation.vue';
import VHUpload from '@/components/VH-Upload/VH-Upload.vue';
import VHPage from '@/components/VH-Page/VH-Page.vue';
import VHClassSelect from '@/components/VH-ClassSelect/VH-ClassSelect.vue';
import VHClassSelectSkeleton from '@/components/VH-ClassSelectSkeleton/VH-ClassSelectSkeleton.vue';
import config from '@/api/config';
export default {
	name: 'mainview',
	components: {
		VHVideoCover,
		VHVideoCoverSkeleton,
		VHEmpty,
		VHInfomation,
		VHUpload,
		VHPage,
		VHClassSelect,
		VHClassSelectSkeleton,
	},
	data() {
		return {
			titleName: '首页',
			isNull: false,
			showDlialog: false,
			dialogBox: 1,
			videoData: [].reverse(),
			classData: [],
			allCount: 1,
			funcEvent: 0,
			curPage: 1,
			apiUrl: config.baseUrl.url,
			isLoad: true,
			funcSite: 1,
			cid: 0,
			isLoadClass: false,
			postSite: 0,
			search: '',
			isLoggedIn: false,
		}
	},
	created() {
		document.title = ' SimuVideoHub - 最全面的模拟仿真视频平台 ~';
		console.log("create func")
		const userData = this.$cookies.get('origin');
		if (userData) {
			this.isLoggedIn = true;
		}
		if (this.isLoggedIn) {
			console.log("have logged in")

			this.getVideoData(1, 21, this.cid);
			this.getClassData();
		}
		else{
			console.log("no logged in")
		}
	},
	methods: {
		goVideo(json) {
			window.open('./video?vid=' + json, '_blank')
		},
		goSearch(search) {
			this.cid = 0
			console.log(this.funcSite)
			if (search == '') {
				if (this.funcSite == 2)
					this.funcSite = 1
				if (this.funcSite == 4)
					this.funcSite = 3
				this.search = ''
				this.curPage = 1
				if (this.funcSite == 1) {
					this.getVideoData(1, 21, this.cid)
				} else if (this.funcSite == 3) {
					this.getRelationVideoData(1, 21, this.cid)
				}
				this.funcEvent = 0
			} else {
				if (this.funcSite == 1)
					this.funcSite = 2
				if (this.funcSite == 3)
					this.funcSite = 4
				this.search = search
				this.curPage = 1
				if (this.funcSite == 2) {
					this.searchVideo(1, 21, this.cid, this.search)
				} else if (this.funcSite == 4) {
					this.searchRelationVideo(1, 21, this.cid, this.search)
				}
				this.funcEvent = 0
			}
		},
		goHeader(e) {
			if (e.where == 'collect') {
				this.goRelation();
			} else if (e.where == 'home') {
				this.cid = 0
				this.funcEvent = 0
				this.getVideoData(1, 21, this.cid);
			} else if (e.where == 'info') {
				this.dialogBox = 1
				this.showDlialog = true
			} else if (e.where == 'upload') {
				this.dialogBox = 2
				this.showDlialog = true
			} else if (e.where == 'loginout') {
				console.log("退出")
				// 1. 清除存储的登录状态（Cookie中的用户信息和token）
				this.$cookies.remove('origin'); // 删除存储用户信息和token的cookie

				// 2. 可选：清除其他可能的状态（如localStorage/sessionStorage中的数据）
				// localStorage.removeItem('userInfo'); // 如果有额外存储，一并清除

				// 3. 跳转到登录页面（假设登录页路由路径为 '/login'）
				this.$router.replace({ path: '/login' });

				// 4. 可选：添加退出提示
				this.$refs.AlertMsg.addMsg(1, "已成功退出登录");
			}
		},
		goWhere(e) {
			let where = e.where
			if (where == 'zero') {
				this.$refs.AlertMsg.addMsg(
					2, "搜索值只能大于1"
				)
			} else if (where == 'error') {
				this.$refs.AlertMsg.addMsg(
					2, "输入值有误"
				)
			} else if (where == 'nosearch') {
				this.$refs.AlertMsg.addMsg(
					2, "输入的值大于总页数"
				)
			} else if (where >= 1) {
				this.isLoad = true
				if (this.funcSite == 1) {
					this.getVideoData(where, 21, this.cid)
				} else if (this.funcSite == 2) {
					this.searchVideo(where, 21, this.cid, this.search)
				} else if (this.funcSite == 3) {
					this.getRelationVideoData(where, 21, this.cid)
				} else if (this.funcSite == 4) {
					this.searchRelationVideo(where, 21, this.cid, this.search)
				}
				this.curPage++
			}
		},
		onPage(e) {
			this.isLoad = true
			if (this.funcSite == 1) {
				this.getVideoData(e, 21, this.cid)
				this.curPage++
			} else if (this.funcSite == 2) {
				this.searchVideo(e, 21, this.cid, this.search)
				this.curPage++
			} else if (this.funcSite == 3) {
				this.getRelationVideoData(e, 21, this.cid)
				this.curPage++
			} else if (this.funcSite == 4) {
				this.searchRelationVideo(e, 21, this.cid, this.search)
				this.curPage++
			}
		},
		getVideoData(page, size, cid) {
			this.titleName = '首页'
			this.funcSite = 1
			this.videoData = []
			let params = {
				"cid": cid,
				"page": page,
				"size": size
			}
			if (cid == 0) {
				postRequest('/video/list', params).then(res => {
					this.videoData = res.data.list
					if (this.funcEvent == 0) {
						this.allCount = Math.ceil(res.data.count / size)
						this.funcEvent = 1
					}
					this.toTop()
					if (this.videoData == null && this.postSite < 1) {
						postRequest('/video/list', params).then(res => {
							this.videoData = res.data.list
							this.allCount = Math.ceil(res.data.count / size)
							this.toTop()
							this.isLoad = false
							this.postSite = 0
						})
					}
					this.isLoad = false
					if (this.videoData[0] == null) {
						this.isNull = true
					} else {
						this.isNull = false
					}
				})
			} else {
				postRequest('/video/class/list', params).then(res => {
					this.videoData = res.data.list
					if (this.funcEvent == 0) {
						this.allCount = Math.ceil(res.data.count / size)
						this.funcEvent = 1
					}
					this.toTop()
					if (this.videoData == null && this.postSite < 1) {
						postRequest('/video/class/list', params).then(res => {
							this.videoData = res.data.list
							this.allCount = Math.ceil(res.data.count / size)
							this.toTop()
							this.isLoad = false
							this.postSite = 0
						})
					}
					this.isLoad = false
					if (this.videoData[0] == null) {
						this.isNull = true
					} else {
						this.isNull = false
					}
				})
			}
		},
		searchVideo(page, size, cid, search) {
			this.titleName = '搜索'
			this.funcSite = 2
			this.videoData = []
			let params = {
				"key": search,
				"cid": cid,
				"page": page,
				"size": size
			}
			postRequest('/video/search/list', params).then(res => {
				this.videoData = res.data.list
				if (this.funcEvent == 0) {
					this.allCount = Math.ceil(res.data.count / size)
					this.funcEvent = 1
				}
				this.toTop()
				if (this.videoData == null && this.postSite < 1) {
					postRequest('/video/search/list', params).then(res => {
						this.videoData = res.data.list
						this.allCount = Math.ceil(res.data.count / size)
						this.toTop()
						this.isLoad = false
						this.postSite = 0
					})
				}
				this.isLoad = false
				if (this.videoData[0] == null) {
					this.isNull = true
				} else {
					this.isNull = false
				}
			})
		},
		getRelationVideoData(page, size, cid) {
			this.titleName = '收藏'
			this.funcSite = 3
			this.videoData = []
			let params = {
				"cid": cid,
				"page": page,
				"size": size
			}
			if (cid == 0) {
				postRequest('/relation/list', params).then(res => {
					this.videoData = res.data.list
					if (this.funcEvent == 0) {
						this.allCount = Math.ceil(res.data.count / size)
						this.funcEvent = 1
					}
					this.toTop()
					if (this.videoData == null && this.postSite < 1) {
						postRequest('/relation/list', params).then(res => {
							this.videoData = res.data.list
							this.allCount = Math.ceil(res.data.count / size)
							this.toTop()
							this.isLoad = false
							this.postSite = 0
						})
					}
					this.isLoad = false
					if (this.videoData[0] == null) {
						this.isNull = true
					} else {
						this.isNull = false
					}
				})
			} else {
				postRequest('/relation/class/list', params).then(res => {
					this.videoData = res.data.list
					if (this.funcEvent == 0) {
						this.allCount = Math.ceil(res.data.count / size)
						this.funcEvent = 1
					}
					this.toTop()
					if (this.videoData == null && this.postSite < 1) {
						postRequest('/relation/class/list', params).then(res => {
							this.videoData = res.data.list
							this.allCount = Math.ceil(res.data.count / size)
							this.toTop()
							this.isLoad = false
							this.postSite = 0
						})
					}
					this.isLoad = false
					if (this.videoData[0] == null) {
						this.isNull = true
					} else {
						this.isNull = false
					}
				})
			}
		},
		searchRelationVideo(page, size, cid, search) {
			this.titleName = '收藏'
			this.funcSite = 4
			this.videoData = []
			let params = {
				"key": search,
				"cid": cid,
				"page": page,
				"size": size
			}
			postRequest('/relation/search/list', params).then(res => {
				this.videoData = res.data.list
				if (this.funcEvent == 0) {
					this.allCount = Math.ceil(res.data.count / size)
					this.funcEvent = 1
				}
				this.toTop()
				if (this.videoData == null && this.postSite < 1) {
					postRequest('/relation/search/list', params).then(res => {
						this.videoData = res.data.list
						this.allCount = Math.ceil(res.data.count / size)
						this.toTop()
						this.isLoad = false
						this.postSite = 0
					})
				}
				this.isLoad = false
				if (this.videoData[0] == null) {
					this.isNull = true
				} else {
					this.isNull = false
				}
			})
		},
		goRelation() {
			this.cid = 0
			this.funcEvent = 0
			this.getRelationVideoData(1, 21, this.cid)
		},
		getClassData() {
			postRequest('/class/list', '').then(res => {
				this.classData = res.data;
				this.isLoadClass = true
				if (this.classData == null && this.postSite < 1) {
					postRequest('/class/list', '').then(res => {
						this.classData = res.data;
						this.isLoadClass = true
						this.postSite = 0
					})
				}
			})
		},
		toTop() {
			document.documentElement.scrollTop = 0;
		},
		cilickOnClass(e) {
			this.cid = e
			if (this.funcSite == 1) {
				this.curPage = 1
				this.funcEvent = 0
				this.getVideoData(1, 21, this.cid)
			} else if (this.funcSite == 2) {
				this.curPage = 1
				this.funcEvent = 0
				this.searchVideo(1, 21, this.cid, this.search)
			} else if (this.funcSite == 3) {
				this.curPage = 1
				this.funcEvent = 0
				this.getRelationVideoData(1, 21, this.cid)
			} else if (this.funcSite == 4) {
				this.curPage = 1
				this.funcEvent = 0
				this.searchRelationVideo(1, 21, this.cid, this.search)
			}
		},
	},
	watch: {
    isLoggedIn(newVal) {
        if (newVal) {
            this.getVideoData(1, 21, this.cid);
            this.getClassData();
        }
    }
}
}
</script>

<style scoped>
@import '@/assets/css/mainview.css';
</style>