// pages/science/science.js
Page({
    data: {
        articles: [
            {
                id: 1,
                title: '甲醛的主要来源',
                summary: '了解室内甲醛的主要来源，包括装修材料、家具、纺织品等，以及它们如何在日常生活中释放甲醛。',
                iconId: 'home',
                date: '2025-12-15'
            },
            {
                id: 2,
                title: '甲醛对健康的危害',
                summary: '甲醛是一类致癌物质，长期接触可能导致呼吸系统疾病、皮肤过敏、白血病等严重健康问题。',
                iconId: 'warning',
                date: '2025-12-14'
            },
            {
                id: 3,
                title: '国家甲醛安全标准',
                summary: '根据 GB/T 18883-2022 标准，室内甲醛浓度应≤0.08 mg/m³。了解各国标准差异和检测方法。',
                iconId: 'document',
                date: '2025-12-13'
            },
            {
                id: 4,
                title: '如何有效去除甲醛',
                summary: '通风换气、活性炭吸附、光触媒分解、植物净化等方法的原理、效果对比和使用技巧。',
                iconId: 'leaf',
                date: '2025-12-12'
            },
            {
                id: 5,
                title: '新房装修后多久可入住',
                summary: '装修后甲醛释放周期可达3-15年，但浓度会逐渐降低。科学评估入住时机的方法和注意事项。',
                iconId: 'house',
                date: '2025-12-11'
            },
            {
                id: 6,
                title: '儿童房甲醛防护指南',
                summary: '儿童对甲醛更敏感，免疫力较弱。了解如何选择环保材料，打造安全的儿童成长环境。',
                iconId: 'child',
                date: '2025-12-10'
            },
            {
                id: 7,
                title: '甲醛检测方法对比',
                summary: '自测盒、手持检测仪、专业 CMA 检测的优缺点、精准度和费用对比，帮助您选择合适的检测方式。',
                iconId: 'lab',
                date: '2025-12-09'
            },
            {
                id: 8,
                title: '板材环保等级解读',
                summary: 'E0、E1、ENF 等环保等级的含义、甲醛释放限值和选购建议，助您选择真正环保的家具板材。',
                iconId: 'chart',
                date: '2025-12-08'
            }
        ],

        // 深色模式
        isDarkMode: false
    },

    onShow() {
        // 检测深色模式状态
        const darkMode = wx.getStorageSync('darkMode') || false;
        this.setData({ isDarkMode: darkMode });
        wx.setNavigationBarColor({
            frontColor: darkMode ? '#ffffff' : '#000000',
            backgroundColor: darkMode ? '#000000' : '#ffffff',
            animation: { duration: 200, timingFunc: 'easeIn' }
        });
        // 设置页面背景色
        wx.setBackgroundColor({
            backgroundColor: darkMode ? '#000000' : '#F9FAFB',
            backgroundColorTop: darkMode ? '#000000' : '#F9FAFB',
            backgroundColorBottom: darkMode ? '#000000' : '#F9FAFB'
        });
        // 设置 TabBar 样式
        if (typeof this.getTabBar === 'function' && this.getTabBar()) {
            // Custom TabBar logic if existed
        } else {
            wx.setTabBarStyle({
                backgroundColor: darkMode ? '#000000' : '#FFFFFF',
                color: darkMode ? '#8E8E93' : '#999999',
                selectedColor: darkMode ? '#FFFFFF' : '#1D1D1F',
                borderStyle: 'black'
            });
        }
    },

    /**
     * 点击文章
     */
    onArticleTap(e) {
        const id = e.currentTarget.dataset.id;
        const article = this.data.articles.find(a => a.id === id);

        wx.showModal({
            title: article.title,
            content: '文章详情页功能开发中，敬请期待！',
            showCancel: false,
            confirmText: '知道了'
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
