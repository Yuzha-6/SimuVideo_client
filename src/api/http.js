// http.js封装axios的请求方式(get请求、post请求) 
// 封装axios超时请求时间
// token设置


import axios from 'axios' // 引用axios
import cookies from 'vue-cookies'
import config from '@/api/config'

const apiUrl = config.baseUrl.url // 使用到代理，后端的url地址
// axios 配置
axios.defaults.timeout = 120000 // // 请求超时时间（120秒）防止请求长时间无响应导致的页面卡顿（超过 120 秒未响应则中断请求）。
axios.defaults.baseURL = apiUrl // 所有请求的基础路径（自动拼接在接口路径前）

// 核心逻辑：用户登录后，后端会返回一个 Token（用于标识用户身份），前端存储在 Cookie 中；
// 后续所有请求自动携带这个 Token，后端通过 Token 验证用户是否登录、是否有权限。
// Authorization 头：HTTP 协议中用于传递认证信息的标准请求头，后端会读取这个头验证身份。
// const origin = cookies.get('origin');
// // 增加token（先写了个固定的token，实际项目中应该是通过接口获取到token）
// if (origin != null) {
//     axios.defaults.headers.common['Authorization'] = 'Bearer ' + origin.token;
// }
//！！！！！！对于cookie携带token，需要前端配置说cookie要将token存在origin.token里，然后前端每次发请求也要从cookie里读出来header的Authorization中带上token
// 前端通常不需要专门去 “开启” cookie，因为浏览器本身就支持 cookie 功能，默认情况下就是开启状态。
// cookie也可以有过期时间，也分为两种，一种是session cookie，另一种是persistent cookie。

// 封装get请求
export function get(url, params = {}) {
    return new Promise((resolve, reject) => {
        //         resolve(response)：当接口请求成功时，将服务器响应结果传递给调用者的 .then()。
        // reject(err)：当接口请求失败时，将错误信息传递给调用者的 .catch()。
        origin = cookies.get('origin');
        if (origin != null) {
            axios.defaults.headers.common['Authorization'] = 'Bearer ' + origin.token;
        }
        axios
            .get(url, {// 传入接口路径和查询参数
                params: params
            })
            .then(response => {// 成功：返回响应结果
                resolve(response)
            })
            .catch(err => {// 失败：返回错误信息
                reject(err)
            })
    })
}
// 封装post请求
export function post(url, data = {}) {
    return new Promise((resolve, reject) => {
        // 设置为 application/x-www-form-urlencoded（表单默认格式），后端可直接解析表单数据。
        origin = cookies.get('origin');
        if (origin != null) {
            axios.defaults.headers.common['Authorization'] = 'Bearer ' + origin.token;
        }
        axios.post(url, data, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }).then(
            response => {
                resolve(response.data) // 成功：直接返回响应体（data）
            },
            err => {
                reject(err)
            }
        )
    })
}
// 封装upload请求
export function upload(url, data) {
    return new Promise((resolve, reject) => {
        //         文件上传必须使用 multipart/form-data 格式（浏览器用于上传文件的标准格式）。
        // 使用场景：上传图片、视频、文档等二进制文件。
        origin = cookies.get('origin');
        if (origin != null) {
            axios.defaults.headers.common['Authorization'] = 'Bearer ' + origin.token;
        }
        axios.post(url, data, { headers: { 'Content-Type': 'multipart/form-data' } }).then(
            response => {
                resolve(response.data)
            },
            err => {
                reject(err)
            }
        )
    })
}
