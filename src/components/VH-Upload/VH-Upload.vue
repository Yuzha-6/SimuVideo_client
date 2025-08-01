<template>
    <div class="upload-box">
        <div class="upload-inner">
            <form class="top-bard">
                <div class="user-box">
                    <input type="text" v-model="uploadForm.title" required autocomplete="on"
                        @change="errForm.title = false">
                    <label>视频标题</label>
                    <span v-if="errForm.title"><i class="col-ri-5 iconfont icon-cuowu1"></i>
                        <p>{{ errForm.titlemsg }}</p>
                    </span>
                </div>
                <div class="video-area">
                    <VH-Select width="170" @change="selectClass" v-model="select" :curData="curData"
                        :itemData="itemData" label="item" vh-key="m"></VH-Select>
                </div>
            </form>
            <div>
                <div class="file-box">
                    <p>{{ filename }}</p>
                    <a href="javascript:;" class="file">选择文件
                        <input type="file" id="file" @change="upload" accept=".mp4">
                    </a>
                </div>
            </div>
            <button class="btn-m" @click="uploadVideo">上传视频</button>
        </div>
        <AlertMsg ref="AlertMsg"></AlertMsg>
    </div>
</template>

<script>
import { postRequest } from '@/api';
export default {
    name: 'VH-Upload',
    data() {
        return {
            uploadForm: {
                title: '',
                class: null,
            },
            errForm: {
                title: false,
                titlemsg: '',
            },
            select: '',
            curData: '选择视频投稿区',
            itemData: [], // 最终给下拉组件用的选项数据（映射后）
            filename: '',
            videoFile: null, // 用于存储选中的视频文件对象
        }
    },
    created() {
        this.getClassList()
    },
    props: {

    },
    methods: {
        async getClassList() {
            postRequest('/class/list').then(res => {
                switch (res.code) {
                    case 200:
                        this.itemData = res.data.map(classItem => {
                            return {
                                m: classItem.cid.toString(), // m需要字符串类型（组件可能用它作为v-key）
                                item: classItem.classname,   // 显示文本
                                key: classItem.cid           // 保留原cid（后续提交时可能需要传递给后端）
                            };
                        });
                        break
                    default:
                        this.$refs.AlertMsg.addMsg(
                            2, "未知错误：" + res.msg
                        )
                }
            })
            console.log(this.itemData)
        },
        upload(e) {
            const files = e.target.files;
            if (!files || files.length === 0) {
                this.$refs.AlertMsg.addMsg(2, "未选择任何文件");
                return;
            }

            // 2. 获取第一个文件（唯一选中的文件）
            const file = files[0];
            this.videoFile = file; // 核心：将文件对象保存到 videoFile！

            // 3. 校验文件类型（MP4）
            const fileSuffix = file.name.split('.').pop().toLowerCase(); // 从文件名取后缀
            const isMp4 = file.type === 'video/mp4' || fileSuffix === 'mp4';
            if (!isMp4) {
                this.$refs.AlertMsg.addMsg(2, "只能选择MP4格式的视频文件");
                // 校验失败时清空 videoFile
                this.videoFile = null;
                e.target.value = ''; // 重置input，避免再次选择同一文件不触发change
                return;
            }

            // 4. 校验通过，更新文件名显示
            this.filename = file.name;
        },
        // 4. 选择分类时，可获取对应的cid（用于后续提交视频时关联分类）
        selectClass(e) {
            // e是选中的m值（即cid的字符串形式），如需数字类型的cid：
            const selectedCid = parseInt(e);
            console.log("选中的分类ID：", selectedCid);
            // 可将选中的cid保存到uploadForm.class中（用于后续上传视频时提交）
            this.uploadForm.class = selectedCid;
        },
        async uploadVideo() {
            // --------------------------
            // 步骤1：参数校验（按后端要求）
            // --------------------------
            // 校验视频标题（对应后端的detail参数，非空）
            if (!this.uploadForm.title.trim()) {
                this.errForm.title = true;
                this.errForm.titlemsg = "请输入视频标题";
                return;
            }
            // 校验分类ID（对应后端的cid参数，非空且为有效数字）
            if (this.uploadForm.class === null || this.uploadForm.class === undefined || isNaN(this.uploadForm.class)) {
                this.$refs.AlertMsg.addMsg(2, "请选择有效的视频分类");
                return;
            }
            // 校验视频文件（必须已选择）
            if (!this.videoFile) {
                this.$refs.AlertMsg.addMsg(2, "请先选择MP4格式的视频文件");
                return;
            }

            // --------------------------
            // 步骤2：构建FormData（按后端参数名）
            // --------------------------
            const formData = new FormData();
            // 1. 添加视频文件（参数名必须是"file"，对应后端FormFile("file")）
            formData.append("file", this.videoFile, this.videoFile.name); // 第三个参数是原始文件名（后端可能用它取后缀）
            // 2. 添加视频标题（参数名必须是"detail"，对应后端PostForm("detail")）
            formData.append("detail", this.uploadForm.title.trim());
            // 3. 添加分类ID（参数名必须是"cid"，对应后端PostForm("cid")）
            formData.append("cid", this.uploadForm.class.toString()); // 转为字符串，避免后端解析错误

            // --------------------------
            // 步骤3：调用后端上传接口
            // --------------------------
            postRequest("/video/upload", formData, {
                // 文件上传需设置Content-Type为multipart/form-data（浏览器自动处理边界符）
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            }).then(res => {
                switch (res.code) {
                    case 200:
                        this.$refs.AlertMsg.addMsg(1, "视频上传成功！");
                        // 上传成功后重置表单
                        this.resetForm();
                        break;
                    case 600:
                        this.$refs.AlertMsg.addMsg(2, "文件参数错误：" + res.msg);
                        break;
                    case 601:
                        this.$refs.AlertMsg.addMsg(2, "标题参数错误：" + res.msg);
                        break;
                    case 602:
                        this.$refs.AlertMsg.addMsg(2, "分类参数错误：" + res.msg);
                        break;
                    case 201:
                        this.$refs.AlertMsg.addMsg(2, "文件类型错误：" + res.msg);
                        break;
                    default:
                        this.$refs.AlertMsg.addMsg(2, "上传失败：" + res.msg);
                }
            }).catch(err => {
                console.log(err)
            })
        },

        // 上传成功后重置表单（可选）
        resetForm() {
            this.uploadForm.title = "";
            this.uploadForm.class = null;
            this.select = ""; // 重置下拉选择器显示
            this.filename = "";
            this.videoFile = null;
            // 清空input的文件选择（避免再次选择同一文件不触发change事件）
            document.getElementById("file").value = "";
        },
    },
}
</script>

<style scoped>
* {
    margin: 0;
    padding: 0;
}

video {
    width: 480px;
    height: 300px;
}

.upload-box {
    width: 100%;
    height: 100%;
    padding: 30px;
    box-sizing: border-box;
    background-color: #fff;
    border-radius: 8px;
}

.upload-inner {
    width: 100%;
    height: 100%;
    background-color: #fff;
    border-radius: 6px;
    box-shadow: 0 3px 12px rgb(0 36 153 / 6%);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    box-sizing: border-box;
    animation: showBoxUp .5s;
    user-select: none;
}

.user-box {
    position: relative;
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    width: 250px;
}

.user-box input {
    width: 100%;
    padding: 10px 0;
    font-size: 16px;
    color: #000;
    margin-bottom: 30px;
    border: none;
    border-bottom: 1px solid #000;
    outline: none;
    background: transparent;
}

.user-box label {
    position: absolute;
    top: 0;
    left: 0;
    padding: 10px 0;
    font-size: 16px;
    color: #409eff;
    pointer-events: none;
    transition: .5s;
}

.user-box span {
    position: absolute;
    top: 0;
    right: 0;
    padding: 10px 0;
    font-size: 10px;
    color: #F2B988;
    pointer-events: none;
    transition: .5s;
    display: flex;
    align-items: center;
}

.user-box input:focus~label,
.user-box input:valid~label {
    top: -20px;
    left: 0;
    color: #F2B988;
    font-size: 12px;
}

.top-bard {
    display: flex;
    flex-direction: row;
    align-items: center;
}

@keyframes showBoxUp {
    0% {
        opacity: 0;
        transform: translateY(-5px);
    }

    100% {
        opacity: 1;
        transform: translateY(0px);
    }
}

.video-area {
    width: auto;
    padding: 0px 0px 30px;
    box-sizing: border-box;
    margin-left: 25px;
}

.file-box {
    display: flex;
    flex-direction: row;
    align-items: center;
    margin-top: 30px;
}

.file-box p {
    margin-right: 10px;
}

.file {
    position: relative;
    display: inline-block;
    background-color: #409eff;
    border: 1px solid #2D55A6;
    border-radius: 4px;
    padding: 4px 12px;
    overflow: hidden;
    color: #fff;
    text-decoration: none;
    text-indent: 0;
    line-height: 30px;
}

.file input {
    position: absolute;
    font-size: 100px;
    right: 0;
    top: 0;
    opacity: 0;
}

.file:hover {
    background: #AADFFD;
    border-color: #78C3F3;
    color: #fff;
    text-decoration: none;
}

#file {
    cursor: pointer;
}

.btn-m {
    margin-top: 30px;
    margin-left: 11px;
    width: 90px;
    height: 40px;
    background-color: #409eff;
    border: 1px solid #2D55A6;
    border-radius: 4px;
    color: #fff;
    cursor: pointer;
    font-size: 15px;
}

.btn-m:hover {
    background: #AADFFD;
    border-color: #78C3F3;
    color: #fff;
}
</style>
