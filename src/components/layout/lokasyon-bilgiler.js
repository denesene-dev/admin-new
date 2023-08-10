/**
 * Müşteri paneli, lokasyon bilgileri
 * bileşeni
 */

import { apiUrl, findAuthToken } from '@/utils'
import { Badge, Button, Table, Tooltip } from '@nextui-org/react'
import axios from 'axios'
import { useState } from 'react'
import { useEffect } from 'react'
import { BiLocationPlus } from 'react-icons/bi'
import {
  MdEditLocation,
  MdOutlineDelete,
  MdOutlineWrongLocation
} from 'react-icons/md'
import {
  Alert,
  TextField,
  Autocomplete,
  FormControlLabel,
  Switch
} from '@mui/material'
import { toast } from 'react-toastify'
import { FiEdit2 } from 'react-icons/fi'
import s from '@/styles/table.module.css'

const LokasyonBilgileri = ({ customerId, cities }) => {
  const [token] = findAuthToken()

  const [locations, setLocations] = useState([])
  const [insertionMode, setInsertionMode] = useState(false)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [city, setCity] = useState(null)
  const [town, setTown] = useState(null)
  const [towns, setTowns] = useState([])
  const [geoCode, setGeoCode] = useState('')
  const [locationId, setLocationId] = useState(null)
  const [phone, setPhone] = useState('')
  const [active, setActive] = useState(false)
  const [editingMode, setEditingMode] = useState(false)

  useEffect(() => {
    axios.get(apiUrl('Town')).then(({ data }) => {
      const __towns = data?.reduce((acc, val) => {
        acc.push({ label: val?.TownName, value: val?.TownId })
        return acc
      }, [])
      setTowns(__towns)
    })
  }, [])

  useEffect(() => {
    if (customerId !== null) {
      axios
        .get(apiUrl(`GetCustomerLocations/${customerId}`))
        .then((res) => setLocations(res.data))
    }
  }, [customerId])

  const startInsertion = () => {
    setInsertionMode(true)
  }

  const endInsertion = () => {
    setName('')
    setAddress('')
    setCity(null)
    setTown(null)
    setPhone('')
    setGeoCode('')
    setActive(false)
    setLocationId(null)

    setInsertionMode(false)
    setEditingMode(false)
  }

  const startEditingMode = (locationObj) => {
    setName(locationObj?.Name)
    setAddress(locationObj?.Address)
    setCity(locationObj?.CityId)
    setTown(locationObj?.TownId)
    setPhone(locationObj?.Phone)
    setGeoCode(locationObj?.GeoCode)
    setActive(locationObj?.Active)
    setLocationId(locationObj?.LocationId)

    setInsertionMode(true)
    setEditingMode(true)
  }

  const insertLocation = async (e) => {
    e.preventDefault()

    const payload = {
      Active: active,
      Address: address,
      CityId: city,
      CustomerId: String(customerId),
      GeoCode: geoCode,
      LocationId: locationId,
      Name: name,
      Phone: phone,
      TownId: town
    }

    const REQUIRED_FIELDS = ['Name', 'Address', 'CityId', 'TownId', 'Phone']

    const check = Object.entries(payload).filter(([k]) =>
      REQUIRED_FIELDS.includes(k)
    )

    const notAllowed = check.some(([k, v]) => {
      if (typeof v === 'string' && v.trim().length === 0) {
        return k
      }
      if (typeof v === 'number' && v === null) {
        return k
      }
    })

    if (notAllowed) {
      toast.error('Lütfen tüm alanları eksiksiz doldurun!')
      return
    }

    const TYPES = {
      add: {
        method: 'post',
        url: 'Location/'
      },
      edit: {
        method: 'put',
        url: `Location/${locationId}`
      }
    }

    const mode = editingMode ? 'edit' : 'add'
    const t = TYPES[mode]

    try {
      const { data: formResult } = await axios[t.method](
        apiUrl(t.url),
        payload,
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      if (mode === 'add') {
        setLocations((prevState) => [...prevState, formResult])
        toast.success('Lokasyon Başarıyla Eklendi!')
      }

      if (mode === 'edit') {
        setLocations((prevData) => {
          const removeOld = prevData.filter((i) => i?.LocationId !== locationId)
          return [...removeOld, payload]
        })
        toast.success('Lokasyon Başarıyla Düzenlendi!')
      }

      endInsertion()
    } catch (e) {
      console.error(e)
      toast.error('Lokasyon Eklenemedi!')
    }
  }

  const deleteLocation = async (locationId) => {
    try {
      await axios.delete(apiUrl(`Location/${locationId}`), {
        headers: { Authorization: 'Bearer ' + token }
      })

      setLocations(locations?.filter((l) => l?.LocationId !== locationId))
      toast.success('Lokasyon Başarıyla Silindi!')
    } catch (e) {
      console.error(e)
      toast.error('Lokasyon Silinemedi!')
    }
  }

  if (insertionMode) {
    return (
      <form onSubmit={insertLocation}>
        <h1 className="font-bold text-zinc-950 dark:text-gray-300 tracking-tight text-2xl mb-4 flex items-center gap-2">
          {editingMode ? (
            <>
              <MdEditLocation /> Lokasyonu Düzenle
            </>
          ) : (
            <>
              <BiLocationPlus /> Yeni Lokasyon Ekle
            </>
          )}
        </h1>
        <Alert variant="outlined" severity="info">
          Doldurulması zorunlu olan alanlar (*) işareti ile gösterilmiştir!
        </Alert>
        <div className="grid grid-cols-1 gap-5 mt-4">
          <TextField
            label="Lokasyon Adı (*)"
            color="secondary"
            variant="outlined"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Adres (*)"
            color="secondary"
            variant="outlined"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
          <div className="grid grid-cols-2 gap-5">
            <Autocomplete
              disablePortal
              options={cities}
              onChange={(event) => {
                const selectedCity = event.target.innerText || ''
                const findByCityId =
                  cities.find((c) => c.label === selectedCity)?.value ?? null

                setCity(findByCityId)
              }}
              renderInput={(params) => (
                <TextField {...params} color="secondary" label="İl (*)" />
              )}
              value={cities.find((t) => t.value === city)?.label ?? ''}
            />
            <Autocomplete
              disablePortal
              options={towns}
              disabled={!towns.length}
              onChange={(event) => {
                const selectedTown = event.target.innerText || ''
                const findByTownId =
                  towns.find((t) => t.label === selectedTown)?.value ?? null

                setTown(findByTownId)
              }}
              renderInput={(params) => (
                <TextField {...params} color="secondary" label="İlçe (*)" />
              )}
              value={towns.find((t) => t.value === town)?.label ?? ''}
            />
          </div>
          <TextField
            label="Telefon (*)"
            color="secondary"
            variant="outlined"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            helperText="Lütfen telefon numarasını aralarında boşluk olmayacak şekilde yazınız aksi takdirde lokasyon eklenemeyecektir."
          />
          <TextField
            label="GeoCode"
            color="secondary"
            variant="outlined"
            value={geoCode}
            onChange={(e) => setGeoCode(e.target.value)}
          />
          <FormControlLabel
            control={
              <Switch
                onChange={(e) => setActive(e.target.checked)}
                color="secondary"
                defaultChecked={active === true}
              />
            }
            label="Aktif Lokasyon"
          />
        </div>
        <div className="grid grid-cols-2 gap-5">
          <Button
            className="mt-4 w-full block"
            color="secondary"
            flat
            onClick={endInsertion}
          >
            Vazgeç
          </Button>
          <Button type="submit" className="mt-4 w-full block" color="secondary">
            KAYDET
          </Button>
        </div>
      </form>
    )
  }

  if (!locations.length) {
    return (
      <section className="min-h-[320px] p-4 flex items-center justify-center gap-8 flex-col">
        <div className="flex gap-4 items-center">
          <MdOutlineWrongLocation size={24} color="#444" />
          <h3 className="text-zinc-600 opacity-80 tracking-tighter mb-0">
            Hiç lokasyon eklenmemiş
          </h3>
        </div>
        <Button
          bordered
          color="secondary"
          auto
          size="lg"
          className="text-lg"
          onClick={startInsertion}
        >
          Yeni Ekle
        </Button>
      </section>
    )
  }

  return (
    <>
      <Table
        css={{
          height: 'auto',
          minWidth: '100%'
        }}
      >
        <Table.Header>
          <Table.Column>Lokasyon Adı</Table.Column>
          <Table.Column align="center">Adres</Table.Column>
          <Table.Column align="center">Telefon</Table.Column>
          <Table.Column align="center">GeoCode</Table.Column>
          <Table.Column align="center">Durum</Table.Column>
          <Table.Column align="center">Aksiyonlar</Table.Column>
        </Table.Header>
        <Table.Body>
          {locations.map((location) => (
            <Table.Row key={location?.LocationId}>
              <Table.Cell>
                <div>{location?.Name}</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center" title={location?.Address}>
                  {location?.Address?.substring(0, 50)}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">{location?.Phone}</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {location?.GeoCode?.length === 0
                    ? 'Belirtilmedi!'
                    : location.GeoCode}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {location?.Active === true ? (
                    <Badge color="success" variant="flat">
                      Aktif
                    </Badge>
                  ) : (
                    <Badge color="error" variant="flat">
                      Pasif
                    </Badge>
                  )}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  <div
                    className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                  >
                    <Tooltip content="Düzenle" color="primary">
                      <FiEdit2
                        className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                        onClick={() => startEditingMode(location)}
                      />
                    </Tooltip>
                    <Tooltip content="Sil" color="error">
                      <MdOutlineDelete
                        className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                        onClick={() => deleteLocation(location?.LocationId)}
                      />
                    </Tooltip>
                  </div>
                </div>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Pagination
          shadow
          noMargin
          color="secondary"
          align="center"
          rowsPerPage={8}
        />
      </Table>
      <Button
        color="secondary"
        className="mx-auto mt-10"
        icon={<BiLocationPlus size={24} />}
        size="lg"
        onClick={startInsertion}
      >
        Yeni Lokasyon Ekle
      </Button>
    </>
  )
}

export default LokasyonBilgileri
