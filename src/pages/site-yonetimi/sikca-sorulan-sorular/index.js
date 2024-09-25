import Container from '@/components/layout/content'
import { apiUrl, findAuthToken } from '@/utils'
import { Grid, Paper } from '@mui/material'
import { Loading } from '@nextui-org/react'
import axios from 'axios'
import Head from 'next/head'
import Link from 'next/link'
import { useCallback, useState } from 'react'

export async function getServerSideProps(ctx) {
  const { adminUser: token } = ctx.req.cookies
  if (!token) {
    return {
      notFound: true
    }
  }
  const { data } = await axios.get(apiUrl('GetFaqGroups'), {
    headers: { Authorization: `Bearer ${token}` }
  })

  return { props: { ssrGroupsData: data } }
}

export default function FAQPage({ ssrGroupsData }) {
  const [groups, setGroups] = useState(ssrGroupsData)
  const [isLoading, setIsLoading] = useState(false)
  const [token] = findAuthToken()
  console.log(groups)

  const getGroups = useCallback(async () => {
    try {
      setIsLoading(true)
      const { data } = await axios.get(apiUrl('GetFaqGroups'), {
        headers: { Authorization: `Bearer ${token}` }
      })
      setGroups(data)
      setIsLoading(false)
    } catch (e) {
      console.error(e)
    }
  }, [token])

  return (
    <Container title="Sıkça Sorulan Sorular">
      <Head>
        <title>Sıkça Sorulan Sorular | DNSN Admin</title>
      </Head>

      {isLoading ? (
        <div className="grid place-items-center py-10">
          <Loading color="secondary" type="gradient">
            Lütfen Bekleyiniz.
          </Loading>
        </div>
      ) : (
        <Grid spacing={2} container>
          {groups.map((group) => (
            <Grid
              key={group.FrequentlyAskedQuestionGroupId}
              xs={12}
              sm={6}
              lg={2}
              item
            >
              <Paper
                className="block text-center px-4 py-8 font-semibold text-dnsn-purple bg-dnsn-purple/10"
                as={Link}
                href={`/site-yonetimi/sikca-sorulan-sorular/grup/${group.FrequentlyAskedQuestionGroupId}`}
              >
                {group.FrequentlyAskedQuestionGroupName}
              </Paper>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  )
}
