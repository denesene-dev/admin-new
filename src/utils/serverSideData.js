import axios from 'axios'

export const getServerSideData = async (endpoint, filterFnc = null) => {
  if (!endpoint) throw new Error('endpoint is required')

  const { data } = await axios.get(
    `${process.env['NEXT_PUBLIC_API_URL']}/${endpoint}`
  )

  return {
    props: {
      data: !filterFnc ? data : data.filter(filterFnc)
    }
  }
}
