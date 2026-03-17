// pages/article_detail/article_detail.js
const { articles } = require('../../data/articles.js');

Page({
  data: {
    article: null,
    isDarkMode: false
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      const article = articles.find(a => a.id == id);
      if (article) {
        this.setData({ article });
        wx.setNavigationBarTitle({
          title: article.title
        });
      }
    }

    // Initialize dark mode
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
    wx.setBackgroundColor({
        backgroundColor: isDark ? '#000000' : '#FFFFFF',
        backgroundColorTop: isDark ? '#000000' : '#FFFFFF',
        backgroundColorBottom: isDark ? '#000000' : '#FFFFFF'
    });
  }
});
