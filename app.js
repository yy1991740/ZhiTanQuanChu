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
        characteristicId: ''
    },

    onLaunch() {
        console.log('甲醛检测仪小程序启动');

        // 检查蓝牙适配器状态
        wx.getSystemInfo({
            success: (res) => {
                console.log('设备信息:', res);
            }
        });
    },

    onShow() {
        console.log('App Show');
    },

    onHide() {
        console.log('App Hide');
    }
});
