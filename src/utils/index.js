import axios from 'axios'
import { useCookies } from 'react-cookie'
import { toast } from 'react-toastify'

export const APP_URL = process.env['NEXT_PUBLIC_APP_URL']
export const API_URL = process.env['NEXT_PUBLIC_API_URL']
export const BASE_URL = process.env['NEXT_PUBLIC_BASE_URL']

/**
 * @param controller
 * @returns {*}
 */
export const apiUrl = (controller) => API_URL + '/' + controller

export const ERROR_MESSAGES = {
  default: 'Bir hata oluştu!',
  login: 'Kullanıcı kodu veya şifre yanlış girilmiştir!',
  edit: 'Güncelleme başarısız!'
}

/**
 * @param apiController
 * @param method
 * @param errorCode
 * @returns {Promise<*>}
 */
export const $fetch = async (
  apiController,
  method = 'get',
  errorCode = 'default'
) => {
  try {
    const reqUri = apiUrl(apiController)
    const { data } = await axios[method](reqUri)

    return data
  } catch (error) {
    toast.error(ERROR_MESSAGES[errorCode])
    console.error(`An error occurred while fetching: ${error.message}`)
  }
}

/**
 * 
 * @param {*} ctx 
 * @param {boolean} mustLogin 
 * @returns 
 */
export const checkCookie = (ctx, mustLogin = true) => {
  return new Promise((resolve, reject) => {
    const { req, res } = ctx
    const { adminUser } = req.cookies

    const redirect = (location) => {
      res.setHeader('Location', location)
      res.statusCode = 302
      res.end()
    }

    if ((mustLogin && !adminUser) || (!mustLogin && adminUser)) {
      if (adminUser && !mustLogin) {
        redirect('/')
      } else {
        redirect('/login')
      }
      reject(false);
    }

    resolve(true);
  })
}

/**
 * @param {*} newVal
 * @returns {Array}
 */
export const findAuthToken = (newVal = null) => {
  const [cookies, setCookies, removeCookies] = useCookies(['adminUser'])

  const operations = {
    get: () => cookies.adminUser,
    set: () => setCookies('adminUser', newVal, { path: '/' }),
    remove: () => removeCookies('adminUser', { path: '/' })
  }

  return [operations.get(), operations.set, operations.remove]
}

/**
 * @param {string} page
 * @returns {string}
 */
export const title = (page = null) => {
  const prefix = 'Admin Paneli'
  return !page ? prefix : `${page} | ${prefix}`
}

/**
 * @param {string || null} slug
 * @param {array} prefixes
 * @returns {string}
 */
export const redirectUrl = (slug = null, prefixes = []) => {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL
  if (!slug) return baseUrl
  const prefix = prefixes.join('/')
  return `${baseUrl}/${prefix}/${slug}`
}

/**
 *
 * @param {string} uri
 * @returns {string} This function returns manipulated uri for images.
 */
export const manipulateURL = (uri) => {
  const path = uri.slice(24)
  return 'https://api.dnsn.com.tr' + path
}
