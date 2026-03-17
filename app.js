// app.js
App({
    globalData: {
        // 蓝牙连接状态
        bluetoothConnected: false,
        // 当前连接的设备ID
        deviceId: '',
        // 当前服务UUID
        serviceId: '',
        // 当前特征值UUID
        characteristicId: '',
        // 页面实例注册表，用于全局更新状态
        pageRegistry: {}
    },

    onLaunch() {
        console.log('甲醛检测仪小程序启动');

        // 初始化云开发
        if (!wx.cloud) {
            console.error('请使用 2.2.3 或以上的基础库以使用云能力');
        } else {
            wx.cloud.init({
                env: 'cloud1-5ghrbjfiffe56198', // 云开发环境ID
                traceUser: true,
            });
            console.log('云开发初始化成功');
        }

        // 检查蓝牙适配器状态
        wx.getSystemInfo({
            success: (res) => {
                console.log('设备信息:', res);
            }
        });
    },

    onShow() {
        console.log('App Show');

        // 在 App 显示时就设置导航栏颜色，减少页面切换时的闪烁
        const darkMode = wx.getStorageSync('darkMode') || false;
        wx.setNavigationBarColor({
            frontColor: darkMode ? '#ffffff' : '#000000',
            backgroundColor: darkMode ? '#000000' : '#ffffff',
            animation: { duration: 0 } // 无动画，瞬间切换
        });
        wx.setTabBarStyle({
            backgroundColor: darkMode ? '#000000' : '#FFFFFF',
            color: darkMode ? '#8E8E93' : '#999999',
            selectedColor: darkMode ? '#FFFFFF' : '#1D1D1F',
            borderStyle: 'black'
        });
    },

    onHide() {
        console.log('App Hide');
    }
});
