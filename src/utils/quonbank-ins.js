import axios from 'axios'

const QuonBankClient = axios.create({
  baseURL: 'https://m.dnsn.com.tr/v1/quonbank'
})

QuonBankClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('apiToken-v2')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default QuonBankClient
