// pages/profile/profile.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FgiawmhCCL6hxmaeQxF4THPDiqt3XCVQt8wM0zhU9BMY7gQFBjU8BbATg/0';

// 在 Page 定义前读取深色模式状态，确保初始渲染就是正确的颜色
const initialDarkMode = wx.getStorageSync('darkMode') || false;

Page({
    data: {
        userInfo: {
            avatarUrl: defaultAvatarUrl,
            nickName: ''
        },
        hasUserInfo: false,
        isDarkMode: initialDarkMode,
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

    onLoad() {
        // 注册到全局页面列表
        const app = getApp();
        if (app.globalData.pageRegistry) {
            app.globalData.pageRegistry['profile'] = this;
        }

        // 检查本地是否有缓存的用户信息
        const user = wx.getStorageSync('user_info');
        if (user && user.nickName) {
            this.setData({
                userInfo: user,
                hasUserInfo: true
            });
        }
    },

    onUnload() {
        const app = getApp();
        if (app.globalData.pageRegistry) {
            delete app.globalData.pageRegistry['profile'];
        }
    },

    onShow() {
        // Load Dark Mode state from storage
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);
    },

    /**
     * 用户选择头像
     */
    onChooseAvatar(e) {
        const { avatarUrl } = e.detail;
        this.setData({
            'userInfo.avatarUrl': avatarUrl // 临时路径
        });
    },

    /**
     * 用户输入/选择昵称
     */
    onInputChange(e) {
        const nickName = e.detail.value;
        this.setData({
            'userInfo.nickName': nickName
        });
    },

    /**
     * 保存数据到云数据库
     */
    async saveToCloud() {
        const { avatarUrl, nickName } = this.data.userInfo;

        if (!nickName) {
            wx.showToast({ title: '请输入昵称', icon: 'none' });
            return;
        }

        wx.showLoading({ title: '登录中...' });

        try {
            let finalAvatarUrl = avatarUrl;

            // A. 如果是临时路径，先上传文件到云存储
            if (avatarUrl.includes('tmp') || avatarUrl.includes('wxfile')) {
                const cloudPath = `avatars/${Date.now()}-${Math.floor(Math.random() * 1000)}.png`;
                const res = await wx.cloud.uploadFile({
                    cloudPath: cloudPath,
                    filePath: avatarUrl,
                });
                finalAvatarUrl = res.fileID; // 获取云文件ID
                console.log('头像上传成功:', finalAvatarUrl);
            }

            // B. 获取数据库引用
            const db = wx.cloud.database();

            // C. 存入/更新数据库 (以 openid 为索引，云开发自动识别 openid)
            const userCheck = await db.collection('users').where({
                _openid: '{openid}' // 云开发会自动填充当前用户 openid
            }).get();

            if (userCheck.data.length > 0) {
                // 更新
                await db.collection('users').doc(userCheck.data[0]._id).update({
                    data: {
                        avatarUrl: finalAvatarUrl,
                        nickName: nickName,
                        updateTime: new Date()
                    }
                });
                console.log('用户信息更新成功');
            } else {
                // 新增
                await db.collection('users').add({
                    data: {
                        avatarUrl: finalAvatarUrl,
                        nickName: nickName,
                        createTime: new Date()
                    }
                });
                console.log('用户信息创建成功');
            }

            // D. 更新本地状态
            const finalUser = { avatarUrl: finalAvatarUrl, nickName };
            wx.setStorageSync('user_info', finalUser);

            this.setData({
                userInfo: finalUser,
                hasUserInfo: true
            });

            wx.hideLoading();
            wx.showToast({ title: '登录成功', icon: 'success' });

        } catch (err) {
            console.error('登录失败:', err);
            wx.hideLoading();
            wx.showToast({
                title: err.errMsg || '登录失败，请重试',
                icon: 'none'
            });
        }
    },

    onMenuTap(e) {
        const item = e.currentTarget.dataset.item;
        if (item.id === 'logout') {
            this.logout();
        } else if (item.id === 'darkmode') {
            // Toggle Dark Mode
            const newMode = !this.data.isDarkMode;

            // 1. 保存状态
            wx.setStorageSync('darkMode', newMode);

            // 2. 更新全局所有已注册的页面
            const app = getApp();
            if (app.globalData.pageRegistry) {
                Object.values(app.globalData.pageRegistry).forEach(page => {
                    if (page) {
                        page.setData({ isDarkMode: newMode });
                        if (typeof page.applyTheme === 'function') {
                            page.applyTheme(newMode);
                        }
                    }
                });
            }

            wx.showToast({
                title: newMode ? '深色模式已开启' : '浅色模式已开启',
                icon: 'none'
            });
        } else if (item.id === 'history') {
            // 导航到历史数据页面
            wx.navigateTo({
                url: '/pages/history/history'
            });
        } else if (item.id === 'feedback') {
            // 导航到用户反馈页面
            wx.navigateTo({
                url: '/pages/feedback/feedback'
            });
        } else {
            // Navigate or show placeholder
            wx.showToast({
                title: `点击了 ${item.text}`,
                icon: 'none'
            });
        }
    },

    /**
     * 退出登录
     */
    logout() {
        wx.showModal({
            title: '退出登录',
            content: '确定要退出当前账号吗？',
            confirmText: '退出',
            cancelText: '取消',
            confirmColor: '#FF3B30',
            success: (res) => {
                if (res.confirm) {
                    wx.removeStorageSync('user_info');
                    this.setData({
                        userInfo: {
                            avatarUrl: defaultAvatarUrl,
                            nickName: ''
                        },
                        hasUserInfo: false
                    });
                    wx.showToast({ title: '已退出登录', icon: 'none' });
                }
            }
        });
    },

    applyTheme(isDark) {
        // 1. 设置导航栏颜色
        wx.setNavigationBarColor({
            frontColor: isDark ? '#ffffff' : '#000000',
            backgroundColor: isDark ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });

        // 2. 设置页面背景色
        wx.setBackgroundColor({
            backgroundColor: isDark ? '#000000' : '#FFFFFF',
            backgroundColorTop: isDark ? '#000000' : '#FFFFFF',
            backgroundColorBottom: isDark ? '#000000' : '#FFFFFF'
        });

        // 3. 设置 TabBar 样式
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
    }
});
