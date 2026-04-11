/**
 * 商品详情页面Vue实例模块
 * 负责商品详情页的数据展示和交互功能
 * 包括商品信息展示、数量选择、加入购物车、浏览历史记录、热销商品、商品评价等功能
 */

var vm = new Vue({
    el: '#app', // 绑定到id为app的DOM元素
    delimiters: ['[[', ']]'], // 修改Vue模板插值符号，防止与Django后端冲突
    data: {
        host, // API服务器地址，从host.js引入
        username: sessionStorage.username || localStorage.username, // 用户名，从sessionStorage或localStorage获取
        token: sessionStorage.token || localStorage.token, // 用户令牌，用于身份验证
        
        // 标签页显示控制对象
        tab_content: {
            detail: true,   // 商品详情标签
            pack: false,    // 包装清单标签
            comment: false, // 商品评价标签
            service: false  // 售后服务标签
        },
        
        sku_id: '', // 当前商品的SKU ID，从URL路径中提取
        sku_count: 1, // 用户选择的购买数量，默认为1
        sku_price: price, // 商品单价，从后端模板传入
        cart_total_count: 0, // 购物车商品总数量
        carts: [], // 购物车数据列表
        hots: [], // 热销商品列表
        cat: cat, // 商品类别ID，从后端模板传入
        comments: [], // 商品评价信息列表
        
        // 评分样式类映射表，根据评分数字返回对应的CSS类名
        score_classes: {
            1: 'stars_one',   // 1星评分样式
            2: 'stars_two',   // 2星评分样式
            3: 'stars_three', // 3星评分样式
            4: 'stars_four',  // 4星评分样式
            5: 'stars_five',  // 5星评分样式
        }
    },
    
    /**
     * Vue计算属性
     * 根据sku_price和sku_count自动计算商品总金额
     */
    computed: {
        /**
         * 计算选中商品的总金额
         * @returns {string} 返回格式化后的金额字符串（单价 × 数量，保留两位小数）
         */
        sku_amount: function(){
            return (this.sku_price * this.sku_count).toFixed(2);
        }
    },
    
    /**
     * Vue实例挂载完成后执行的生命周期钩子
     * 在此处进行初始化操作，如获取SKU ID、记录浏览历史、加载购物车数据等
     */
    mounted: function(){
        // 从URL路径中提取商品SKU ID
        this.get_sku_id();

        // 向后端发送POST请求，添加用户浏览历史记录
        axios.post(this.host+'/browse_histories/', {
            sku_id: this.sku_id
        },{
                responseType: 'json',
                withCredentials:true, // 携带cookie进行身份验证
            })
            .then(response=>{
                console.log(response)
            })
            .catch(error=>{
                console.log(error)
            })

        // 获取购物车数据
        this.get_cart();
        // 获取热销商品数据
        this.get_hot_goods();
        // 获取商品评价信息
        this.get_comments();
        // 记录商品详情页访问量
        this.detail_visit();
    },
    
    methods: {
        /**
         * 新增记录商品详情的访问量
         * 向后端发送POST请求，统计商品被查看的次数
         * 用于热门商品排行等数据分析
         */
        detail_visit(){
            if (this.sku_id) {
                var url = this.host + '/detail/visit/' + this.cat + '/';
                axios.post(url, {}, {
                    responseType: 'json',
                    withCredentials:true, // 携带cookie
                })
                    .then(response => {
                        console.log(response.data);
                    })
                    .catch(error => {
                        console.log(error.response);
                    });
            }
        },
        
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
         * 控制页面标签页展示
         * 点击不同的标签（详情、包装、评价、服务）时切换显示内容
         * @param {string} name - 要显示的标签名称（detail/pack/comment/service）
         */
        on_tab_content: function(name){
            // 先将所有标签设置为隐藏
            this.tab_content = {
                detail: false,
                pack: false,
                comment: false,
                service: false
            };
            // 再将要显示的标签设置为显示
            this.tab_content[name] = true;
        },
        
        /**
         * 从URL路径中提取商品SKU ID
         * 使用正则表达式匹配URL格式：/goods/{sku_id}.html
         * 例如：/goods/1.html 将提取出 sku_id = '1'
         */
        get_sku_id: function(){
            // 兼容多种访问方式：
            // 1) /goods/2.html
            // 2) /front_end_pc/goods/2.html
            // 3) 其他包含 “数字.html” 的路径
            var pathname = document.location.pathname || '';
            var match = pathname.match(/\/(\d+)\.html$/);
            if (match && match[1]) {
                this.sku_id = match[1];
                return;
            }

            // 如果仍然无法识别SKU，给出明确提示，避免后续请求静默失败
            console.log('DetailPage.get_sku_id >>> 无法从URL解析商品ID, pathname=' + pathname);
            this.sku_id = '';
        },
        
        /**
         * 减少商品购买数量
         * 点击减号按钮时触发，最少减少到1件
         */
        on_minus: function(){
            if (this.sku_count > 1) {
                this.sku_count--;
            }
        },
        
        /**
         * 增加商品购买数量
         * 点击加号按钮时触发，最多增加到20件
         */
        on_addition: function(){
            if (this.sku_count < 20) {
                this.sku_count++;
            }
        },
        
        /**
         * 添加商品到购物车
         * 向后端发送POST请求，将当前商品添加到购物车
         * 添加成功后更新购物车总数量并提示用户
         */
        add_cart: function(){
            if (!this.sku_id) {
                alert('未识别到商品ID，无法加入购物车');
                return;
            }
            var url = this.host + '/carts/'
            axios.post(url, {
                    sku_id: parseInt(this.sku_id), // SKU ID需要转换为整数
                    count: this.sku_count // 购买数量
                }, {
                    responseType: 'json',
                    withCredentials: true // 携带cookie进行身份验证
                })
                .then(response => {
                    // 后端业务码校验，避免接口异常时误提示成功
                    if (response.data && response.data.code === 0) {
                        alert('添加购物车成功');
                        // 当前后端不返回count时，采用已选数量兜底累加
                        var addedCount = Number(this.sku_count) || 1;
                        this.cart_total_count += addedCount;
                    } else {
                        alert((response.data && response.data.errmsg) || '添加购物车失败');
                    }
                })
                .catch(error => {
                    // 请求失败时打印错误信息并反馈到界面
                    console.log('DetailPage.add_cart >>> 请求失败', error);
                    alert('添加购物车失败，请检查后端服务是否启动');
                })
        },
        
        /**
         * 获取购物车数据
         * 从后端API获取当前用户的购物车商品信息
         * 对商品名称进行长度处理（超过25个字符截断并添加省略号）
         * 计算购物车商品总数量
         */
       get_cart(){
        // 当前后端仅提供 /carts/，这里统一改为标准购物车查询接口
        let url = this.host + '/carts/';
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
         * 根据商品类别获取该类别下的热销商品列表
         * TODO: 该方法目前为空，需要实现具体逻辑
         */
        get_hot_goods: function(){
            // 待实现
        },
        
        /**
         * 获取商品评价信息
         * 从后端获取当前商品的用户评价列表
         * TODO: 该方法目前为空，需要实现具体逻辑
         */
        get_comments: function(){
            // 待实现
        }
    }
});
