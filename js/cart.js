/**
 * 购物车页面Vue实例模块
 * 负责购物车商品的管理，包括增删改查、数量调整、选中状态控制等功能
 * 使用Vue的计算属性实时计算商品总价和选中商品总价
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
     delimiters: ['[[', ']]'], // 修改Vue模板插值符号，防止与Django后端冲突
    data: {
        host, // API服务器地址，从host.js引入
        username: '', // 当前登录用户的用户名
        user_id: sessionStorage.user_id || localStorage.user_id, // 用户ID，从sessionStorage或localStorage获取
        token: sessionStorage.token || localStorage.token, // 用户令牌，用于身份验证
        cart: [], // 购物车商品列表数组
        total_selected_count: 0, // 已选中商品的总数量
        origin_input: 0 // 用于记录手动输入前的原始值，以便输入无效时恢复
    },
    
    /**
     * Vue计算属性
     * 根据cart数据自动计算相关值，当cart数据变化时会自动重新计算
     */
    computed: {
        /**
         * 计算购物车中所有商品的总数量
         * 同时为每个商品计算小计金额（单价 × 数量）
         * @returns {number} 返回商品总数量
         */
        total_count: function(){
            var total = 0;
            for(var i=0; i<this.cart.length; i++){
                total += (this.cart[i].count);
                // 计算每个商品的小计金额，保留两位小数
                this.cart[i].amount = ((this.cart[i].price) * (this.cart[i].count)).toFixed(2);
            }
            return total;
        },
        
        /**
         * 计算已选中商品的总金额
         * 遍历购物车，只累加selected为true的商品金额
         * 同时统计已选中商品的总数量
         * @returns {string} 返回格式化后的金额字符串（保留两位小数）
         */
        total_selected_amount: function(){
            var total = 0;
            this.total_selected_count = 0;
            for(var i=0; i<this.cart.length; i++){
                if(this.cart[i].selected) {
                    // 累加已选中商品的金额
                    total += ((this.cart[i].price) * (this.cart[i].count));
                    // 累加已选中商品的数量
                    this.total_selected_count += (this.cart[i].count);
                }
            }
            return total.toFixed(2);
        },
        
        /**
         * 判断是否全选
         * 检查购物车中所有商品的selected状态
         * @returns {boolean} 如果所有商品都被选中返回true，否则返回false
         */
        selected_all: function(){
            var selected=true;
            for(var i=0; i<this.cart.length; i++){
                if(this.cart[i].selected==false){
                    selected=false;
                    break;
                }
            }
            return selected;
        }
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处获取用户名和购物车数据
     */
    mounted: function(){
        // 从Cookie中获取用户名
        this.username = getCookie('username')

        // 向后端发送GET请求获取购物车数据
        axios.get(this.host+'/carts/', {
                responseType: 'json',
                withCredentials: true // 携带cookie进行身份验证
            })
            .then(response => {
                // 保存购物车商品列表
                this.cart = response.data.cart_skus;
                // 为每个商品计算小计金额
                for(var i=0; i<this.cart.length; i++){
                    this.cart[i].amount = ((this.cart[i].price) * this.cart[i].count).toFixed(2);
                }
            })
            .catch(error => {
                // 请求失败时打印错误信息
                console.log(error.response.data);
            })
    },
    
    methods: {
        /**
         * 退出登录功能
         * 清除sessionStorage和localStorage中的用户信息
         * 跳转到登录页面
         */
        logoutfunc: function(){
            sessionStorage.clear(); // 清除会话存储
            localStorage.clear(); // 清除本地存储
            location.href = '/login.html'; // 跳转到登录页
        },
        
        /**
         * 减少商品数量
         * 点击减号按钮时触发，最少减少到1件
         * @param {number} index - 商品在购物车数组中的索引
         */
        on_minus: function(index){
            if (this.cart[index].count > 1) {
                var count = this.cart[index].count - 1;
                this.update_count(index, count);
            }
        },
        
        /**
         * 增加商品数量
         * 点击加号按钮时触发
         * @param {number} index - 商品在购物车数组中的索引
         */
        on_add: function(index){
            var count = this.cart[index].count + 1;
            this.update_count(index, count);
        },
        
        /**
         * 删除购物车中的商品
         * 向后端发送DELETE请求删除指定商品
         * 删除成功后从前端数组中移除该商品
         * @param {number} index - 要删除商品在购物车数组中的索引
         */
        on_delete: function(index){
            axios.delete(this.host+'/carts/', {
                    data: {
                        sku_id: this.cart[index].id // 要删除的商品ID
                    },
                    responseType: 'json',
                    withCredentials: true // 携带cookie
                })
                .then(response => {
                    // 如果删除成功（code == 0），从数组中移除该商品
                    if (response.data.code == 0) {
                        this.cart.splice(index, 1); // 从index位置删除1个元素
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        },
        
        /**
         * 手动输入商品数量时的处理函数
         * 验证输入的合法性，如果无效则恢复为原值
         * 如果有效则更新到后端
         * @param {number} index - 商品在购物车数组中的索引
         */
        on_input: function(index){
            // 将输入的值转换为整数
            var val = parseInt(this.cart[index].count);
            // 如果不是数字或小于等于0，恢复为原值
            if (isNaN(val) || val <= 0) {
                this.cart[index].count = this.origin_input;
            } else {
                // 更新购物车数据到后端
                axios.put(this.host+'/carts/', {
                        sku_id: this.cart[index].id,
                        count: val,
                        selected: this.cart[index].selected
                    }, {
                        responseType: 'json',
                        withCredentials: true
                    })
                    .then(response => {
                        // 更新成功后，使用后端返回的数量
                        this.cart[index].count = response.data.cart_sku.count;
                    })
                    .catch(error => {
                        // 请求失败时打印错误信息
                        console.log(error)
                    })
            }
        },
        
        /**
         * 更新商品数量
         * 向后端发送PUT请求更新指定商品的数量
         * @param {number} index - 商品在购物车数组中的索引
         * @param {number} count - 新的商品数量
         */
        update_count: function(index, count){
            axios.put(this.host+'/carts/', {
                    sku_id: this.cart[index].id,
                    count, // ES6简写，等同于 count: count
                    selected: this.cart[index].selected
                }, {
                    responseType: 'json',
                    withCredentials: true // 携带cookie
                })
                .then(response => {
                    // 更新成功后，使用后端返回的数量
                    this.cart[index].count = response.data.cart_sku.count;
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error)
                })
        },
        
        /**
         * 更新商品的选中状态
         * 当用户点击商品前面的复选框时触发
         * 向后端发送PUT请求更新选中状态
         * @param {number} index - 商品在购物车数组中的索引
         */
        update_selected: function(index) {
            axios.put(this.host+'/carts/', {
                    sku_id: this.cart[index].id,
                    count: this.cart[index].count,
                    selected: this.cart[index].selected
                }, {
                    responseType: 'json',
                    withCredentials: true // 携带cookie
                })
                .then(response => {
                    // 更新成功后，使用后端返回的选中状态
                    this.cart[index].selected = response.data.cart_sku.selected;
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        },
        
        /**
         * 购物车全选/取消全选
         * 点击全选复选框时触发
         * 向后端发送请求更新所有商品的选中状态
         */
        on_selected_all: function(){
            // 取反当前的全选状态
            var selected = !this.selected_all;
            
            // 向后端发送全选/取消全选请求
            axios.put(this.host + '/carts/selection/', {
                    selected
                }, {
                    responseType: 'json',
                    withCredentials: true // 携带cookie
                })
                .then(response => {
                    // 更新成功后，更新前端所有商品的选中状态
                    for (var i=0; i<this.cart.length;i++){
                        this.cart[i].selected = selected;
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        },
    }
});
