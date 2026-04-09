/**
 * 用户中心-个人信息页面Vue实例模块
 * 负责展示和修改用户的个人信息
 * 包括用户名、手机号、邮箱的展示，邮箱绑定和验证，浏览历史记录等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    data: {
        host, // API服务器地址，从host.js引入
        
        // 用户基本信息
        username: '', // 用户名
        mobile: '', // 手机号
        email: '', // 邮箱
        email_active: false, // 邮箱是否已验证激活
        
        // 邮箱设置相关
        set_email: false, // 是否显示邮箱设置表单
        send_email_btn_disabled: false, // 发送验证邮件按钮是否禁用
        send_email_tip: '重新发送验证邮件', // 发送验证邮件按钮的提示文本
        email_error: false, // 邮箱格式验证错误标志
        
        histories: [], // 用户浏览历史记录列表
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处获取用户名、个人信息和浏览历史
     */
    mounted: function () {
        // 从Cookie中获取用户名
        this.username = getCookie('username');

        // 获取用户个人信息
        this.get_person_info()

        // 获取用户浏览历史记录
        this.get_history()
    },
    
    methods: {
        /**
         * 退出登录功能
         * 向后端发送DELETE请求清除登录状态
         * 成功后跳转到登录页面
         */
        logoutfunc: function () {
            var url = this.host + '/logout/';
            axios.delete(url, {
                responseType: 'json',
                withCredentials:true, // 携带cookie
            })
                .then(response => {
                    location.href = 'login.html';
                })
                .catch(error => {
                    console.log(error.response);
                })
        },
        
        /**
         * 获取用户浏览历史记录
         * 向后端发送GET请求获取用户最近浏览的商品列表
         * 为每个商品生成详情页面URL
         */
        get_history:function(){
            // 发送请求获取用户的浏览记录信息
            axios.get(this.host + '/browse_histories/', {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie进行身份验证
                })
                .then(response => {
                    // 保存浏览历史商品列表
                    this.histories = response.data.skus;
                    
                    // 为每个商品生成详情页面URL
                    for(var i=0; i<this.histories.length; i++){
                      this.histories[i].url='/goods/'+this.histories[i].id + '.html';
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error)
                });
        },
        
        /**
         * 获取用户个人信息
         * 向后端发送GET请求获取用户的详细资料
         * 包括用户名、手机号、邮箱、邮箱验证状态等
         * 如果返回400错误（未登录），则跳转到登录页面
         */
        get_person_info: function () {
            var url = this.host + '/info/';
            axios.get(url, {
                responseType: 'json',
                withCredentials: true // 携带cookie进行身份验证
            })
                .then(response => {
                    // 如果返回400错误，说明用户未登录，跳转到登录页
                    if (response.data.code == 400) {
                        location.href = 'login.html'
                        return
                    }
                    
                    // 保存用户信息
                    this.username = response.data.info_data.username;
                    this.mobile = response.data.info_data.mobile;
                    this.email = response.data.info_data.email;
                    this.email_active = response.data.info_data.email_active;
                })
                .catch(error => {
                    // 请求失败时隐藏邮箱设置表单并跳转到登录页
                    this.set_email = false
                    location.href = 'login.html'
                })
        },
        
        /**
         * 保存邮箱地址
         * 1. 验证邮箱格式是否正确
         * 2. 如果格式正确，向后端发送PUT请求更新邮箱
         * 3. 更新成功后禁用发送验证邮件按钮
         */
        save_email: function () {
            // 邮箱格式正则表达式
            // 匹配规则：以字母或数字开头，可以包含字母、数字、下划线、点、连字符
            // @符号后是域名，域名由字母、数字、连字符组成
            // 顶级域名长度为2-5个字母，可以有1-2个顶级域名（如.com.cn）
            var re = /^[a-z0-9][\w\.\-]*@[a-z0-9\-]+(\.[a-z]{2,5}){1,2}$/;
            
            // 验证邮箱格式
            if (re.test(this.email)) {
                this.email_error = false;
            } else {
                this.email_error = true;
                return; // 如果格式错误，直接返回
            }

            // 向后端发送PUT请求保存邮箱
            var url = this.host + '/emails/'
            axios.put(url,
                {
                    email: this.email
                },
                {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie进行身份验证
                })
                // 成功请求的回调
                .then(response => {
                    // 隐藏邮箱设置表单
                    this.set_email = false;
                    // 禁用发送验证邮件按钮
                    this.send_email_btn_disabled = true;
                    // 更新按钮提示文本
                    this.send_email_tip = '已发送验证邮件'
                })
                // 失败请求的回调
                .catch(error => {
                    alert('请求失败, 失败原因:', error);
                });
        }
    }
});
