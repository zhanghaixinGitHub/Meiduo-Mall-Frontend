/**
 * 美多商城前端静态服务器启动脚本
 * 使用Node.js的http模块创建一个简单的静态文件服务器
 * 用于在本地开发和调试前端页面
 * 
 * 使用方法:
 *   node start.js
 * 
 * 访问地址:
 *   http://127.0.0.1:8081
 */

// 引入Node.js核心模块
const http = require('http');  // HTTP服务器模块
const fs = require('fs');      // 文件系统模块，用于读取文件
const path = require('path');  // 路径处理模块，用于拼接文件路径

// 获取当前工作目录作为网站根目录
const root = process.cwd();

/**
 * MIME类型映射表
 * 根据文件扩展名设置对应的Content-Type响应头
 * 确保浏览器能正确解析不同类型的文件
 */
const types = {
    '.html': 'text/html; charset=utf-8',     // HTML文档
    '.css': 'text/css; charset=utf-8',       // CSS样式表
    '.js': 'application/javascript; charset=utf-8',  // JavaScript脚本
    '.json': 'application/json; charset=utf-8',      // JSON数据
    '.png': 'image/png',                     // PNG图片
    '.jpg': 'image/jpeg',                    // JPG图片
    '.jpeg': 'image/jpeg',                   // JPEG图片
    '.gif': 'image/gif',                     // GIF图片
    '.svg': 'image/svg+xml',                 // SVG矢量图
    '.ico': 'image/x-icon',                  // ICO图标
    '.webp': 'image/webp'                    // WebP图片
};

/**
 * 创建HTTP服务器
 * 监听请求并返回对应的静态文件
 */
const server = http.createServer((req, res) => {
    // 解码URL路径，去除查询参数
    // decodeURIComponent处理中文等特殊字符
    let p = decodeURIComponent((req.url || '/').split('?')[0]);
    
    // 如果访问根路径，默认返回index.html
    if (p === '/') {
        p = '/index.html';
    }
    
    // 拼接完整的文件路径
    const fp = path.join(root, p);
    
    /**
     * 安全检查：防止目录遍历攻击
     * 确保请求的文件路径在网站根目录内
     * 例如：防止通过 /../../etc/passwd 访问系统文件
     */
    if (!fp.startsWith(root)) {
        res.statusCode = 403;  // 设置HTTP状态码为403 Forbidden
        return res.end('Forbidden');  // 返回禁止访问提示
    }
    
    /**
     * 读取文件并返回给客户端
     * 使用异步方式读取文件，避免阻塞服务器
     */
    fs.readFile(fp, (err, data) => {
        if (err) {
            // 如果文件不存在或读取失败，返回404错误
            res.statusCode = 404;  // 设置HTTP状态码为404 Not Found
            return res.end('Not Found');  // 返回未找到提示
        }
        
        // 根据文件扩展名获取对应的Content-Type
        const contentType = types[path.extname(fp).toLowerCase()] || 'application/octet-stream';
        
        // 设置响应头的Content-Type
        res.setHeader('Content-Type', contentType);
        
        // 返回文件内容
        res.end(data);
    });
});

// 服务器配置
const PORT = 8081;      // 服务器端口号
const HOST = '127.0.0.1';  // 服务器主机地址（仅本地访问）

/**
 * 启动服务器并开始监听
 * 当服务器成功启动后，在控制台输出相关信息
 */
server.listen(PORT, HOST, () => {
    console.log('========================================');
    console.log('美多商城前端服务器已启动');
    console.log('========================================');
    console.log(`访问地址: http://${HOST}:${PORT}`);
    console.log('');
    console.log('常用页面:');
    console.log(`  - 首页: http://${HOST}:${PORT}/index.html`);
    console.log(`  - 登录: http://${HOST}:${PORT}/login.html`);
    console.log(`  - 注册: http://${HOST}:${PORT}/register.html`);
    console.log(`  - 商品列表: http://${HOST}:${PORT}/list.html`);
    console.log(`  - 购物车: http://${HOST}:${PORT}/cart.html`);
    console.log('========================================');
    console.log('按 Ctrl+C 停止服务器');
    console.log('========================================');
});
