/**
 * QQ第三方登录回调页面Vue实例模块
 * 负责处理QQ授权登录后的回调逻辑
 * 包括获取QQ用户信息、绑定已有账号或创建新账号等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    data: {
        host: host, // API服务器地址，从host.js引入
        is_show_waiting: true, // 是否显示等待加载状态

        // 表单验证错误标志
        error_password: false, // 密码验证错误标志
        error_phone: false, // 手机号验证错误标志
        error_sms_code: false, // 短信验证码验证错误标志
        error_phone_message: '', // 手机号错误提示信息
        error_sms_code_message: '', // 短信验证码错误提示信息

        // 短信验证码相关
        sms_code_tip: '获取短信验证码', // 短信验证码按钮显示文本
        sending_flag: false, // 正在发送短信的标志位，防止重复点击

        // 表单输入数据
        password: '', // 密码输入框的值
        mobile: '', // 手机号输入框的值
        sms_code: '', // 短信验证码输入框的值
        access_token: '', // QQ授权access_token，用于标识QQ用户

        // 图形验证码相关
        image_code:'', // 图形验证码输入框的值
        error_image_code_message:'', // 图形验证码错误提示信息
        error_image_code:'', // 图形验证码错误标志
        image_code_url:'' // 图形验证码图片URL
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处生成图形验证码并处理QQ授权回调
     */
    mounted: function(){
        // 生成图形验证码
        this.generate_image_code()

        // 从URL路径中获取QQ重定向返回的code参数
        var code = this.get_query_string('code');
        
        // 向后端发送请求，使用code换取access_token
        axios.get(this.host + '/oauth_callback/?code=' + code, {
                responseType: 'json',
                withCredentials:true, // 携带cookie
            })
            .then(response => {
                // 如果返回code为0，说明用户已绑定美多商城账号
                if (response.data.code == 0){
                    // 用户已绑定，直接跳转到首页
                    var state = this.get_query_string('state');
                    location.href = 'http://www.meiduo.site:8080/';
                } else {
                    // 用户未绑定，需要绑定或注册
                    // 保存access_token，用于后续绑定操作
                    this.access_token = response.data.access_token;
                    // 隐藏等待加载状态，显示绑定表单
                    this.is_show_waiting = false;
                }
            })
            .catch(error => {
                // 请求失败处理
                console.log(error.response.data);
                alert('服务器异常');
            })
    },
    
    methods: {
        /**
         * 生成图形验证码
         * 1. 使用UUID生成唯一的验证码编号
         * 2. 根据编号构建图形验证码图片的URL
         * 3. 将URL设置到img标签的src属性，触发浏览器加载验证码图片
         */
		generate_image_code: function(){
			// 生成一个唯一编号，使用UUID保证编号唯一性
			this.image_code_id = generateUUID();
			// 设置页面中图片验证码img标签的src属性，触发图片加载
			this.image_code_url = this.host + "/image_codes/" + this.image_code_id + "/";
		},
        
        /**
         * 获取URL路径中的查询参数
         * @param {string} name - 要获取的参数名称
         * @returns {string|null} 返回解码后的参数值，如果不存在则返回null
         * @example
         * // 对于URL: http://example.com/oauth_callback.html?code=xxx&state=yyy
         * // get_query_string('code') 将返回 'xxx'
         */
        get_query_string: function(name){
            var reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i');
            var r = window.location.search.substr(1).match(reg);
            if (r != null) {
                return decodeURI(r[2]);
            }
            return null;
        },
        
        /**
         * 验证密码
         * 检查密码长度是否在8-20个字符之间
         */
        check_pwd: function (){
            var len = this.password.length;
            if(len<8||len>20){
                this.error_password = true;
            } else {
                this.error_password = false;
            }
        },
        
        /**
         * 验证手机号
         * 检查手机号格式是否符合中国大陆手机号规则（1开头，第二位3-9，共11位）
         */
        check_phone: function (){
            var re = /^1[345789]\d{9}$/;
            if(re.test(this.mobile)) {
                this.error_phone = false;
            } else {
                this.error_phone_message = '您输入的手机号格式不正确';
                this.error_phone = true;
            }
        },
        
        /**
         * 验证短信验证码
         * 检查用户是否填写了短信验证码
         */
        check_sms_code: function(){
            if(!this.sms_code){
                this.error_sms_code_message = '请填写短信验证码';
                this.error_sms_code = true;
            } else {
                this.error_sms_code = false;
            }
        },
        
        /**
         * 验证图形验证码
         * 检查用户是否填写了图形验证码
         */
		check_image_code: function (){
			if(!this.image_code) {
				this.error_image_code_message = '请填写图片验证码';
				this.error_image_code = true;
			} else {
				this.error_image_code = false;
			}
		},
        
        /**
         * 发送手机短信验证码
         * 1. 防止重复点击（通过sending_flag标志）
         * 2. 验证手机号格式
         * 3. 向后端发送请求，携带手机号、图形验证码及其ID
         * 4. 如果发送成功，启动60秒倒计时
         * 5. 倒计时结束后恢复按钮可点击状态
         */
        send_sms_code: function(){
            // 如果正在发送短信，直接返回，防止重复点击
            if (this.sending_flag == true) {
                return;
            }
            this.sending_flag = true;

            // 校验手机号，保证输入框有数据填写且格式正确
            this.check_phone();

            // 如果手机号验证失败，重置发送标志并返回
            if (this.error_phone == true) {
                this.sending_flag = false;
                return;
            }

            // 向后端接口发送请求，让后端发送短信验证码
            // 参数包括：手机号、图形验证码内容、图形验证码ID
            // var url = this.host + '/sms_codes/' + this.mobile + '/'
            var url = this.host + '/sms_codes/' + this.mobile + '/' + '?image_code=' + this.image_code
                + '&image_code_id=' + this.image_code_id
            axios.get(url, {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie
                })
                .then(response => {
                    // 表示后端发送短信成功
                    // 开始60秒倒计时，倒计时期间不允许再次点击发送按钮
                    var num = 60;
                    // 设置一个计时器，每秒执行一次
                    var t = setInterval(() => {
                        if (num == 1) {
                            // 如果计时器到最后，清除计时器对象
                            clearInterval(t);
                            // 将按钮展示的文本恢复成原始文本
                            this.sms_code_tip = '获取短信验证码';
                            // 恢复发送标志，允许再次点击
                            this.sending_flag = false;
                        } else {
                            num -= 1;
                            // 展示倒计时信息
                            this.sms_code_tip = num + '秒';
                        }
                    }, 1000, 60) // 每1000毫秒（1秒）执行一次，最多执行60次
                })
                .catch(error => {
                    // 请求失败处理
                    if (error.response.status == 400) {
                        this.error_sms_code = '图片验证码有误';
                        this.error_sms_code_message = true;
                    } else {
                        console.log(error.response.data);
                    }
                    // 重置发送标志
                    this.sending_flag = false;
                })
        },
        
        /**
         * 保存QQ用户与美多商城账号的绑定关系
         * 1. 验证密码、手机号、短信验证码
         * 2. 如果验证通过，向后端发送绑定请求
         * 3. 绑定成功后跳转到首页
         */
        on_submit: function(){
            // 执行表单验证
            this.check_pwd();
            this.check_phone();
            this.check_sms_code();

            // 只有当所有字段都验证通过时才发送绑定请求
            if(this.error_password == false && this.error_phone == false && this.error_sms_code == false) {
                // 向后端发送POST请求，绑定QQ用户与美多商城账号
                axios.post(this.host + '/oauth_callback/', {
                        password: this.password, // 用户设置的密码
                        mobile: this.mobile, // 用户手机号
                        sms_code: this.sms_code, // 短信验证码
                        access_token: this.access_token // QQ授权的access_token
                    }, {
                        responseType: 'json',
                        withCredentials:true, // 携带cookie
                    })
                    .then(response => {
                        // 绑定成功，记录用户登录状态
                        // 跳转到美多商城首页
                        location.href = 'http://www.meiduo.site:8080/'
                    })
                    .catch(error=> {
                        // 请求失败处理
                        if (error.response.status == 400) {
                            this.error_sms_code_message = error.response.data.message;
                            this.error_sms_code = true;
                        } else {
                            console.log(error.response.data);
                        }
                    })
            }
        }
    }
});
