/**
 * 用户登录页面Vue实例模块
 * 负责处理用户登录表单的验证、提交以及第三方登录（QQ）功能
 * 包括用户名密码验证、记住登录状态、登录成功后跳转等逻辑
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    data: {
        host: host, // API服务器地址，从host.js引入
        
        // 表单验证错误标志
        error_username: false, // 用户名验证错误标志
        error_pwd: false, // 密码验证错误标志
        error_pwd_message: '请填写密码', // 密码错误提示信息
        
        // 表单数据
        username: '', // 用户名输入框的值
        password: '', // 密码输入框的值
        remember: false // 是否记住登录状态的复选框
    },
    
    methods: {
        /**
         * 获取URL路径中的查询参数
         * @param {string} name - 要获取的参数名称
         * @returns {string|null} 返回解码后的参数值，如果不存在则返回null
         * @example
         * // 对于URL: http://example.com/login.html?next=/cart.html
         * // get_query_string('next') 将返回 '/cart.html'
         */
        get_query_string: function (name) {
            var reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i');
            var r = window.location.search.substr(1).match(reg);
            if (r != null) {
                return decodeURI(r[2]);
            }
            return null;
        },
        
        /**
         * 验证用户名输入
         * 检查用户名是否为空，设置相应的错误标志
         */
        check_username: function () {
            if (!this.username) {
                this.error_username = true;
            } else {
                this.error_username = false;
            }
        },
        
        /**
         * 验证密码输入
         * 检查密码是否为空，设置相应的错误标志和提示信息
         */
        check_pwd: function () {
            if (!this.password) {
                this.error_pwd_message = '请填写密码';
                this.error_pwd = true;
            } else {
                this.error_pwd = false;
            }
        },
        
        /**
         * 测试方法（用于调试）
         */
        test: function () {
            console.log(123)
        },
        
        /**
         * 表单提交处理函数
         * 1. 验证用户名和密码
         * 2. 如果验证通过，向后端发送登录请求
         * 3. 根据响应结果进行相应处理（跳转或显示错误）
         */
        on_submit: function () {
            // 执行表单验证
            this.check_username();
            this.check_pwd();

            // 只有当用户名和密码都验证通过时才发送请求
            if (this.error_username == false && this.error_pwd == false) {
                // 向后端发送POST登录请求
                axios.post(this.host + '/login/', {
                    username: this.username,
                    password: this.password,
                    remembered:this.remember, // 是否记住登录状态
                }, {
                    responseType: 'json',
                    // 发送请求时携带cookie，用于会话保持
                    withCredentials: true,
                    // crossDomain: true
                })
                    .then(response => {
                        // 登录成功处理
                        if (response.data.code == 0) {
                            // 获取登录前的页面地址（如果有）
                            var return_url = this.get_query_string('next');
                            // 如果没有指定返回地址，默认跳转到首页
                            if (!return_url) {
                                return_url = '/index.html';
                            }
                            // 跳转到目标页面
                            location.href = return_url;
                        } 
                        // 用户名或密码错误处理
                        else if (response.data.code == 400) {
                            this.error_pwd_message = '用户名或密码错误';
                            this.error_pwd = true;
                        }
                    })
                    .catch(error => {
                        // 请求失败处理
                        if (error.response.status == 400) {
                            this.error_pwd_message = '用户名或密码错误';
                        } else {
                            this.error_pwd_message = '服务器错误';
                        }
                        this.error_pwd = true;
                    })
            }
        },
        
        /**
         * QQ第三方登录处理函数
         * 用户点击QQ登录按钮后触发
         * 1. 获取next参数（登录成功后要跳转的地址）
         * 2. 向后端请求QQ授权URL
         * 3. 跳转到QQ授权页面
         */
        qq_login: function () {
            // 获取URL中的next参数，如果没有则默认为根路径
            var next = this.get_query_string('next') || '/';
            
            // 拼接请求URL，获取QQ授权链接
            axios.get(this.host + '/qq/authorization/?next=' + next, {
                responseType: 'json',
                withCredentials:true, // 携带cookie
            })
            // 请求成功的回调
                .then(response => {
                    if (response.data.code == 0) {
                        // 成功获取授权URL，跳转到QQ授权页面
                        location.href = response.data.login_url;
                    };
                })
                // 请求失败的回调
                .catch(error => {
                    // 打印错误信息
                    console.log(error);
                })
        }
    }
});
