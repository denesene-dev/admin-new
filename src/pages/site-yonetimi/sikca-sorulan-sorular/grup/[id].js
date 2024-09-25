import axios from 'axios'
import Container from '@/components/layout/content'

export async function getServerSideProps(ctx) {
  const { id } = ctx.params
  const { adminUser: token } = ctx.req.cookies
  if (!token) {
    return {
      notFound: true
    }
  }
  const { data } = await axios.get(
    `https://api.dnsn.com.tr/api/GetFaqGroup/${id}`,
    { headers: { Authorization: `Bearer ${token}` } }
  )
  return { props: { data } }
}

export default function FAQGroupPage({ data }) {
  return (
    <Container title={`S.S.S. - ${data.FrequentlyAskedQuestionGroupName}`}>
      {JSON.stringify(data, null, 2)}
    </Container>
  )
}
