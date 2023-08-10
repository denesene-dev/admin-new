/**
 * Müşteri paneli, çalışan bilgileri
 * bileşeni
 */

import { apiUrl, findAuthToken } from '@/utils'
import { Button, Table, Tooltip } from '@nextui-org/react'
import axios from 'axios'
import { useState } from 'react'
import { useEffect } from 'react'
import { MdOutlineDelete } from 'react-icons/md'
import { Alert, TextField } from '@mui/material'
import { toast } from 'react-toastify'
import { FiEdit2, FiUser, FiUserPlus } from 'react-icons/fi'
import s from '@/styles/table.module.css'
import { FaUserAltSlash, FaUserEdit } from 'react-icons/fa'

const CalisanBilgileri = ({ customerId }) => {
  const [token] = findAuthToken()

  const [workers, setWorkers] = useState([])
  const [insertionMode, setInsertionMode] = useState(false)
  const [editingMode, setEditingMode] = useState(false)
  const [workerId, setWorkerId] = useState(null)

  const [name, setName] = useState('')
  const [internalNumber, setInternalNumber] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [email, setEmail] = useState('')
  const [jobTitle, setJobTitle] = useState('')

  useEffect(() => {
    if (customerId !== null) {
      axios
        .get(apiUrl(`GetCustomerContacts/${customerId}`))
        .then((res) => setWorkers(res.data))
    }
  }, [customerId])

  const startInsertion = () => {
    setInsertionMode(true)
  }

  const endInsertion = () => {
    setName('')
    setInternalNumber('')
    setMobileNumber('')
    setEmail('')
    setJobTitle('')
    setWorkerId(null)

    setInsertionMode(false)
    setEditingMode(false)
  }

  const startEditingMode = (workerObj) => {
    setName(workerObj?.ContactName)
    setInternalNumber(workerObj?.InternalNumber)
    setMobileNumber(workerObj?.MobileNumber)
    setEmail(workerObj?.Email)
    setJobTitle(workerObj?.JobTitle)
    setWorkerId(workerObj?.ContactId)

    setInsertionMode(true)
    setEditingMode(true)
  }

  const insertWorker = async (e) => {
    e.preventDefault()

    const payload = {
      ContactId: workerId,
      ContactName: name,
      CustomerId: String(customerId),
      Email: email,
      InternalNumber: internalNumber,
      JobTitle: jobTitle,
      MobileNumber: mobileNumber
    }

    const REQUIRED_FIELDS = ['ContactName', 'Email']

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
        url: 'Contact/'
      },
      edit: {
        method: 'put',
        url: `Contact/${workerId}`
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
        setWorkers((prevState) => [...prevState, formResult])
        toast.success('Çalışan Bilgisi Başarıyla Eklendi!')
      }

      if (mode === 'edit') {
        setWorkers((prevData) => {
          const removeOld = prevData.filter((i) => i?.ContactId !== workerId)
          return [...removeOld, payload]
        })
        toast.success('Çalışan Bilgisi Başarıyla Düzenlendi!')
      }

      endInsertion()
    } catch (e) {
      console.error(e)
      toast.error('Bir sorun oluştu!')
    }
  }

  const deleteWorker = async (contactId) => {
    try {
      await axios.delete(apiUrl(`Contact/${contactId}`), {
        headers: { Authorization: 'Bearer ' + token }
      })

      setWorkers(workers?.filter((w) => w?.ContactId !== contactId))
      toast.success('Çalışan Bilgisi Başarıyla Silindi!')
    } catch (e) {
      console.error(e)
      toast.error('Çalışan Bilgisi Silinemedi!')
    }
  }

  if (insertionMode) {
    return (
      <form onSubmit={insertWorker}>
        <h1 className="font-bold text-zinc-950 dark:text-gray-300 tracking-tight text-2xl mb-4 flex items-center gap-2">
          {editingMode ? (
            <>
              <FaUserEdit /> Çalışanı Düzenle
            </>
          ) : (
            <>
              <FiUserPlus /> Yeni Çalışan Ekle
            </>
          )}
        </h1>
        <Alert variant="outlined" severity="info">
          Doldurulması zorunlu olan alanlar (*) işareti ile gösterilmiştir!
        </Alert>
        <div className="grid grid-cols-1 gap-5 mt-4">
          <TextField
            label="İlgili Kişi Adı (*)"
            color="secondary"
            variant="outlined"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextField
            label="Dahili Numarası"
            color="secondary"
            variant="outlined"
            helperText="Lütfen telefon numarasını aralarında boşluk olmayacak şekilde yazınız aksi takdirde lokasyon eklenemeyecektir."
            value={internalNumber}
            onChange={(e) => setInternalNumber(e.target.value)}
          />
          <TextField
            label="Telefon Numarası"
            color="secondary"
            variant="outlined"
            helperText="Lütfen telefon numarasını aralarında boşluk olmayacak şekilde yazınız aksi takdirde lokasyon eklenemeyecektir."
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
          />
          <TextField
            label="Mail Adresi (*)"
            color="secondary"
            variant="outlined"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            label="İş Unvanı"
            color="secondary"
            variant="outlined"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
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

  if (!workers.length) {
    return (
      <section className="min-h-[320px] p-4 flex items-center justify-center gap-8 flex-col">
        <div className="flex gap-4 items-center">
          <FaUserAltSlash size={24} color="#444" />
          <h3 className="text-zinc-600 opacity-80 tracking-tighter mb-0">
            Hiç çalışan eklenmemiş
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
          <Table.Column>İlgili Kişi Adı</Table.Column>
          <Table.Column align="center">Dahili Numara</Table.Column>
          <Table.Column align="center">Telefon Numarası</Table.Column>
          <Table.Column align="center">Mail Adresi</Table.Column>
          <Table.Column align="center">İş Unvanı</Table.Column>
          <Table.Column align="center">Aksiyonlar</Table.Column>
        </Table.Header>
        <Table.Body>
          {workers.map((worker) => (
            <Table.Row key={worker?.ContactId}>
              <Table.Cell>
                <div>{worker?.ContactName}</div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {worker?.InternalNumber === null
                    ? 'Belirtilmedi!'
                    : worker.InternalNumber}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {worker?.MobileNumber === null
                    ? 'Belirtilmedi!'
                    : worker.MobileNumber}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {worker?.Email === null ? 'Belirtilmedi!' : worker.Email}
                </div>
              </Table.Cell>
              <Table.Cell>
                <div className="text-center">
                  {worker?.JobTitle === null
                    ? 'Belirtilmedi!'
                    : worker.JobTitle}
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
                        onClick={() => startEditingMode(worker)}
                      />
                    </Tooltip>
                    <Tooltip content="Sil" color="error">
                      <MdOutlineDelete
                        className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                        onClick={() => deleteWorker(worker?.ContactId)}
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
        icon={<FiUser size={24} />}
        size="lg"
        onClick={startInsertion}
      >
        Yeni Çalışan Ekle
      </Button>
    </>
  )
}

export default CalisanBilgileri
