import { Text } from '@nextui-org/react'

const ContentLayout = ({ title, children, textHead, endContent = null }) => {
  return (
    <>
      <div
        className="px-6 py-4 flex items-center flex-col content-border sm:flex-row gap-2 infinite-border-animation border-b border-1"
        style={{
          justifyContent: endContent !== null ? 'space-between' : 'flex-start'
        }}
      >
        {!textHead && (
          <Text
            h2
            className="text-[#7408a6] w-full text-xl xl:text-2xl 2xl:text-3xl"
            css={{
              mb: 0
            }}
          >
            {title}
          </Text>
        )}

        <Text h3 className="w-full text-center text-[#7408a6]">
          {textHead}
        </Text>
        {endContent}
      </div>
      <div className="p-6 relative">{children}</div>
    </>
  )
}

export default ContentLayout
