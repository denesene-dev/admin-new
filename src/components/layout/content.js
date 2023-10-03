import { Text } from '@nextui-org/react'

const ContentLayout = ({ title, children, endContent = null }) => {
  return (
    <>
      <div
        className="px-6 py-4 flex items-center flex-col content-border md:flex-row gap-2 infinite-border-animation border-b border-1"
        style={{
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
      <div className="p-6 relative">{children}</div>
    </>
  )
}

export default ContentLayout
