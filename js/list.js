/**
 * 商品列表页面Vue实例模块
 * 负责商品列表页的数据展示和交互功能
 * 包括商品列表分页展示、排序、面包屑导航、购物车数据、热销商品等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    delimiters: ['[[', ']]'], // 修改Vue模板插值符号，防止与Django后端冲突
    data: {
        host: host, // API服务器地址，从host.js引入
        username: '', // 当前登录用户的用户名
        user_id: sessionStorage.user_id || localStorage.user_id, // 用户ID，从sessionStorage或localStorage获取
        token: sessionStorage.token || localStorage.token, // 用户令牌，用于身份验证
        
        cat: '', // 当前商品类别ID，从URL参数中获取
        page: 1, // 当前页码，默认为第1页
        page_size: 5, // 每页显示的商品数量
        ordering: '-create_time', // 排序规则，默认按创建时间降序（最新上架）
        count: 0,  // 商品总数量
        skus: [], // 商品列表数据数组
        
        // 面包屑导航数据（三级分类）
        cat1: {url: '',name:''},  // 一级商品类别
        cat2: {name:''},  // 二级商品类别
        cat3: {name:''},  // 三级商品类别
        
        cart_total_count: 0, // 购物车商品总数量
        carts: [], // 购物车数据列表
        hot_skus:[] // 热销商品列表
    },
    
    /**
     * Vue计算属性
     * 根据当前数据自动计算分页相关的值
     */
    computed: {
        /**
         * 计算总页数
         * @returns {number} 返回总页数
         */
        total_page: function(){  
            // return Math.ceil(this.count/this.page_size);
            return this.count;
        },
        
        /**
         * 计算下一页页码
         * @returns {number} 如果有下一页返回下一页页码，否则返回0
         */
        next: function(){  
            if (this.page >= this.total_page) {
                return 0; // 已经是最后一页，返回0表示没有下一页
            } else {
                return this.page + 1;
            }
        },
        
        /**
         * 计算上一页页码
         * @returns {number} 如果有上一页返回上一页页码，否则返回0
         */
        previous: function(){  
            if (this.page <= 0 ) {
                return 0; // 已经是第一页，返回0表示没有上一页
            } else {
                return this.page - 1;
            }
        },
        
        /**
         * 计算页码显示数组
         * 智能计算需要显示的页码按钮，最多显示5个页码
         * 规则：
         * 1. 如果总页数<=5，显示所有页码
         * 2. 如果当前页是前3页，显示1-5页
         * 3. 如果当前页是后3页，显示最后5页
         * 4. 其他情况，显示当前页前后各2页
         * @returns {Array} 返回需要显示的页码数组
         */
        page_nums: function(){  
            var nums = [];
            
            // 情况1：总页数<=5，显示所有页码
            if (this.total_page <= 5) {
                for (var i=1; i<=this.total_page; i++){
                    nums.push(i);
                }
            } 
            // 情况2：当前页是前3页，显示1-5页
            else if (this.page <= 3) {
                nums = [1, 2, 3, 4, 5];
            } 
            // 情况3：当前页是后3页，显示最后5页
            else if (this.total_page - this.page <= 2) {
                for (var i=this.total_page; i>this.total_page-5; i--) {
                    nums.push(i);
                }
            } 
            // 情况4：既不是前3页也不是后3页，显示当前页前后各2页
            else {
                for (var i=this.page-2; i<this.page+3; i++){
                    nums.push(i);
                }
            }
            return nums;
        }
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处进行初始化操作，如获取URL参数、加载商品列表、购物车数据等
     */
    mounted: function(){
        // 从Cookie中获取用户名
    	this.username = getCookie('username');

        // 从URL参数中获取商品类别ID
        this.cat = this.get_query_string('cat');

        // 获取商品列表数据
        this.get_skus();

        // 获取购物车数据
        this.get_cart();

        // 获取热销商品数据
        this.get_hot_goods();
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
                    console.log(error);
                })
        },
        
        /**
         * 获取URL路径中的查询参数
         * @param {string} name - 要获取的参数名称
         * @returns {string|null} 返回解码后的参数值，如果不存在则返回null
         * @example
         * // 对于URL: http://example.com/list.html?cat=115
         * // get_query_string('cat') 将返回 '115'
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
         * 请求商品列表数据
         * 根据类别ID、页码、每页数量、排序规则从后端获取商品数据
         * 同时获取面包屑导航所需的分类信息
         * 为每个商品生成详情页面URL
         */
        get_skus: function(){
            var url = this.host+'/list/'+this.cat+'/skus/'
            axios.get(url, {
                    params: {
                        page: this.page, // 当前页码
                        page_size: this.page_size, // 每页数量
                        ordering: this.ordering // 排序规则
                    },
                    responseType: 'json',
                    withCredentials:true // 携带cookie
                })
                .then(response => {
                    // 保存商品总数
                    this.count = response.data.count;
                    // 保存商品列表
                    this.skus = response.data.list;
                    
                    // 保存面包屑导航数据（三级分类名称）
                    this.cat1.name = response.data.breadcrumb.cat1;
                    this.cat2.name = response.data.breadcrumb.cat2;
                    this.cat3.name = response.data.breadcrumb.cat3;
                    
                    // 为每个商品生成详情页面URL
                    for(var i=0; i<this.skus.length; i++){
                        this.skus[i].url = '/goods/' + this.skus[i].id + ".html";
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        },
        
        /**
         * 点击页码按钮时的处理函数
         * 如果点击的页码与当前页不同，则更新页码并重新获取商品列表
         * @param {number} num - 要跳转的页码
         */
        on_page: function(num){
            if (num != this.page){
                this.page = num;
                this.get_skus(); // 重新获取该页的商品数据
            }
        },
        
        /**
         * 点击排序按钮时的处理函数
         * 如果点击的排序规则与当前不同，则重置页码为1并重新获取商品列表
         * @param {string} ordering - 排序规则（如'-create_time'、'price'等）
         */
        on_sort: function(ordering){
            if (ordering != this.ordering) {
                this.page = 1; // 切换排序时重置为第一页
                this.ordering = ordering;
                this.get_skus(); // 重新获取排序后的商品数据
            }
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
        
        /**
         * 获取热销商品数据
         * 根据当前商品类别从后端获取该类别下的热销商品列表
         * 为每个热销商品生成详情页面URL
         */
        get_hot_goods: function(){
            // 请求获取热销商品数据
            var url = this.host+'/hot/'+this.cat + '/'
            axios.get(url, {
                    responseType: 'json',
                    withCredentials: true // 携带cookie
                })
                .then(response => {
                     // 保存热销商品列表
                     this.hot_skus = response.data.hot_skus
                     
                     // 为每个热销商品生成详情页面URL
                     for(let i=0; i<this.hot_skus.length; i++){
                        this.hot_skus[i].url = '/goods/' + this.skus[i].id + ".html";
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        }
    }
});
