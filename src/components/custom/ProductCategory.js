import { ISelect, ISelectProvider, SubmitButton, Wrapper } from './iSelect'

const ProductCategory = ({ productId }) => (
  <ISelectProvider
    defaultOptionsUri="https://m.dnsn.com.tr/product/:mainId/property"
    optionsUri="https://m.dnsn.com.tr/product/properties"
    mainId={productId}
  >
    <Wrapper title="Ürün Kategorilerini Düzenle">
      <ISelect
        tableKey="WRAPPAGE_FORMS"
        identifier="WrappageFormId"
        titleKey="WrappageForm"
        label="Ambalaj Formu"
      />

      <ISelect
        tableKey="PRODUCT_FORMS"
        identifier="ProductFormId"
        titleKey="ProductForm"
        label="Ürün Formu"
      />

      <ISelect
        tableKey="GENERATIONS"
        identifier="GenerationId"
        titleKey="Generation"
        label="Kuşak"
      />

      <ISelect
        tableKey="PACKAGING_MATERIAL"
        identifier="MaterialId"
        titleKey="PackagingMaterial"
        label="Ambalaj Malzemesi"
      />

      <ISelect
        tableKey="USAGE_AREAS"
        identifier="ProductUsageAreaId"
        titleKey="ProductUsageArea"
        label="Kullanım Alanı / İşlev"
      />

      <ISelect
        tableKey="USAGE_TIMES"
        identifier="ProductUseTimeId"
        titleKey="ProductUseType"
        label="Kullanım Zamanı"
      />

      <ISelect
        tableKey="ISSUE_TYPES"
        identifier="ProductIssueTypeId"
        titleKey="ProductIssueType"
        label="Sorun"
      />

      <ISelect
        tableKey="AGE_CLUSTERS"
        identifier="AgeClusterId"
        titleKey="AgeCluster"
        label="Yaş Sınıfı"
      />

      <ISelect
        tableKey="AGE_GROUPS"
        identifier="AgeGroupId"
        titleKey="AgeGroup"
        label="Yaş Grubu"
      />

      <ISelect
        tableKey="AGE_GROUPS"
        identifier="AgeGroupId"
        titleKey="AgeGroup"
        label="Yaş Grubu"
      />

      <ISelect
        tableKey="PRODUCT_TYPES"
        identifier="ProductTypeId"
        titleKey="ProductType"
        label="Ürün Cinsi"
      />

      <ISelect
        tableKey="BODY_PART"
        identifier="BodyPartId"
        titleKey="BodyPart"
        label="Bölge"
      />

      <ISelect
        tableKey="BODY_PART_TYPE"
        identifier="BodyPartTypeId"
        titleKey="BodyPartType"
        label="Bölge Tipi"
      />
    </Wrapper>

    <SubmitButton formDataPostUri="https://m.dnsn.com.tr/product/:mainId/property" />
  </ISelectProvider>
)

export default ProductCategory
