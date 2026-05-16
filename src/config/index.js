const config = {
  development: {
    baseUrl: 'http://localhost:3000/api',
    timeout: 10000
  },
  production: {
    baseUrl: 'http://your-server:3000/api',
    timeout: 10000
  }
}

const env = process.env.NODE_ENV || 'development'

export default config[env]