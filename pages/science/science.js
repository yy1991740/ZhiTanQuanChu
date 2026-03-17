// pages/science/science.js
const { articles } = require('../../data/articles.js');

// 在 Page 定义前读取深色模式状态，确保初始渲染就是正确的颜色
const initialDarkMode = wx.getStorageSync('darkMode') || false;

Page({
    data: {
        articles: articles,

        // 深色模式 - 使用预读取的值
        isDarkMode: initialDarkMode
    },

    onLoad() {
        // 注册到全局页面列表
        const app = getApp();
        if (app.globalData.pageRegistry) {
            app.globalData.pageRegistry['science'] = this;
        }

        // 预先读取深色模式状态，避免闪白
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
    },

    onUnload() {
        // 注销页面实例
        const app = getApp();
        if (app.globalData.pageRegistry) {
            delete app.globalData.pageRegistry['science'];
        }
    },

    onShow() {
        // 检测深色模式状态
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        this.applyTheme(darkMode);
    },

    applyTheme(isDark) {
        wx.setNavigationBarColor({
            frontColor: isDark ? '#ffffff' : '#000000',
            backgroundColor: isDark ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });
        // 设置页面背景色
        wx.setBackgroundColor({
            backgroundColor: isDark ? '#000000' : '#F9FAFB',
            backgroundColorTop: isDark ? '#000000' : '#F9FAFB',
            backgroundColorBottom: isDark ? '#000000' : '#F9FAFB'
        });
        // 设置 TabBar 样式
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

    /**
     * 点击文章
     */
    onArticleTap(e) {
        const id = e.currentTarget.dataset.id;
        wx.navigateTo({
          url: `/pages/article_detail/article_detail?id=${id}`,
        });
    },

    /**
     * 下拉刷新
     */
    onPullDownRefresh() {
        setTimeout(() => {
            wx.showToast({
                title: '已是最新内容',
                icon: 'success'
            });
            wx.stopPullDownRefresh();
        }, 1000);
    }
});
