
module.exports = {
  testDir: './e2e',

  workers: 1,

  use: {
    baseURL: 'http://localhost:3000'
  },

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: false,
    timeout: 30000
  }
};
