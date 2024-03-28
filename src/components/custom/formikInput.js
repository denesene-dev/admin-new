import { Input, Tooltip } from '@nextui-org/react'
import { useField } from 'formik'

export const ModifiedTextField = ({
  placeholder,
  label,
  Icon,
  onIconClick,
  type,
  helperText,
  ...props
}) => {
  const [field, meta] = useField(props)

  return (
    <Tooltip showArrow placement="bottom" content={meta.error}>
      <Input
        {...field}
        placeholder={placeholder}
        type={type ?? 'text'}
        label={label}
      />
    </Tooltip>
  )
}
