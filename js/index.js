/**
 * 首页Vue实例模块
 * 负责美多商城首页的数据渲染和交互逻辑
 * 包括楼层标签页切换、购物车数据展示、用户登录状态管理等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    delimiters: ['[[', ']]'], // 修改Vue模板插值符号，防止与Django后端的模板符号{{ }}冲突
    data: {
        host, // API服务器地址，从host.js引入
        f1_tab: 1, // 1F楼层的标签页控制变量，用于切换不同类别的商品展示
        f2_tab: 1, // 2F楼层的标签页控制变量
        f3_tab: 1, // 3F楼层的标签页控制变量
        cart_total_count: 0, // 购物车商品总数量
        carts: [], // 购物车商品列表数组
        username:'', // 当前登录用户的用户名
        content_category:[] // 内容分类数据（目前未使用）
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处进行初始化操作，如获取用户信息、加载购物车数据等
     */
    mounted(){
        // 获取购物车数据（已注释，改为调用get_cart方法）
        // this.get_carts();

        // 从Cookie中获取并保存用户名，用于页面显示
        this.username = getCookie('username');

        // 调用方法获取购物车数据（如果后端未启动，暂时注释）
        // this.get_cart()
    },
    
    methods: {
        // ==================== 以下为未使用的方法（已注释）====================
        // get_category_data:function(){
        //     var url = this.host + '/content_category/';
        //     axios.get(url, {
        //         responseType: 'json',
        //     })
        //         .then(response => {
        //             this.content_category = response.data.content_category
        //         })
        //         .catch(error => {
        //             console.log(error.response);
        //         })
        // },
        
        /**
         * 退出登录功能
         * 向后端发送退出请求，清除用户登录状态
         * 成功后跳转到登录页面
         */
        logoutfunc: function () {
            var url = this.host + '/logout/';
            axios.get(url, {
                responseType: 'json',
                withCredentials:true, // 允许携带cookie进行身份验证
            })
                .then(response => {
                    // 退出成功后跳转到登录页面
                    location.href = 'login.html';
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error.response);
                })
        },
        
        /**
         * 获取购物车数据
         * 从后端API获取当前用户的购物车商品信息
         * 对商品名称进行长度处理（超过25个字符截断并添加省略号）
         * 计算购物车商品总数量
         */
       get_cart(){
        let url = this.host + '/carts/simple/';
        axios.get(url, {
            responseType: 'json',
            withCredentials:true, // 携带cookie进行身份验证
        })
            .then(response => {
                // 保存购物车商品列表
                this.carts = response.data.cart_skus;

                // 初始化购物车总数量为0
                this.cart_total_count = 0;
                
                // 遍历购物车商品列表
                for(let i=0;i<this.carts.length;i++){
                    // 如果商品名称超过25个字符，截断并添加省略号
                    if (this.carts[i].name.length>25){
                        this.carts[i].name = this.carts[i].name.substring(0, 25) + '...';
                    }
                    // 累加每个商品的数量，计算总数量
                    this.cart_total_count += this.carts[i].count;
                }
            })
            .catch(error => {
                // 请求失败时打印错误信息
                console.log(error);
            })
    },

    }
});

// ==================== 以下为旧版本代码（已注释）====================
// 使用jQuery实现的旧版本楼层标签页切换逻辑
// $(function(){
//     // 楼层选项卡
// 	var $tab = $('.subtitle a');
// 	var $content = $('.goods_list_con .goods_list');
//
// 	$tab.click(function(){
// 		var $index = $tab.index($(this));
// 		$(this).addClass('active').siblings().removeClass('active');
// 		$content.eq($index).addClass('goods_list_show').siblings().removeClass('goods_list_show');
// 	});
//
// 	// 获取并展示购物车数据
// 	get_cart();
// });
