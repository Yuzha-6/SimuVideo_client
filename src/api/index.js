// index.js 调用接口的方法
// 引入封装的get/post请求方法

// 本质：相当于给 get、post、upload 这三个底层方法起了 “别名”，并对外暴露。
// 目的：后续在组件中调用接口时，无需直接依赖底层的 get/post，而是通过这里的 getRequest 等方法调用，方便统一维护。

// @/api/http：这是项目中封装的 “底层请求模块”（通常基于 axios 实现），里面的 get、post、upload 分别对应：
// get：处理 GET 类型请求（用于查询数据）。
// post：处理 POST 类型请求（用于提交数据，如登录、表单提交）。
// upload：处理文件上传请求（带文件的表单提交）。
// 这些底层方法通常已经封装了：请求头设置（如添加 Token）、基础 URL 拼接、错误拦截（如 401 登录失效处理）等通用逻辑。
// 这是一个 “箭头函数”，接收两个参数：
// url：接口路径（如 /user/login）。
// m：请求参数（GET 请求的查询参数，或 POST 请求的请求体）。
// 函数内部直接调用底层的 get(url, m)，并返回其结果（通常是 Promise 对象）。
// 同理：
// postRequest：转发 POST 请求，参数 m 对应 POST 的请求体数据。
// uploadRequest：转发文件上传请求，参数 m 可能包含文件对象和其他表单数据。
import { get, post, upload} from '@/api/http'

export const getRequest = (url,m) => get(url,m)
export const postRequest = (url,m) => post(url,m)
export const uploadRequest = (url,m) => upload(url,m)