import { apiUrl, findAuthToken } from '@/utils'
import { FormControl, InputLabel, MenuItem, Select } from '@mui/material'
import { Loading, Text } from '@nextui-org/react'
import axios from 'axios'
import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'

const NewBoxLayout = () => {
  const [authToken] = findAuthToken()

  const [projects, setProjects] = useState([])
  const [physicalBoxes, setPhysicalBoxes] = useState([])
  const [brandPreSurveys, setBrandPreSurveys] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  const [formState, setFormState] = useState({
    projects: null
  })

  useEffect(() => {
    const getAllFieldData = async () => {
      try {
        const fetchEndpoints = [
          'GetProjects',
          'GetPhysicalBoxes',
          'GetBrandPreSurveys?brandId=undefined'
        ].map((ep) =>
          axios.get(apiUrl(ep), {
            headers: {
              Authorization: `Bearer ${authToken}`
            }
          })
        )

        const [_, __, ___] = (await Promise.all(fetchEndpoints)).map(
          (f) => f.data
        )

        setProjects(_)
        setPhysicalBoxes(__)
        setBrandPreSurveys(___)
      } catch (e) {
        console.error(e)
        toast.success('An error occurred while getting data ')
      } finally {
        setIsLoading(false)
      }
    }

    getAllFieldData()
  }, [])

  if (isLoading) {
    return (
      <div className="mt-2 min-h-[240px] flex items-center justify-center">
        <Loading type="spinner" size="lg" />
        <Text b css={{ d: 'inline-block', ml: '8px' }}>
          Yükleniyor..
        </Text>
      </div>
    )
  }

  const handleSubmit = (event) => {
    event.preventDefault()
  }

  return (
    <section className="mt-2 py-4">
      <form onSubmit={handleSubmit}></form>
    </section>
  )
}

export default NewBoxLayout
