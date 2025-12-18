// pages/profile/profile.js
Page({
    data: {
        userInfo: null,
        isLoggedIn: false,
        isDarkMode: false,
        hasUserInfo: false,
        menuList: [
            {
                id: 'history',
                icon: 'history',
                text: '历史数据',
                showArrow: true
            },
            {
                id: 'feedback',
                icon: 'feedback',
                text: '用户反馈',
                showArrow: true
            },
            {
                id: 'darkmode',
                icon: 'darkmode',
                text: '深色模式',
                showArrow: false,
                isSwitch: true
            },
            {
                id: 'logout',
                icon: 'logout',
                text: '退出登录',
                showArrow: false,
                isLogout: true
            }
        ]
    },

    onShow() {
        // Load Dark Mode state from storage
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);
    },

    onMenuTap(e) {
        const item = e.currentTarget.dataset.item;
        if (item.id === 'logout') {
            wx.showModal({
                title: '退出登录',
                content: '确定要退出当前账号吗？',
                confirmText: '退出',
                cancelText: '取消',
                confirmColor: '#FF3B30',
                success: (res) => {
                    if (res.confirm) {
                        this.setData({
                            isLoggedIn: false,
                            userInfo: null
                        });
                        wx.showToast({ title: '已退出登录', icon: 'none' });
                    }
                }
            });
        } else if (item.id === 'darkmode') {
            // Toggle Dark Mode
            const newMode = !this.data.isDarkMode;
            this.setData({ isDarkMode: newMode });
            wx.setStorageSync('darkMode', newMode);
            this.applyTheme(newMode);
            wx.showToast({
                title: newMode ? '深色模式已开启' : '浅色模式已开启',
                icon: 'none'
            });
        } else {
            // Navigate or show placeholder
            wx.showToast({
                title: `点击了 ${item.text}`,
                icon: 'none'
            });
        }
    },

    applyTheme(isDark) {
        // 1. 设置导航栏颜色
        wx.setNavigationBarColor({
            frontColor: isDark ? '#ffffff' : '#000000',
            backgroundColor: isDark ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });

        // 2. 设置页面背景色 (解决按钮白色缝隙)
        wx.setBackgroundColor({
            backgroundColor: isDark ? '#000000' : '#FFFFFF',
            backgroundColorTop: isDark ? '#000000' : '#FFFFFF',
            backgroundColorBottom: isDark ? '#000000' : '#FFFFFF'
        });

        // 3. 设置 TabBar 样式 (解决底部白色问题)
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            // Custom TabBar logic if existed
        } else {
            wx.setTabBarStyle({
                backgroundColor: isDark ? '#000000' : '#FFFFFF',
                color: isDark ? '#8E8E93' : '#999999',
                selectedColor: isDark ? '#FFFFFF' : '#1D1D1F',
                borderStyle: 'black'
            });
        }
    },

    login() {
        wx.getUserProfile({
            desc: '获取您的头像和昵称以登录',
            success: (res) => {
                this.setData({
                    userInfo: res.userInfo,
                    isLoggedIn: true
                });
                wx.showToast({ title: '欢迎回来!', icon: 'success' });
            },
            fail: (err) => {
                console.error("Login failed", err);
                wx.showToast({ title: '登录失败', icon: 'none' });
            }
        });
    }
});
