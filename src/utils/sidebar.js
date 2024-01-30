import { RxGlobe, RxHome, RxCube } from 'react-icons/rx'
import { MdOutlineAdminPanelSettings } from 'react-icons/md'
import {
  RiSuitcaseLine,
  RiUserSettingsLine,
  RiCloseCircleFill
} from 'react-icons/ri'
import { TfiDropbox } from 'react-icons/tfi'
import { HiExternalLink } from 'react-icons/hi'
import { IoIosArrowBack } from 'react-icons/io'
import { CgDanger } from 'react-icons/cg'
import {
  TbLayoutSidebarLeftCollapse,
  TbLayoutSidebarRightCollapse
} from 'react-icons/tb'
import { GoSearch } from 'react-icons/go'

import { Tooltip } from '@nextui-org/react'
import Link from 'next/link'

export const sidebarItemIconPair = [
  { link_id: 1, Icon: MdOutlineAdminPanelSettings }, // Kullanıcı Ayarları
  { link_id: 5, Icon: RiSuitcaseLine }, // Müşteri Yönetimi
  { link_id: 21, Icon: RxGlobe }, // Site Yönetimi,
  { link_id: 30, Icon: TfiDropbox }, // Kutu Yönetimi
  { link_id: 38, Icon: RiUserSettingsLine }, // Üye Yönetimi
  { link_id: 42, Icon: RxCube } // Operasyon Yönetimi
]

export const sidebarItems = [
  {
    id: 1,
    name: 'Ana Sayfa',
    icon: RxHome,
    isActive: true,
    type: 'button',
    to: '/'
  },
  {
    id: 2,
    name: 'Kullanıcı Ayarları',
    icon: MdOutlineAdminPanelSettings,
    links: [
      {
        name: 'DNSN Sistem Kullanıcıları',
        to: '/dnsn/kullanicilar'
      },
      {
        name: 'DNSN Organizasyon',
        to: '/text-editor'
      },
      {
        name: 'Rol Tanımları',
        to: '/dnsn/rol-tanimlari'
      }
    ],
    subUrl: '/admin'
  },
  {
    id: 4,
    name: 'Müşteri Yönetimi',
    icon: RiSuitcaseLine,
    links: [
      {
        name: 'Müşteri',
        to: '/musteri',
        children: [
          {
            id: 1,
            name: 'Müşteri Listesi',
            to: '/musteri-listesi'
          },
          {
            id: 2,
            name: 'Projeler',
            to: '/projeler'
          },
          {
            id: 3,
            name: 'İş Emirleri',
            to: '/is-emirleri'
          }
        ]
      },
      {
        name: 'Kutu/Anket Değişkenleri',
        to: '/musteri',
        children: [
          {
            id: 1,
            name: 'Marka Ön Anketleri',
            to: '/marka-anketleri'
          },
          {
            id: 2,
            name: 'Marka Ön Anket Soruları',
            to: '/marka-anket-sorulari'
          },
          {
            id: 3,
            name: 'Kutu Anketleri',
            to: '/kutu-anketleri'
          },
          {
            id: 4,
            name: 'Kutu Anket Soruları',
            to: '/kutu-anket-sorulari'
          }
        ]
      },
      {
        name: 'Müşteri Bilgi',
        to: '/musteri',
        children: [
          {
            id: 1,
            name: 'Markalar',
            to: '/markalar'
          },
          {
            id: 2,
            name: 'Ürünler',
            to: '/urunler'
          },
          {
            id: 3,
            name: 'Stok Durumu',
            to: '/stok-durumu'
          }
        ]
      },
      {
        name: 'Müşteri Destek İşlemleri',
        to: '/sample/profiles'
      },
      {
        name: 'Müşteri Yetki/Rol Tanımları',
        to: '/sample/profiles'
      }
    ],
    subUrl: '/consumer'
  },
  {
    id: 3,
    name: 'Site Yönetimi',
    icon: RxGlobe,
    links: [
      {
        name: 'Üyeye Yönelik Değişkenler',
        to: '/site-yonetimi',
        children: [
          {
            id: 1,
            name: 'Kişisel Özellikler Soru Girişi',
            to: '/kisisel-ozellikler-soru-girisi'
          },
          {
            id: 2,
            name: 'İlgi Alanları Soru Girişi',
            to: '/ilgi-alanlari-soru-girisi'
          },
          {
            id: 3,
            name: 'Bonus Soru',
            to: '/bonus-soru'
          },
          {
            id: 4,
            name: 'Tüketici Profili',
            to: '/tuketici-profili'
          },
          {
            id: 5,
            name: 'Zaman Kullanımı',
            to: '/zaman-kullanimi'
          }
        ]
      },
      {
        name: 'DNSN Kurumsal Yönetimi',
        to: '/text-editor'
      },
      {
        name: 'Websitesi Raporları',
        to: '/examples'
      }
    ],
    subUrl: '/management'
  },
  {
    id: 6,
    name: 'Kutu Yönetimi',
    icon: TfiDropbox,
    links: [
      {
        name: 'Kutu Tanımları',
        to: '/kutu/kutu-tanim'
      },
      {
        name: 'Kutu Üretimi',
        to: '/kutu/kutu-uretimi'
      },
      {
        name: 'Fiziksel Kutular',
        to: '/kutu/fiziksel-kutu'
      },
      {
        name: 'Kutu Sevk Takip',
        to: '/kutueslestirme'
      },
      {
        name: 'Dağıtım Takip Raporları',
        to: '/kutueslestirme'
      },
      {
        name: 'Kutu Anket Raporları',
        to: '/kutueslestirme'
      },
      {
        name: 'İade Edilen Kutular',
        to: '/kutu/iade-kutu'
      }
    ],
    subUrl: '/box'
  },
  {
    id: 5,
    name: 'Üye Yönetimi',
    icon: RiUserSettingsLine,
    links: [
      {
        name: 'Puan Yönetimi',
        to: '/uye-yonetimi/puan-yonetimi'
      },
      {
        name: 'Anket Yorum Takip',
        to: '/profiles'
      },
      {
        name: 'Destek Talepleri',
        to: '/uye-yonetimi/destek-talepleri'
      }
    ],
    subUrl: '/admin'
  },
  {
    id: 7,
    name: 'Operasyon Yönetimi',
    icon: RxCube,
    links: [
      {
        name: 'Stok İşlemleri',
        to: '/operasyon/stok-islemleri'
      },
      {
        name: 'Tedarikçiler',
        to: '/operasyon/tedarikciler'
      },
      {
        name: 'Ürün Alım Emirleri',
        to: '/operasyon/urun-alim-emirleri'
      },
      {
        name: 'Tedarikçi Alım Emirleri',
        to: '/operasyon/tedarikci-alim-emirleri'
      }
    ],
    subUrl: '/stock'
  }
]

export const WithTooltip = (props) => {
  const base = (
    <Tooltip
      {...props}
      content={props.label}
      color={props.color ?? 'primary'}
      placement="right"
      className={`${props.className} inline-flex items-center justify-center w-full h-[40px] rounded-[10px] cursor-pointer`}
      style={{
        border: `1px solid ${
          typeof props.external === 'undefined'
            ? 'var(--border-color)'
            : 'transparent'
        }`,
        color: 'currentcolor'
      }}
    >
      {props.children}
    </Tooltip>
  )

  const withLink = (url, external = false) => (
    <Link href={url} target={Boolean(external) ? '_blank' : '_self'}>
      {base}
    </Link>
  )

  return props?.link ? withLink(props.link, props.external) : base
}

export {
  HiExternalLink,
  IoIosArrowBack,
  TbLayoutSidebarLeftCollapse as CollapseIcon,
  TbLayoutSidebarRightCollapse as ExpandIcon,
  GoSearch,
  CgDanger,
  RiCloseCircleFill as CloseIcon
}
