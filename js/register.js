/**
 * 用户注册页面Vue实例模块
 * 负责处理用户注册表单的验证、图形验证码、短信验证码发送以及注册提交等功能
 * 包括用户名、密码、手机号、短信验证码等多重验证逻辑
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    data: {
        host: host, // API服务器地址，从host.js引入

        // ==================== 表单验证错误标志 ====================
        error_name: false, // 用户名验证错误标志
        error_password: false, // 密码验证错误标志
        error_check_password: false, // 确认密码验证错误标志
        error_phone: false, // 手机号验证错误标志
        error_allow: false, // 用户协议勾选验证错误标志
        error_sms_code: false, // 短信验证码验证错误标志
        
        // ==================== 错误提示信息 ====================
        error_name_message: '', // 用户名错误提示信息
        error_phone_message: '', // 手机号错误提示信息
        error_sms_code_message: '', // 短信验证码错误提示信息
        error_image_code:'', // 图形验证码错误标志
        error_image_code_message:'', // 图形验证码错误提示信息

        // ==================== 短信验证码相关 ====================
        sms_code_tip: '获取短信验证码', // 短信验证码按钮显示文本
        sending_flag: false, // 正在发送短信的标志位，防止重复点击

        // ==================== 图形验证码相关 ====================
        image_code_id: '', // 图形验证码的唯一标识ID（UUID）
        image_code_url: '', // 图形验证码图片的URL地址

        // ==================== 表单输入数据 ====================
        username: '', // 用户名输入框的值
        password: '', // 密码输入框的值
        password2: '', // 确认密码输入框的值
        mobile: '', // 手机号输入框的值
        sms_code: '', // 短信验证码输入框的值
        allow: false, // 是否同意用户协议的复选框
        image_code:'' // 图形验证码输入框的值
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处进行初始化操作，如生成图形验证码
     */
    mounted: function(){
		// 页面加载时向服务器请求生成图形验证码
		this.generate_image_code();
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
         * 验证用户名
         * 1. 检查用户名格式：5-20个字符，可以是字母、数字、下划线、连字符，不能是纯数字
         * 2. 如果格式正确，向后端发送请求检查用户名是否已存在
         * 3. 根据检查结果设置相应的错误标志和提示信息
         */
        check_username: function () {
            // 正则表达式：匹配5-20位的字母、数字、下划线、连字符
            var re = /^[a-zA-Z0-9_-]{5,20}$/;
            // 正则表达式：匹配纯数字
            var re2 = /^[0-9]+$/;
            
            // 验证用户名格式符合要求且不是纯数字
            if (re.test(this.username) && !re2.test(this.username)) {
                this.error_name = false;
            } else {
                this.error_name_message = '请输入5-20个字符的用户名且不能为纯数字';
                this.error_name = true;
            }
            
            // 如果格式验证通过，继续检查用户名是否已存在
            if (this.error_name == false) {
                var url = this.host + '/usernames/' + this.username + '/count/';
                // 使用axios发送GET请求检查用户名是否存在
                axios.get(url, {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie
                })
                    .then(response => {
                        // 如果count > 0，说明用户名已存在
                        if (response.data.count > 0) {
                            this.error_name_message = '用户名已存在';
                            this.error_name = true;
                        } else {
                            this.error_name = false;
                        }
                    })
                    .catch(error => {
                        // 请求失败时打印错误信息
                        console.log(error.response);
                    })
            }
        },
        
        /**
         * 验证密码
         * 检查密码长度是否在8-20个字符之间
         */
        check_pwd: function () {
            var len = this.password.length;
            if (len < 8 || len > 20) {
                this.error_password = true;
            } else {
                this.error_password = false;
            }
        },
        
        /**
         * 验证确认密码
         * 检查确认密码是否与密码一致
         */
        check_cpwd: function () {
            if (this.password != this.password2) {
                this.error_check_password = true;
            } else {
                this.error_check_password = false;
            }
        },
        
        /**
         * 验证手机号
         * 1. 检查手机号格式是否符合中国大陆手机号规则（1开头，第二位3-9，共11位）
         * 2. 如果格式正确，向后端发送请求检查手机号是否已注册
         * 3. 根据检查结果设置相应的错误标志和提示信息
         */
        check_phone: function () {
            // 正则表达式：匹配中国大陆手机号
            // 1开头，第二位是3-9中的一个，后面跟9位数字
            var re = /^1[345789]\d{9}$/;

            if (re.test(this.mobile)) {
                this.error_phone = false;
            } else {
                this.error_phone_message = '您输入的手机号格式不正确';
                this.error_phone = true;
            }
            
            // 如果格式验证通过，继续检查手机号是否已存在
            if (this.error_phone == false) {
                var url = this.host + '/mobiles/' + this.mobile + '/count/';
                axios.get(url, {
                    responseType: 'json',
                     withCredentials:true, // 携带cookie
                })
                    .then(response => {
                        // 如果count > 0，说明手机号已存在
                        if (response.data.count > 0) {
                            this.error_phone_message = '手机号已存在';
                            this.error_phone = true;
                        } else {
                            this.error_phone = false;
                        }
                    })
                    .catch(error => {
                        // 请求失败时打印错误信息
                        console.log(error.response);
                    })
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
         * 验证短信验证码
         * 检查用户是否填写了短信验证码
         */
        check_sms_code: function () {
            if (!this.sms_code) {
                this.error_sms_code_message = '请填写短信验证码';
                this.error_sms_code = true;
            } else {
                this.error_sms_code = false;
            }
        },
        
        /**
         * 验证用户协议勾选
         * 检查用户是否勾选了同意用户协议
         */
        check_allow: function () {
            if (!this.allow) {
                this.error_allow = true;
            } else {
                this.error_allow = false;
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
        send_sms_code: function () {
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
            var url = this.host + '/sms_codes/' + this.mobile + '/' + '?image_code=' + this.image_code
                + '&image_code_id=' + this.image_code_id
            axios.get(url, {
                responseType: 'json',
                withCredentials:true, // 携带cookie
            })
                .then(response => {
                    // 如果后端返回400错误，说明请求参数有误
                    if(response.data.code==400){
                        this.error_sms_code = true;
                        this.error_sms_code_message = response.data.errmsg;
                        return;
                    }
                    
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
                        this.error_sms_code_message = error.response.data.message;
                        this.error_sms_code = true;
                    } else {
                        console.log(error.response.data);
                    }
                    // 重置发送标志
                    this.sending_flag = false;
                })
        },
        
        /**
         * 注册表单提交处理函数
         * 1. 执行所有字段的验证
         * 2. 如果所有验证都通过，向后端发送注册请求
         * 3. 根据响应结果进行相应处理（跳转首页或显示错误）
         */
        on_submit: function () {
            // 执行所有字段的验证
            this.check_username();
            this.check_pwd();
            this.check_cpwd();
            this.check_phone();
            this.check_sms_code();
            this.check_allow();

            // 只有当所有字段都验证通过时才发送注册请求
            if (this.error_name == false && this.error_password == false && this.error_check_password == false
                && this.error_phone == false && this.error_sms_code == false && this.error_allow == false) {
                
                // 向后端发送POST注册请求
                axios.post(this.host + '/register/', {
                    username: this.username,
                    password: this.password,
                    password2: this.password2,
                    mobile: this.mobile,
                    sms_code: this.sms_code,
                    allow: this.allow // 是否同意用户协议
                }, {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie
                })
                    .then(response => {
                        // 注册成功，跳转到首页
                        if (response.data.code==0) {
                           location.href = 'index.html';
                        }
                        // 注册失败，显示错误信息
                        if (response.data.code == 400) {
                            alert(response.data.errmsg)
                        }
                    })
                    .catch(error => {
                        // 请求失败处理
                        if (error.response.code == 400) {
                            if ('non_field_errors' in error) {
                                this.error_sms_code_message = error.response;
                            } else {
                                this.error_sms_code_message = '数据有误';
                            }
                            this.error_sms_code = true;
                        } else {
                            console.log(error);
                        }
                    })
            }
        }
    }
});
