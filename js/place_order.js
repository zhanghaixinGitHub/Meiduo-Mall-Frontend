/**
 * 订单结算页面Vue实例模块
 * 负责订单提交前的结算信息展示和订单提交功能
 * 包括收货地址选择、支付方式选择、商品清单展示、金额计算等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    data: {
        host, // API服务器地址，从host.js引入
        username: '', // 当前登录用户的用户名
        
        skus: [], // 待结算的商品列表
        freight: 0, // 运费
        total_count: 0, // 商品总数量
        total_amount: 0, // 商品总金额（不含运费）
        payment_amount: 0, // 应付总金额（商品总金额 + 运费）
        
        order_submitting: false, // 正在提交订单的标志位，防止重复提交
        pay_method: 1, // 支付方式，1表示支付宝，2表示微信支付等
        nowsite:0, // 默认选中的收货地址ID
        addresses: [] // 用户的收货地址列表
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处获取用户名和订单结算信息
     */
    mounted: function(){
        // 从Cookie中获取用户名
        this.username = getCookie('username')

        // 向后端发送GET请求获取订单结算信息
        axios.get(this.host+'/orders/settlement/', {
                responseType: 'json',
                withCredentials:true // 携带cookie进行身份验证
            })
            .then(response => {
                // 保存商品列表
                this.skus = response.data.context.skus;
                // 保存运费
                this.freight = response.data.context.freight;
                // 保存收货地址列表
                this.addresses = response.data.context.addresses;
                // 默认选中第一个地址，避免地址ID为0导致后端校验失败
                if (this.addresses.length > 0) {
                    this.nowsite = this.addresses[0].id;
                }
                
                // 初始化总数量和总金额
                this.total_count = 0;
                this.total_amount = 0;
                
                // 遍历商品列表，计算每个商品的小计和总计
                for(var i=0; i<this.skus.length; i++){
                    // 计算每个商品的小计金额（单价 × 数量）
                    var amount = parseFloat(this.skus[i].price)*this.skus[i].count;
                    this.skus[i].amount = amount.toFixed(2); // 保留两位小数
                    
                    // 累加商品数量
                    this.total_count += this.skus[i].count;
                    // 累加商品金额
                    this.total_amount += amount;
                }
                
                // 计算应付总金额（商品总金额 + 运费）
                this.payment_amount = parseFloat(this.freight) + this.total_amount;
                this.payment_amount = this.payment_amount.toFixed(2); // 保留两位小数
                this.total_amount = this.total_amount.toFixed(2); // 保留两位小数
            })
            .catch(error => {
                // 如果返回401未授权错误，说明用户未登录，跳转到登录页
                if (error.response.status == 401){
                    location.href = '/login.html?next=/cart.html';
                } else{
                    // 其他错误打印到控制台
                    console.log(error);
                }
            })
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
         * 提交订单
         * 向后端发送POST请求创建订单
         * 提交成功后跳转到订单成功页面，并传递订单ID、金额、支付方式等参数
         */
        on_order_submit: function(){
            if (this.order_submitting) {
                return;
            }
            if (!this.nowsite) {
                alert('请选择收货地址');
                return;
            }
            this.order_submitting = true;
            var url = this.host+'/orders/commit/'
            
            // 发送POST请求提交订单
            axios.post(url, {
                    address_id: this.nowsite, // 收货地址ID
                    pay_method: Number(this.pay_method) // 支付方式（转换为数字类型）
                }, {
                    withCredentials:true, // 携带cookie进行身份验证
                    responseType: 'json'
                })
                .then(response => {
                    // 订单提交成功处理
                    if (response.data.code == 0){
                        // 跳转到订单成功页面
                        // 通过URL参数传递订单ID、应付金额、支付方式等信息
                        location.href = '/order_success.html?order_id='+response.data.order_id
                            +'&amount='+this.payment_amount
                            +'&pay='+this.pay_method;
                    } else {
                        this.order_submitting = false;
                        alert(response.data.errmsg || '下单失败，请稍后重试');
                    }
                    // 订单提交失败处理
                })
                .catch(error => {
                    // 请求失败处理
                    this.order_submitting = false; // 重置提交标志
                    alert((error.response && error.response.data && error.response.data.errmsg) || '下单请求失败'); // 显示错误信息
                })
        }
    }
});
