import { Text } from '@nextui-org/react'

const ContentLayout = ({ title, children, endContent = null }) => {
  return (
    <>
      <div
        className="px-6 py-4 flex items-center flex-col md:flex-row gap-2 infinite-border-animation"
        style={{
          borderBottom: '1px solid rgba(0,0,0,.25)',
          justifyContent: endContent !== null ? 'space-between' : 'flex-start'
        }}
      >
        <Text
          h2
          css={{
            mb: 0
          }}
        >
          {title}
        </Text>
        {endContent}
      </div>
      <div className="p-6">{children}</div>
    </>
  )
}

export default ContentLayout
