import { Input, Tooltip, Button } from '@nextui-org/react'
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
    <Tooltip
      showArrow
      placement="bottom"
      isOpen={Boolean(meta.error && meta.touched)}
      content={meta.error}
    >
      <Input
        {...field}
        placeholder={placeholder}
        type={type ?? 'text'}
        label={label}
        classNames={{
          label: 'font-semibold'
        }}
        endContent={
          <Button flat onPress={onIconClick} tabIndex={-1} isIconOnly>
            <Icon className="text-2xl text-[#7408a6] pointer-events-none" />
          </Button>
        }
        description={helperText}
      />
    </Tooltip>
  )
}
