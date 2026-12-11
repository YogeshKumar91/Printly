export default {
  server: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  },
  preview: {
    proxy: {
      '/api': 'http://localhost:3001'
    }
  }
};
