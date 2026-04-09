/**
 * 通用工具函数模块
 * 提供项目中常用的辅助函数，包括Cookie操作、URL参数解析、UUID生成等
 */

/**
 * 获取指定名称的Cookie值
 * @param {string} name - Cookie的名称
 * @returns {string|undefined} 返回Cookie的值，如果不存在则返回undefined
 * @example
 * // 获取用户名为'username'的cookie值
 * var username = getCookie('username');
 */
function getCookie(name) {
    // 使用正则表达式匹配cookie字符串中的指定名称
    // \b 表示单词边界，确保精确匹配
    // ([^;]*) 捕获分号前的所有字符作为cookie值
    var r = document.cookie.match("\\b" + name + "=([^;]*)\\b");
    return r ? r[1] : undefined;
}

/**
 * 从URL地址栏中提取查询字符串参数的值
 * @param {string} name - 要获取的参数名称
 * @returns {string|null} 返回解码后的参数值，如果不存在则返回null
 * @example
 * // 对于URL: http://example.com?next=/index.html
 * // get_query_string('next') 将返回 '/index.html'
 */
function get_query_string(name) {
    // 构建正则表达式匹配URL参数
    // (^|&) 匹配开头或&符号
    // ([^&]*) 捕获参数值（不包含&）
    // (&|$) 匹配&符号或结尾
    var reg = new RegExp('(^|&)' + name + '=([^&]*)(&|$)', 'i');
    // window.location.search 获取URL中?后面的部分
    // substr(1) 去掉开头的?
    var r = window.location.search.substr(1).match(reg);
    if (r != null) {
        // decodeURI 对URI编码的字符串进行解码
        return decodeURI(r[2]);
    }
    return null;
}

/**
 * 生成全局唯一标识符（UUID）
 * 基于时间戳和随机数生成符合RFC4122标准的v4版本UUID
 * 格式：xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
 * @returns {string} 返回生成的UUID字符串
 * @example
 * // 生成结果类似: '550e8400-e29b-41d4-a716-446655440000'
 * var id = generateUUID();
 */
function generateUUID() {
    // 获取当前时间戳
    var d = new Date().getTime();
    // 如果浏览器支持高精度计时器，使用performance.now()提高精度
    if(window.performance && typeof window.performance.now === "function"){
        d += performance.now(); //use high-precision timer if available
    }
    // UUID模板，其中x和y会被替换为随机十六进制字符
    // 4xxx 表示UUID版本4
    // y的位置会被替换为8、9、a或b中的一个
    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        // 生成0-15的随机数
        var r = (d + Math.random()*16)%16 | 0;
        d = Math.floor(d/16);
        // x位置直接使用随机数，y位置需要特殊处理以符合UUID规范
        return (c=='x' ? r : (r&0x3|0x8)).toString(16);
    });
    return uuid;
}

