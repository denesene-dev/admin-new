import Head from 'next/head'
import Container from '@/components/layout/content'
import { useEffect, useLayoutEffect, useState } from 'react'
import { apiUrl, checkCookie, findAuthToken } from '@/utils'
import { toast } from 'react-toastify'
import axios from 'axios'
import s from '@/styles/table.module.css'
import { FiSave, FiEdit2 } from 'react-icons/fi'
import {
  Table,
  Tooltip,
  Badge,
  Modal,
  Text,
  Input,
  Textarea,
  Button,
  Switch
} from '@nextui-org/react'
import { hideSidebar } from '@/components/modals/helpers'
import { Autocomplete, TextField } from '@mui/material'

export const getServerSideProps = async (ctx) => {
  await checkCookie(ctx);
  return { props: {} };
}

const ScoreManagement = () => {
  const [scoreTypes, setScoreTypes] = useState([])
  const [scoreGroups, setScoreGroups] = useState([])
  const [visible, setVisible] = useState(false)
  const [token] = findAuthToken()

  const [scoreTypeDesc, setScoreTypeDesc] = useState('')
  const [scoreGroupId, setScoreGroupId] = useState(null)
  const [scoreTypeId, setScoreTypeId] = useState(null)
  const [scoreTypeReportDesc, setScoreTypeReportDesc] = useState('')
  const [negativeScoreTypeReportDesc, setNegativeScoreTypeReportDesc] =
    useState('')
  const [defaultScore, setDefaultScore] = useState('')
  const [scoreCompletionLinkText, setScoreCompletionLinkText] = useState('')
  const [scoreCompletionLink, setScoreCompletionLink] = useState('')
  const [poorScoreReportDesc, setPoorScoreReportDesc] = useState('')
  const [orderNo, setOrderNo] = useState('')
  const [active, setActive] = useState(false)
  const [scoreGainAction, setScoreGainAction] = useState('')
  const [whenGainScore, setWhenGainScore] = useState('')
  const [whenDeleteScore, setWhenDeleteScore] = useState('')

  /**
 * 
 * {
    "ScoreTypeId": 13,
    "ScoreTypeDesc": "Mobil uygulama ilk defa kullanıldı",
    "ScoreTypeEnum": "",
    "ScoreTypeReportDesc": "Mobil Uygulama Kullanımı",
    "NegativeScoreTypeReportDesc": "negatif puan tipi raporu",
    "DefaultScore": 50,
    "ScoreGroupId": 1,
    "ScoreCompletionLink": "puan tamamlama linki",
    "ScoreCompletionLinkText": "puan tamamlama yönergeleri",
    "PoorScoreReportDesc": "neden puanınız eksiktir",
    "ScoreGainAction": "puan kazanım aksiyonları",
    "WhenGainScore": "ne zaman kazanır",
    "WhenDeleteScore": "ne zaman silinir",
    "IsActive": 1,
    "OrderNo": "20"
}
 */

  const init = async () => {
    try {
      const { data: _scoreTypes } = await axios.get(apiUrl('ScoreTypes'), {
        headers: { Authorization: 'Bearer ' + token }
      })

      const { data: _scoreGroups } = await axios.get(apiUrl('GetScoreGroup'), {
        headers: { Authorization: 'Bearer ' + token }
      })

      setScoreTypes(_scoreTypes)
      setScoreGroups(
        _scoreGroups.reduce((acc, group) => {
          acc.push({ value: group?.ScoreGroupId, label: group?.ScoreGroupDesc })
          return acc
        }, [])
      )
    } catch (err) {
      console.error(err)
      toast.error('Bazı bilgiler getirilemedi!')
    }
  }

  useLayoutEffect(() => {
    hideSidebar(visible)
  }, [visible])

  useEffect(() => {
    init()
  }, [])

  const closeHandler = () => {
    setVisible(false)
  }

  const edit = async (rowData) => {
    try {
      const { data } = await axios.get(
        apiUrl(`ScoreTypes?id=${rowData?.ScoreTypeId}`),
        {
          headers: { Authorization: 'Bearer ' + token }
        }
      )

      const formData = data[0]

      setScoreGroupId(formData?.ScoreGroupId)
      setScoreTypeDesc(formData?.ScoreTypeDesc)
      setScoreTypeReportDesc(formData?.ScoreTypeReportDesc)
      setNegativeScoreTypeReportDesc(formData?.NegativeScoreTypeReportDesc)
      setDefaultScore(formData?.DefaultScore)
      setScoreCompletionLinkText(formData?.ScoreCompletionLinkText)
      setScoreCompletionLink(formData?.ScoreCompletionLink)
      setPoorScoreReportDesc(formData?.PoorScoreReportDesc)
      setOrderNo(formData?.OrderNo)
      setScoreGainAction(formData?.ScoreGainAction)
      setWhenGainScore(formData?.WhenGainScore)
      setWhenDeleteScore(formData?.WhenDeleteScore)
      setScoreTypeId(formData?.ScoreTypeId)
      setActive(formData?.IsActive === 1 ?? false)
    } catch (e) {
      console.error(e)
      toast.error('Puan Bilgisi Getirilemedi!')
    } finally {
      setVisible(true)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    try {
      const payload = {
        DefaultScore: defaultScore,
        IsActive: active === true ? 1 : 0,
        NegativeScoreTypeReportDesc: negativeScoreTypeReportDesc,
        OrderNo: Number(orderNo),
        PoorScoreReportDesc: poorScoreReportDesc,
        ScoreCompletionLink: scoreCompletionLink,
        ScoreCompletionLinkText: scoreCompletionLinkText,
        ScoreGainAction: scoreGainAction,
        ScoreGroupId: Number(scoreGroupId),
        ScoreTypeDesc: scoreTypeDesc,
        ScoreTypeEnum: '',
        ScoreTypeId: scoreTypeId,
        ScoreTypeReportDesc: scoreTypeReportDesc,
        WhenDeleteScore: whenDeleteScore,
        WhenGainScore: whenGainScore
      }

      await axios.put(apiUrl('ScoreTypes'), payload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('Puan Tipi Başarıyla Düzenlendi!')

      window.location.reload()
    } catch (e) {
      console.error(e)
      toast.error('Puan Tipi Düzenlenemedi!')
    } finally {
      setVisible(false)
      setScoreGroupId(null)
      setScoreTypeDesc('')
      setScoreTypeReportDesc('')
      setNegativeScoreTypeReportDesc('')
      setDefaultScore('')
      setScoreCompletionLinkText('')
      setScoreCompletionLink('')
      setPoorScoreReportDesc('')
      setOrderNo('')
      setScoreGainAction('')
      setWhenGainScore('')
      setWhenDeleteScore('')
      setScoreTypeId(null)
      setActive(false)
    }
  }

  const handleChange = (e) => {
    const { textContent } = e.target

    if (textContent.length > 0) {
      let { value } = scoreGroups.find((g) => g.label === e.target.textContent)

      setScoreGroupId(value)

      return
    }

    setScoreGroupId(null)
  }

  return (
    <>
      <Head>
        <title>Puan Yönetimi | DNSN Admin</title>
      </Head>
      <Modal closeButton width="75%" open={visible} onClose={closeHandler}>
        <Modal.Header>
          <Text color="secondary" size={18}>
            Puan Tipini{' '}
            <Text b color="secondary" size={18}>
              Düzenleme
            </Text>
          </Text>
        </Modal.Header>
        <Modal.Body>
          <form onSubmit={handleSubmit}>
            <Autocomplete
              fullWidth
              disablePortal
              options={scoreGroups}
              color="purple"
              onChange={handleChange}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Puan Grubu (*)"
                  color="secondary"
                />
              )}
              defaultValue={
                scoreGroupId !== null &&
                scoreGroups.find((g) => g.value === scoreGroupId)?.label
              }
            />
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="flex flex-col gap-4">
                <Input
                  bordered
                  color="secondary"
                  placeholder="Puan Tipi Açıklaması"
                  size="lg"
                  value={scoreTypeDesc}
                  onChange={(e) => setScoreTypeDesc(e.target.value)}
                />
                <Input
                  bordered
                  color="secondary"
                  placeholder="Puan Tipi Raporu"
                  size="lg"
                  value={scoreTypeReportDesc}
                  onChange={(e) => setScoreTypeReportDesc(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    bordered
                    color="secondary"
                    placeholder="Negatif Puan Tipi Raporu"
                    size="lg"
                    value={negativeScoreTypeReportDesc}
                    onChange={(e) =>
                      setNegativeScoreTypeReportDesc(e.target.value)
                    }
                  />
                  <Input
                    bordered
                    color="secondary"
                    placeholder="Puan"
                    size="lg"
                    value={defaultScore}
                    onChange={(e) => setDefaultScore(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    bordered
                    color="secondary"
                    placeholder="Puan Tamamlama Yönergesi"
                    size="lg"
                    value={scoreCompletionLinkText}
                    onChange={(e) => setScoreCompletionLinkText(e.target.value)}
                  />
                  <Input
                    bordered
                    color="secondary"
                    placeholder="Puan Tamamlama Linki"
                    size="lg"
                    value={scoreCompletionLink}
                    onChange={(e) => setScoreCompletionLink(e.target.value)}
                  />
                </div>
                <Input
                  bordered
                  color="secondary"
                  placeholder="Neden Puanınız Eksik"
                  size="lg"
                  value={poorScoreReportDesc}
                  onChange={(e) => setPoorScoreReportDesc(e.target.value)}
                />
                <Input
                  bordered
                  color="secondary"
                  placeholder="Sıra No"
                  size="lg"
                  value={orderNo}
                  onChange={(e) => setOrderNo(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-4 justify-between">
                <Textarea
                  status="secondary"
                  placeholder="Puan Kazanım Aksiyonu"
                  size="lg"
                  className="flex-1"
                  value={scoreGainAction}
                  onChange={(e) => setScoreGainAction(e.target.value)}
                />
                <Textarea
                  status="secondary"
                  placeholder="Ne Zaman Kazanır"
                  size="lg"
                  className="flex-1"
                  value={whenGainScore}
                  onChange={(e) => setWhenGainScore(e.target.value)}
                />
                <Textarea
                  status="secondary"
                  placeholder="Ne Zaman Silinir"
                  size="lg"
                  className="flex-1"
                  value={whenDeleteScore}
                  onChange={(e) => setWhenDeleteScore(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 mt-4">
              <Switch
                color="secondary"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                shadow
              />
              <Text b>Aktif</Text>
            </div>
            <Button
              type="submit"
              className="w-full mt-8 mb-4"
              color="secondary"
              size="lg"
              flat
            >
              <FiSave className="mr-2" size={24} />
              KAYDET
            </Button>
          </form>
        </Modal.Body>
      </Modal>
      <Container title="Puan Yönetimi">
        {!scoreTypes.length ? (
          <>Lütfen Bekleyin!</>
        ) : (
          <Table
            css={{
              height: 'auto',
              minWidth: '100%'
            }}
            color="secondary"
          >
            <Table.Header>
              <Table.Column>Puan Tipi Açıklaması</Table.Column>
              <Table.Column>Puan Tipi Raporu</Table.Column>
              <Table.Column align="center">Puan Grubu</Table.Column>
              <Table.Column align="center">Puan</Table.Column>
              <Table.Column align="center">Sıra</Table.Column>
              <Table.Column align="center">Durum</Table.Column>
              <Table.Column align="center">Düzenle</Table.Column>
            </Table.Header>
            <Table.Body>
              {scoreTypes.map((type, idx) => (
                <Table.Row key={idx}>
                  <Table.Cell>
                    <div className="font-semibold">{type?.ScoreTypeDesc}</div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="font-semibold">
                      {type?.ScoreTypeReportDesc}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center font-semibold">
                      {type?.ScoreGroupDesc}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center font-semibold">
                      {type?.DefaultScore}
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div className="text-center font-semibold">
                      {type?.OrderNo}
                    </div>
                  </Table.Cell>

                  <Table.Cell>
                    <div className="text-center">
                      <Badge
                        color={type?.IsActive === 1 ? 'success' : 'warning'}
                        variant="flat"
                      >
                        {type?.IsActive === 1 ? 'Aktif' : 'Pasif'}
                      </Badge>
                    </div>
                  </Table.Cell>
                  <Table.Cell>
                    <div
                      className={`table-actions color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="primary">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => edit(type)}
                        />
                      </Tooltip>
                    </div>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
            <Table.Pagination shadow noMargin align="center" rowsPerPage={10} />
          </Table>
        )}
      </Container>
    </>
  )
}

export default ScoreManagement
