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
