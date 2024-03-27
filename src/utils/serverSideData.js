import axios from 'axios'

export const getServerSideData = async (
  endpoint,
  filterFnc = null,
  returnData = false
) => {
  if (!endpoint) throw new Error('endpoint is required')

  const { data } = await axios
    .get(`${process.env['NEXT_PUBLIC_API_URL']}/${endpoint}`)
    .catch((err) => console.error('Request err', err))

  if (returnData) return data

  return {
    props: {
      data: !filterFnc ? data : data.filter(filterFnc)
    }
  }
}
