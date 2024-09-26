import axios from 'axios'
import { Cookies, useCookies } from 'react-cookie'
import { toast } from 'react-toastify'
import CryptoJS from 'crypto-js'

export const APP_URL = process.env['NEXT_PUBLIC_APP_URL']
export const API_URL = process.env['NEXT_PUBLIC_API_URL']
export const BASE_URL = process.env['NEXT_PUBLIC_BASE_URL']
export const CRPTOJS_SECRET = process.env['NEXT_PUBLIC_CRYPTOJS_SECRET']

export const UNEXPECTED_ERR =
  'Bir sorun oluştu, lütfen daha sonra tekrar deneyin'

export const encryptData = (name, data) => {
  const jsonData = JSON.stringify(data)
  const encrypted = CryptoJS.AES.encrypt(jsonData, CRPTOJS_SECRET)
  localStorage.setItem(name, encrypted.toString())
  return localStorage.getItem(name) !== null
}

export const decryptData = (name) => {
  const encrypted = localStorage.getItem(name)
  const decrypted = CryptoJS.AES?.decrypt(encrypted, CRPTOJS_SECRET).toString(
    CryptoJS.enc.Utf8
  )
  return JSON.parse(decrypted)
}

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
  }
}

export const checkCookie = (ctx, mustLogin = true) => {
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
  }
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

const cookies = new Cookies()

export const fetcher = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    Authorization: `Bearer ${cookies.get('adminUser')}`
  }
})

export const dotnetFetcher = axios.create({
  baseURL: process.env.NEXT_PUBLIC_NODE_API_URL
})

export const getDays = (timestamp) => {
  const now = new Date()
  const pastDate = new Date(timestamp)
  var timeDifference = now - pastDate
  var daysAgo = Math.floor(timeDifference / (1000 * 60 * 60 * 24))

  return daysAgo === 0 ? 'Bugün' : `${daysAgo} gün önce`
}

export function limitString(str, maxLen = 10) {
  if (str.length > maxLen + 3) {
    return str.substring(0, maxLen) + '...'
  }
  return str
}

export function capitalizeFirstLetter(string) {
  return string.charAt(0).toLocaleUpperCase('tr-TR') + string.slice(1)
}

export const getCroppedImg = (imageSrc, crop) => {
  const image = new Image()
  image.src = imageSrc

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  const maxSize = 200 // Set the maximum size for the cropped image

  canvas.width = maxSize
  canvas.height = maxSize

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    maxSize,
    maxSize
  )

  return new Promise((resolve) => {
    canvas.toBlob((blob) => {
      const reader = new FileReader()
      reader.readAsDataURL(blob)
      reader.onloadend = () => {
        const base64data = reader.result
        resolve(base64data)
      }
    }, 'image/jpeg')
  })
}

export const getCroppedImgBlob = (imageSrc, pixelCrop) => {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.src = imageSrc

    image.onload = () => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')

      canvas.width = pixelCrop.width
      canvas.height = pixelCrop.height

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      )

      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'))
          return
        }
        resolve(blob)
      }, 'image/jpeg')
    }

    image.onerror = () => {
      reject(new Error('Image failed to load'))
    }
  })
}

export function blobToFile(blob, fileName) {
  return new File([blob], fileName, { type: blob.type })
}
