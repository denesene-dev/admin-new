// this items array includes `identifier` and `opts` keys for each object

// `identifier`: this key is used to identify the Selecter component
// `opts`: this key is used to maps the options in select component

const items = [
  {
    // !!IMPORTANT: this is the default value of selectbox
    // so do not change it!
    identifier: 'Seçenek',
    opts: []
  },
  {
    identifier: 'Soru Tipi',
    opts: [
      ['Buton', 'radioButton'],
      ['Birden fazla cevabı olan soru tipi', 'checkbox'],
      ['Sadece bir tane cevabı olan soru tipi', 'radio'],
      ['Yazı alanı', 'textbox'],
      ['Fotoğraflı Soru', 'imageRadio'],
      ['Akordiyon', 'accordion'],
      ['Sıralama', 'order'],
      ['Tablolu Sıralama', 'table-order'],
      ['Akordiyon içinde Tablolu Sıralama', 'accordion-table-order'],
      ["Pop-up'lı soru", 'radio-popup'],
      ['Tabloda İç İçe Soru', 'table']
    ]
  },
  {
    identifier: 'Cinsiyet',
    opts: [
      ['Erkek', 'E'],
      ['Kadın', 'K'],
      ['Önemsiz', null]
    ]
  },
  {
    identifier: 'Ana Başlık',
    opts: '___dynamic.GetInterests'
  },
  {
    identifier: 'Seçenek Yönü',
    opts: [
      ['Yan yana, yazı yanda', 'leftAndRight-direction'],
      ['Yan yana, yazı aşağıda', 'leftAndDown-direction'],
      ['Alt alta, yazı yanda', 'down-direction']
    ]
  },
  /*  {
    identifier: 'Cevap Seçimi',
    opts: [
      ['Tekli', 'single'],
      ['Çoklu', 'multiple']
    ]
  }, */
  {
    identifier: 'Cevap Tipi',
    opts: [
      ['Yazı', 'text'],
      ['Sayı', 'number']
    ]
  },
  /* {
    identifier: 'Fotoğraf Boyutu',
    opts: [['170px X 170px', 'size120']]
  }, */
  {
    identifier: 'Marka',
    opts: '___dynamic.Brand'
  }
]

export default items
