/**
 * 基础Vue实例模块
 * 用于管理页面头部公共区域的用户状态显示
 * 控制登录/注册按钮或用户名的展示
 */

/**
 * 创建Vue实例，绑定到页面头部容器
 * 负责显示用户登录状态和用户名信息
 */
var vm = new Vue({
    el: '.header_con', // 绑定到class为header_con的DOM元素
    data: {
        username: '', // 用户名，从cookie中获取
    },
    mounted(){
        // Vue实例挂载完成后执行的钩子函数
        // 可以在此处初始化数据，如从cookie中读取用户名
    }
});

// ==================== 以下为旧版本代码（已注释）====================
// 使用jQuery实现的旧版本用户名显示逻辑
// $(function () {
//     // 设置状态保持的用户名
//     set_username();
// });
//
// /**
//  * 设置并显示用户登录状态
//  * 根据cookie中是否存在username来决定显示登录/注册还是用户名/退出
//  */
// function set_username() {
// 	// 读取用户状态保持信息
// 	var username = getCookie('username');
// 	var $username;
// 	if (username) {
// 		// 用户已登录，显示用户名和退出链接
// 		$username =
// 			"欢迎您：<em>"+ username +"</em>\n" +
//             "\t\t\t\t\t<span>|</span>\n" +
//             "\t\t\t\t\t<a href='/logout/'>退出</a>";
//
// 		$('.login_btn').append($username);
// 	} else {
// 		// 用户未登录，显示登录和注册链接
// 		$username = "<a href='/login/'>登录</a>\n" +
//             "\t\t\t\t\t<span>|</span>\n" +
//             "\t\t\t\t\t<a href='/register/'>注册</a>";
// 		$('.login_btn').append($username);
// 	}
// }
