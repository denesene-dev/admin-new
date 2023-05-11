import Skeleton from '@mui/material/Skeleton'

export const SkeletonView = ({ data, whenLoad }) => {
  if (data.length === 0) {
    return <Skeleton variant="rounded" width={120} height={56} />
  }

  return whenLoad
}

export const editorSettings = {
  plugins:
    'wordcount lists link image media table autoresize emoticons searchreplace fullscreen',
  toolbar:
    'undo redo | bold italic underline strikethrough | alignleft aligncenter alignright | link image media table numlist bullist | emoticons searchreplace fullscreen',
  link_default_target: '_blank',
  branding: false,
  font_family_formats: 'Montserrat=Montserrat'
}

export const getLabel = (id) => {
  let res

  switch (id) {
    case 1:
      res = 'DNSN Nedir?'
      break
    case 2:
      res = 'Nasıl Çalışır?'
      break
    case 3:
      res = 'DNSN Künye'
      break
    case 4:
      res = 'DNSN Marka Tescili'
      break
    case 5:
      res = 'Sıkça Sorulan Sorular'
      break
    case 6:
      res = 'Bilgi Toplumu Hizmetleri'
      break
    case 7:
      res = 'Site/Uygulama Kullanım Koşulları'
      break
    case 8:
      res = 'Gizlilik Politikası ve KVKK'
      break
    case 9:
      res = 'Çerez Politikası'
      break
    case 10:
      res = 'Anti-Span Politikası'
      break
    case 11:
      res = 'İletişim'
      break
  }

  return res
}
