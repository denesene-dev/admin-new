import Head from 'next/head'
import { nanoid } from 'nanoid'
import { hideSidebar } from '@/components/modals/helpers'
import Container from '@/components/layout/content'
import {
  Button,
  Input,
  Table,
  Tooltip,
  Modal,
  Text,
  Checkbox,
  Textarea
} from '@nextui-org/react'
import s from '@/styles/table.module.css'
import { getServerSideData } from '@/utils/serverSideData'
import { apiUrl, checkCookie, findAuthToken, title } from '@/utils'
import { MdOutlineDelete, MdQueryStats, MdChecklist } from 'react-icons/md'
import { FiEdit2, FiSave } from 'react-icons/fi'
import { BiStats } from 'react-icons/bi'
import { useEffect, useState, useLayoutEffect } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'

const Projects = ({ data }) => {
  const t = 'Projeler'
  const pageTitle = title(t)
  const [token] = findAuthToken()
  const [selectedProject, setSelectedProject] = useState([])
  const [projectName, setprojectName] = useState('')
  const [editProjectName, setEditProjectName] = useState('')
  const [workOrderDate, setWorkOrderDate] = useState('')
  const [quantity, setQuantity] = useState('')
  const [forwarded, setForwarded] = useState(null)
  const [labeled, setLabeled] = useState(null)
  const [produced, setProduced] = useState(null)
  const [description, setDescription] = useState('')
  const [deletableprojectID, setDeletableprojectID] = useState('')
  const [editableprojectID, setEditableprojectID] = useState('')

  const [visible, setVisible] = useState(false)
  const [editVisible, setEditVisible] = useState(false)
  const [delVisible, setDelVisible] = useState(false)
  const [workOrderVisible, setWorkOrderVisible] = useState(false)

  useLayoutEffect(() => {
    hideSidebar(delVisible)
  }, [delVisible])

  useLayoutEffect(() => {
    hideSidebar(editVisible)
  }, [editVisible])

  useLayoutEffect(() => {
    hideSidebar(visible)
  }, [visible])

  useLayoutEffect(() => {
    hideSidebar(workOrderVisible)
  }, [workOrderVisible])

  const payload = {
    ProjectName: projectName,
    __KEY__: nanoid()
  }
  const editPayload = {
    ProjectName: editProjectName,
    ProjectId: editableprojectID
  }

  const workOrderPayload = {
    ProcessOrderId: null,
    OrderDate: workOrderDate,
    ProjectId: selectedProject.ProjectId,
    Quantity: quantity,
    Forwarded: forwarded,
    Labeled: labeled,
    Produced: produced,
    Description: description
  }
  const handleDatePicker = (e) => {
    const inputDateString = e.target.value
    let svalue = null

    if (inputDateString.length > 0) {
      const dateObject = new Date(inputDateString)

      dateObject.setUTCHours(21)
      dateObject.setUTCMinutes(0)
      dateObject.setUTCSeconds(0)
      dateObject.setUTCMilliseconds(0)

      svalue = dateObject.toISOString()
    }

    setWorkOrderDate(svalue)
  }
  const handleprojectSubmit = async () => {
    try {
      await axios.post(apiUrl(`PostProject/`), payload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('Proje başarıyla kaydedildi!')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }
  const handleEditprojectSubmit = async () => {
    try {
      await axios.put(apiUrl(`PutProject`), editPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('Proje başarıyla düzenlendi!')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  const handleWorkOrderSubmit = async () => {
    try {
      await axios.post(apiUrl(`/PostProcessOrder`), workOrderPayload, {
        headers: { Authorization: 'Bearer ' + token }
      })

      toast.success('İş Emri başarıyla kaydedildi')
      window.location.reload()
    } catch (e) {
      toast.error(
        'Bir sorunla karşılaştık, ne sen sör ne ben söylim. Ama konsola bakabiliriz'
      )
      console.error('Error details: ', e)
    }
  }

  const closeHandler = () => {
    setVisible(false)
  }
  const closeDelHandler = () => {
    setDelVisible(false)
  }
  const closeWorkOrderHandler = () => {
    setWorkOrderVisible(false)
  }
  const closeEditHandler = () => {
    setEditVisible(false)
  }

  return (
    <>
      <Head>
        <title>{pageTitle}</title>
      </Head>
      <Container
        title={t}
        endContent={
          <>
            {/* <div>
              <Input
                underlined
                contentLeft={<MdQueryStats className="text-[#7408a6]" />}
                placeholder="Proje Arayın"
                type="search"
              />
            </div> */}

            <Button
              icon={<BiStats size={20} fill="currentColor" />}
              color="secondary"
              flat
              onClick={() => setVisible(true)}
            >
              Proje Ekle
            </Button>
          </>
        }
      >
        <Modal
          closeButton
          blur
          aria-labelledby="modal-title"
          open={workOrderVisible}
          onClose={closeWorkOrderHandler}
        >
          <Modal.Header>
            <h4 className="text-[#7408a6]">{selectedProject?.ProjectName}</h4>
          </Modal.Header>
          <Modal.Body className="flex items-center justify-center">
            <div className="w-full">
              <Input
                color="secondary"
                clearable
                fullWidth
                bordered
                label="İş Emri Tarihi"
                type="date"
                onChange={handleDatePicker}
              />
            </div>
            <Checkbox.Group
              label="Ürün İşlemleri"
              orientation="horizontal"
              color="secondary"
              className="mt-2"
            >
              <Checkbox
                onChange={(isChecked) => setProduced(isChecked ? 1 : 0)}
                value={produced}
              >
                Üret
              </Checkbox>
              <Checkbox
                onChange={(isChecked) => setLabeled(isChecked ? 1 : 0)}
                value={labeled}
              >
                Etiketle
              </Checkbox>
              <Checkbox
                onChange={(isChecked) => setForwarded(isChecked ? 1 : 0)}
                value={forwarded}
              >
                Sevket
              </Checkbox>
            </Checkbox.Group>
            <Input
              type="number"
              min={0}
              color="secondary"
              clearable
              fullWidth
              bordered
              label="Adet"
              onChange={(e) => {
                setQuantity(e.target.value)
                console.log(quantity)
              }}
            />
            <div className="mt-5 w-full">
              <Textarea
                fullWidth
                labelPlaceholder="İş Emri Açıklaması"
                status="secondary"
                onChange={(e) => {
                  setDescription(e.target.value)
                }}
              />
            </div>
          </Modal.Body>
          <Modal.Footer className="flex items-center justify-center">
            <Button auto flat color="error" onPress={closeWorkOrderHandler}>
              Vazgeç
            </Button>
            <Button auto flat color="success" onPress={handleWorkOrderSubmit}>
              Kaydet
            </Button>
          </Modal.Footer>
        </Modal>
        <Modal
          closeButton
          blur
          aria-labelledby="modal-title"
          open={delVisible}
          onClose={closeDelHandler}
        >
          <Modal.Body className="flex items-center justify-center">
            <Text id="modal-title" size={18}>
              Silmek istediğinize emin misiniz?
            </Text>
          </Modal.Body>
          <Modal.Footer className="flex items-center justify-center">
            <Button auto flat color="error" onPress={closeDelHandler}>
              Vazgeç
            </Button>
            <Button
              auto
              flat
              color="warning"
              onPress={async () => {
                await axios.delete(
                  apiUrl(`/DeleteProject?projectId=${deletableprojectID}`),
                  {
                    headers: { Authorization: 'Bearer ' + token }
                  }
                )

                toast.success('Proje başarıyla silindi!')
                window.location.reload()
              }}
            >
              Eminim
            </Button>
          </Modal.Footer>
        </Modal>
        <Modal
          closeButton
          blur
          aria-labelledby="modal-title"
          open={visible}
          onClose={closeHandler}
        >
          <Modal.Header>
            <h4 className="text-[#7408a6]">Yeni Proje Ekle</h4>
          </Modal.Header>
          <Modal.Body>
            <Input
              bordered
              placeholder="Proje Adı"
              color="secondary"
              onChange={(e) => setprojectName(e.target.value)}
            />
            <Button flat color="secondary" onClick={handleprojectSubmit}>
              <FiSave className="mr-2" />
              KAYDET
            </Button>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
        <Modal
          closeButton
          blur
          aria-labelledby="modal-title"
          open={editVisible}
          onClose={closeEditHandler}
        >
          <Modal.Header>
            <h4 className="text-[#7408a6]">Proje Düzenle</h4>
          </Modal.Header>
          <Modal.Body>
            <Input
              bordered
              placeholder="Proje Adı"
              color="secondary"
              onChange={(e) => setEditProjectName(e.target.value)}
            />
            <Button flat color="secondary" onClick={handleEditprojectSubmit}>
              <FiEdit2 className="mr-2" />
              DÜZENLE
            </Button>
          </Modal.Body>
          <Modal.Footer></Modal.Footer>
        </Modal>
        <Table
          aria-label="Example table with static content"
          css={{
            height: 'auto',
            minWidth: '100%'
          }}
        >
          <Table.Header>
            <Table.Column>Proje Adı</Table.Column>
            <Table.Column align="center">İş Emirleri</Table.Column>
            <Table.Column align="center">Aksiyonlar</Table.Column>
          </Table.Header>
          <Table.Body>
            {data.map((project) => (
              <Table.Row key={project?.ProjectId}>
                <Table.Cell>
                  <div className="font-semibold text-slate-900">
                    {project?.ProjectName}
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="flex items-center justify-center">
                    <Button
                      flat
                      color="secondary"
                      size="sm"
                      onClick={() => {
                        setWorkOrderVisible(true)
                        setSelectedProject(project)
                      }}
                    >
                      <MdChecklist className="mr-1" />
                      İş Emri Ekle
                    </Button>
                  </div>
                </Table.Cell>
                <Table.Cell>
                  <div className="text-center">
                    <div
                      className={`table-actions text-center color-onhover mx-auto cursor-default flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2`}
                    >
                      <Tooltip content="Düzenle" color="success">
                        <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-green-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setEditVisible(true)
                            setEditableprojectID(project.ProjectId)
                          }}
                        />
                      </Tooltip>
                      <Tooltip content="Sil" color="error">
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => {
                            setDelVisible(true)
                            setDeletableprojectID(project.ProjectId)
                          }}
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
      </Container>
    </>
  )
}

export const getServerSideProps = async (ctx) => {
  const isAuthorized = await checkCookie(ctx);
  if (!isAuthorized) return { props: {} }; 

  return await getServerSideData('GetProjects')
}

export default Projects
