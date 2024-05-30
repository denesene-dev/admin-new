import { ISelect, ISelectProvider, SubmitButton, Wrapper } from './iSelect'

const ProductCategory = ({ productId }) => (
  <ISelectProvider
    defaultOptionsUri={`https://m.dnsn.com.tr/product/${productId}/property`}
    optionsUri="https://m.dnsn.com.tr/product/properties?scope=all"
    mainId={productId}
  >
    <Wrapper title="Ürün Kategorilerini Düzenle">
      <ISelect
        tableKey="GENDERS"
        identifier="GenderId"
        titleKey="Gender"
        label="Cinsiyet"
        fetchDetail="gender"
      />

      <ISelect
        tableKey="PRODUCT_FORMS"
        identifier="ProductFormId"
        titleKey="ProductForm"
        label="Ürün Formu"
        fetchDetail="product-form"
      />

      <ISelect
        tableKey="PRODUCT_TYPES"
        identifier="ProductTypeId"
        titleKey="ProductType"
        label="Ürün Cinsi"
        fetchDetail="product-type"
      />

      <ISelect
        tableKey="WRAPPAGE_FORMS"
        identifier="WrappageFormId"
        titleKey="WrappageForm"
        label="Ambalaj Formu"
        fetchDetail="wrappage-form"
      />

      <ISelect
        tableKey="PACKAGING_MATERIAL"
        identifier="MaterialId"
        titleKey="PackagingMaterial"
        label="Ambalaj Malzemesi"
        fetchDetail="packaging-material"
      />

      <ISelect
        tableKey="USAGE_AREAS"
        identifier="ProductUsageAreaId"
        titleKey="ProductUsageArea"
        label="Kullanım Alanı / İşlev"
        fetchDetail="usage-area"
      />

      <ISelect
        tableKey="USAGE_TIMES"
        identifier="ProductUseTimeId"
        titleKey="ProductUseType"
        label="Kullanım Zamanı"
        fetchDetail="use-time"
      />

      <ISelect
        tableKey="GENERATIONS"
        identifier="GenerationId"
        titleKey="Generation"
        label="Kuşak"
        fetchDetail="product-generation"
      />

      <ISelect
        tableKey="AGE_CLUSTERS"
        identifier="AgeClusterId"
        titleKey="AgeCluster"
        label="Yaş Sınıfı"
        fetchDetail="age-cluster"
      />

      <ISelect
        tableKey="AGE_GROUPS"
        identifier="AgeGroupId"
        titleKey="AgeGroup"
        label="Yaş Grubu"
        fetchDetail="age-group"
      />

      <ISelect
        tableKey="ISSUE_TYPES"
        identifier="ProductIssueTypeId"
        titleKey="ProductIssueType"
        label="Sorun"
        fetchDetail="issue-type"
      />

      <ISelect
        tableKey="BODY_PART"
        identifier="BodyPartId"
        titleKey="BodyPart"
        label="Bölge"
        fetchDetail="body-part"
      />

      <ISelect
        tableKey="BODY_PART_TYPE"
        identifier="BodyPartTypeId"
        titleKey="BodyPartType"
        label="Bölge Tipi"
        fetchDetail="body-part-type"
      />
      <ISelect
        tableKey="PRODUCT_WARNINGS"
        identifier="WarningId"
        titleKey="WarningName"
        label="Ürün Üzerindeki Uyarılar"
        fetchDetail="warnings"
      />
      <ISelect
        tableKey="PRODUCT_EXTRAS"
        identifier="ExtraFeatureId"
        titleKey="ExtraFeature"
        label="Ek Özellikler"
        fetchDetail="extra-features"
      />

      <ISelect
        tableKey="PRODUCT_CATEGORIES"
        identifier="CategoryId"
        titleKey="CategoryName"
        label="Kategori"
        fetchDetail="product-category"
      />

      <ISelect
        tableKey="PRODUCT_SUBCATEGORIES"
        identifier="SubCategoryId"
        titleKey="SubCategoryName"
        label="Alt Kategori"
        fetchDetail="product-sub-category"
      />

      <ISelect
        tableKey="PRODUCT_GROUP"
        identifier="ProductGroupId"
        titleKey="ProductGroup"
        label="Ürün Grubu"
        fetchDetail="product-group"
      />
    </Wrapper>

    <SubmitButton formDataPostUri="https://m.dnsn.com.tr/product/:mainId/property" />
  </ISelectProvider>
)

export default ProductCategory
