# 本地图片资源清单

本文件夹用于存放替代远程图片的本地图片资源。

## 图片需求列表

### 一、首页广告图（adv）
1. `adv_meishi.png` - 超市美食家广告图（1F楼层右侧广告）

### 二、商品分类Banner图（goods_banner）
1. `banner_mobile.png` - 手机通讯分类Banner图（1F 手机通讯）
2. `banner_digital.png` - 电脑数码分类Banner图（2F 电脑数码）
3. `banner_home.png` - 家用电器分类Banner图（3F 家用电器）

### 三、1F 手机通讯 - 时尚新品（10个商品）
1. `mobile_360_n6pro.png` - 360手机 N6 Pro 全网通
2. `mobile_iphone_x.png` - iPhone X
3. `mobile_rongyao_7a.png` - 荣耀 畅玩7A 全网通 极光蓝
4. `mobile_meilan_s6.png` - 魅蓝 S6 全网通
5. `mobile_hongmi_5plus.png` - 红米5Plus 全网通 浅蓝
6. `mobile_oppo_a1.png` - OPPO A1 全网通 深海蓝
7. `mobile_huawei_nova3e.png` - 华为 nova3e 全网通 幻夜黑
8. `mobile_oppo_r15.png` - OPPO R15 全网通 梦镜红
9. `mobile_rongyao_v10.png` - 荣耀V10 全网通 标配版 沙滩金
10. `mobile_vivo_x21.png` - vivo X21 异形全面屏 全网通

### 四、1F 手机通讯 - 畅想低价（10个商品）
1. `mobile_huawei_p10.png` - 华为P10 全网通
2. `mobile_xiaomi_hongmi5.png` - 小米 红米5 全网通版
3. `mobile_meilan_note6.png` - 魅蓝 Note6 全网通公开版
4. `mobile_hongmi_5plus_2.png` - 红米5Plus 全网通
5. `mobile_rongyao_9qingchun.png` - 荣耀9青春版 标配版
6. `mobile_huawei_changxiang8.png` - 华为 畅享8 全网通
7. `mobile_rongyao_7x.png` - 荣耀 畅玩7X 尊享版
8. `mobile_huawei_nova3e_2.png` - 华为 nova3e 全网通 幻夜黑（重复）
9. `mobile_meizu_pro7.png` - 魅族 PRO 7 Plus 全网通
10. `mobile_samsung_s8.png` - 三星 S8 Plus 全网通

### 五、1F 手机通讯 - 手机配件（9个商品）
1. `accessory_datacable.png` - Aogress一体双用数据线DC-28金
2. `accessory_glassfilm.png` - 黑客iPhone X 钢化膜
3. `accessory_3dfilm.png` - 黑客 3D曲面 全屏钢化膜
4. `accessory_sdcard64g.png` - 三星（SAMSUNG）存储卡 64G
5. `accessory_typec_cable.png` - 浦诺菲(pivoful) PUC-15 Type-C 数据线
6. `accessory_powerbank.png` - 好格(Aogress) A-100E移动电源
7. `accessory_sdcard.png` - 卡士奇 存储卡
8. `accessory_bluetooth.png` - 捷波朗(Jabra)OTE23 运动蓝牙耳机
9. `accessory_charger.png` - besiterBST-0109FO强尼思

### 六、2F 电脑数码 - 加价换购（9个商品）
1. `digital_ipad.png` - Apple iPad 平板电脑 2018款
2. `digital_asus_game.png` - 华硕飞行堡垒五代游戏本
3. `digital_thinkpad.png` - ThinkPad T480
4. `digital_asus_game2.png` - 华硕飞行堡垒五代游戏本（2）
5. `digital_wifi.png` - 艾比格特 无线移动WIFI
6. `digital_watch.png` - 360 巴迪龙儿童手表
7. `digital_ar.png` - Lenovo 星球大战 绝地挑战 AR眼镜
8. `digital_vr.png` - HTC VR眼镜
9. （第9个待确认）

### 七、商品详情页主图（goods\1.html ~ goods\16.html）
1. `goods_detail_01.png` - 商品详情页主图1
2. `goods_detail_02.png` - 商品详情页主图2
3. `goods_detail_03.png` - 商品详情页主图3
4. `goods_detail_04.png` - 商品详情页主图4
5. `goods_detail_05.png` - 商品详情页主图5
6. `goods_detail_06.png` - 商品详情页主图6
7. `goods_detail_07.png` - 商品详情页主图7
8. `goods_detail_08.png` - 商品详情页主图8
9. `goods_detail_09.png` - 商品详情页主图9
10. `goods_detail_10.png` - 商品详情页主图10
11. `goods_detail_11.png` - 商品详情页主图11
12. `goods_detail_12.png` - 商品详情页主图12
13. `goods_detail_13.png` - 商品详情页主图13
14. `goods_detail_14.png` - 商品详情页主图14
15. `goods_detail_15.png` - 商品详情页主图15
16. `goods_detail_16.png` - 商品详情页主图16

## 图片规格建议

- **广告图和Banner图**：宽度建议 210px - 240px，高度根据实际需要
- **商品图片**：建议尺寸 130x130px 或 140x140px，正方形
- **格式**：PNG 或 JPG 均可
- **文件大小**：尽量控制在 50KB 以内，以保证页面加载速度

## 使用说明

将准备好的图片放入此文件夹后，项目中的HTML文件将引用这些本地图片，
格式为：`images/local_images/图片文件名`
