export async function getServerSideProps(ctx) {
  const { id } = ctx.query
  const splittedId = (id ?? '').split('-')

  if (
    !id ||
    !id.startsWith('soru-') ||
    splittedId.length !== 2 ||
    Number.isNaN(+splittedId[1])
  ) {
    return {
      notFound: true
    }
  }
  return { props: { questionId: Number(splittedId[1]) } }
}

export default function ViewQuestion({ questionId }) {
  return <>{questionId}</>
}
