/**
 * 商品搜索页面Vue实例模块
 * 负责商品搜索结果的分页展示功能
 * 包括关键词搜索、结果分页、购物车数据展示等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    delimiters: ['[[', ']]'], // 修改Vue模板插值符号，防止与Django后端冲突
    data: {
        host: host, // API服务器地址，从host.js引入
        username: sessionStorage.username || localStorage.username, // 用户名，从sessionStorage或localStorage获取
        user_id: sessionStorage.user_id || localStorage.user_id, // 用户ID
        token: sessionStorage.token || localStorage.token, // 用户令牌
        
        page: 1, // 当前页码，默认为第1页
        page_size: 6, // 每页显示的商品数量
        count: 0,  // 搜索结果总数量
        skus: [], // 搜索结果商品列表数组
        query: '',  // 搜索关键词，从URL参数中获取
        cart_total_count: 0, // 购物车商品总数量
        cart: [], // 购物车数据列表
        searchkey:'' // 搜索关键字（备用字段）
    },
    
    /**
     * Vue计算属性
     * 根据当前数据自动计算分页相关的值
     */
    computed: {
        /**
         * 计算总页数
         * 使用Math.ceil向上取整，确保有余数时也能正确计算页数
         * @returns {number} 返回总页数
         */
        total_page: function(){  
            return Math.ceil(this.count/this.page_size);
        },
        
        /**
         * 计算下一页页码
         * @returns {number} 如果有下一页返回下一页页码，否则返回0
         */
        next: function(){  
            if (this.page >= this.total_page) {
                return 0; // 已经是最后一页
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
                return 0; // 已经是第一页
            } else {
                return this.page - 1;
            }
        },
        
        /**
         * 计算页码显示数组
         * 智能计算需要显示的页码按钮，最多显示5个页码
         * 规则：
         * 1. 如果总页数<=5，显示所有页码
         * 2. 如果当前页是前3页，显示1-3页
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
            // 情况2：当前页是前3页，显示1-3页
            else if (this.page <= 3) {
                nums = [1, 2, 3];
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
     * 在此处获取搜索关键词并加载搜索结果
     */
    mounted: function(){
        // 从URL参数中获取搜索关键词
        this.query = this.get_query_string('q');
        
        // 获取搜索结果
        this.get_search_result();
        
        // 获取购物车数据
        this.get_cart();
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
         * 获取URL路径中的查询参数
         * @param {string} name - 要获取的参数名称
         * @returns {string|null} 返回解码后的参数值，如果不存在则返回null
         * @example
         * // 对于URL: http://example.com/search.html?q=手机
         * // get_query_string('q') 将返回 '手机'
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
         * 请求搜索结果
         * 根据搜索关键词、页码、每页数量从后端获取搜索结果
         * 为每个商品生成详情页面URL
         * 统计搜索结果的总数量
         */
        get_search_result: function(){
            // var url = this.host+'/skus/search/'
            var url = this.host+'/search/'
            
            // 发送GET请求获取搜索结果
            axios.get(url, {
                    params: {
                        q: this.query, // 搜索关键词
                        page: this.page, // 当前页码
                        page_size: this.page_size, // 每页数量
                    },
                    responseType: 'json',
                    withCredentials:true, // 携带cookie
                })
                .then(response => {
                    // 清空之前的搜索结果
                    this.skus = [];
                    
                    // this.count = response.data.count;
                    this.count = 0
                    
                    // 处理搜索结果
                    var results = response.data;
                    for(var i=0; i< results.length; i++){
                        var sku = results[i];
                        // 为每个商品生成详情页面URL
                        sku.url = '/goods/' + sku.id + ".html";
                        
                        // 保存搜索关键字
                        this.searchkey = sku.searchkey
                        
                        // 将商品添加到结果列表
                        this.skus.push(sku);
                        
                        // 更新每页数量
                        this.page_size = sku.page_size;
                        
                        // 累加商品总数
                        this.count += sku.count
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息
                    console.log(error);
                })
        },
        
        /**
         * 点击页码按钮时的处理函数
         * 如果点击的页码与当前页不同且不超过总页数，则更新页码并重新获取搜索结果
         * @param {number} num - 要跳转的页码
         */
        on_page: function(num){
            if (num != this.page && num <= this.page_size){
                this.page = num;
                this.get_search_result(); // 重新获取该页的搜索结果
            }
        },
        
        /**
         * 获取购物车数据
         * TODO: 该方法目前为空，需要实现具体逻辑
         */
        get_cart: function(){
            // 待实现
        }
    }
});
