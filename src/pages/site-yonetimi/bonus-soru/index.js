import { useEffect, useState } from 'react'
import { apiUrl, findAuthToken } from '@/utils'
import { HiOutlineViewGridAdd } from 'react-icons/hi'
import axios from 'axios'
import { Button, Modal, Input, Text } from '@nextui-org/react'
import Container from '@/components/layout/content'
import { useRouter } from 'next/router'
import Head from 'next/head'
import { hideSidebar } from "@/components/modals/helpers";
import { toast } from 'react-toastify'

const inputProps = {
  clearable: true,
  flat: true,
  fullWidth: true,
  color: "secondary",
  size: "lg",
  status: "secondary"
}

const BonusQuestionPage = () => {

  const router = useRouter();
  const [token] = findAuthToken()

  const [state, setState] = useState([]);
  const [visible, setVisible] = useState(false);
  const [binaryData, setBinaryData] = useState(null)
  const [preview, setPreview] = useState(null)

  // form data
  const [Name, SetName] = useState("");
  const [HeaderName, SetHeaderName] = useState("");
  const [TotalScore, SetTotalScore] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {

    const controller = new AbortController();

    const fetchBonusQuestions = async () => {
      try {
        const { data } = await axios.get(
          process.env.NEXT_PUBLIC_API_URL +
            '/InterestQuestion/GetBonusQuestionTree',
          {
            headers: {
              Authorization: `Bearer ${token}`
            },
            signal: controller.signal
          }
        )

        const findHeaders = data?.filter(i => i.RecordType == "1");

        if (data.length && findHeaders.length) setState(findHeaders);

      } catch (e) {
        if (axios.isCancel(e)) {
          return console.error("Request cancelled because component unmounted.");          
        }

        console.error(e);
        alert("an error has occurred, please check out console");
      }
    }

    fetchBonusQuestions();

    return () => {
      controller.abort();
    }

  }, []);

  useEffect(() => {
    hideSidebar(visible);
  }, [visible])

  const modalCloseHandler = () => {
    setVisible(false);
  }

  const handleFileChange = (event) => {
    const file = event.target.files[0]
    const formData = new FormData()
    const fileReader = new FileReader()

    fileReader.onload = (event) => {
      const result = event.target.result
      setPreview(result)
    }

    fileReader.readAsBinaryString(file)

    formData.append('image', file)
    setBinaryData(formData)
  }

  const handleSubmit = async () => {
    setLoading(true);

    try {

      console.log(Name, HeaderName, TotalScore, binaryData);
      console.log(!Name || !HeaderName || TotalScore || !preview);
      
      if (!Name || !HeaderName || !TotalScore || !preview) 
        throw new Error("Lütfen tüm alanları eksiksiz doldurun ve tekrar gönderin!");
      
      const formData = { Name, HeaderName, TotalScore, Id: "", InterestTypeId: 5 };

      const { status, data } = await axios.post(process.env.NEXT_PUBLIC_API_URL + "/Interest", formData, {
        headers: {
          Authorization: "Bearer " + token 
        }
      });

      const { Id } = data;

      if (status == 201 && typeof Id !== "undefined") {
        const { status } = await axios.post(apiUrl("PostInterestImage/" + Id), binaryData, {
          headers: { Authorization: "Bearer " + token }
        });

        if (status != 201) throw new Error("Resim yüklenemedi.");

        toast.success("Yeni başlık başarıyla yüklendi.");

        setTimeout(() => {
          router.reload();
        }, 1000);

      } else {
        throw new Error("Yeni soru eklenirken bir hata oluştu!");
      }

    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
      SetName("");
      SetHeaderName("");
      SetTotalScore("");
      setBinaryData(null);
      setPreview(null);
      setVisible(false);
    }
  }

  return (
    <>
      <Head>
        <title>Bonus Soru</title>
      </Head>
      <Modal
        closeButton
        aria-labelledby="modal-title"
        open={visible}
        onClose={modalCloseHandler}
      >
        <Modal.Header>
          <Text id="modal-title" size={18}>
            Yeni Ana Başlık Ekle
          </Text>
        </Modal.Header>
        <Modal.Body className={`${loading ? "pointer-events-none opacity-40 transition" : "transition"}`}>
          <Input
            {...inputProps}
            placeholder="Başlık Adı"
            value={Name}
            onChange={e => SetName(e.target.value)}
          />
          <Input
           {...inputProps}
            placeholder="Ekran Başlık Adı"
            value={HeaderName}
            onChange={e => SetHeaderName(e.target.value)}
          />
          <Input
            {...inputProps}
            placeholder="Toplam Puan"
            value={TotalScore}
            onChange={e => SetTotalScore(e.target.value)}
          />
          <div
            className="flex justify-between w-full flex-col gap-3"
            style={{
              padding: binaryData !== null ? '0 1em' : '0',
              alignItems: binaryData !== null ? 'center' : 'flex-start'
            }}
          >
            <input type="file" onChange={handleFileChange} />
            {preview && (
              <div className="w-[250px] h-full overflow-hidden rounded-2xl">
                <img
                  src={`data:image/jpeg;base64,${btoa(preview)}`}
                  alt="Uploaded"
                  className="object-fit w-full h-full"
                />
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button className="w-full" onClick={handleSubmit}>
            Başlığı Kaydet
          </Button>
        </Modal.Footer>
      </Modal>
      <Container title="Bonus Soru" endContent={
          <Button
            icon={<HiOutlineViewGridAdd size={24} fill="currentColor" />}
            color="secondary"
            flat
            onClick={() => setVisible(true)}
          >
            Bonus Ekle
          </Button>
        }>
      {state.length > 0 ? (
        <section className='flex flex-wrap gap-4 items-center justify-center w-full h-auto py-20'>
          {state.map(item => (
            <div key={item.ItemId} /*onClick={() => router.push("/site-yonetimi/bonus-soru/" + item.InterestId)}*/ style={{ border: "2px dashed #7408a6" }} className='rounded-2xl px-4 py-8 min-w-[240px] inline-flex items-center justify-center cursor-pointer hover:bg-[#7408a6] hover:text-white transition-all hover:slace-105 hover:shadow-2xl hover:z-10 focus:bg-[#740816] focus:text-white text-slate-800 select-none dark:text-slate-200 '>
              <strong>{item.ItemName}</strong>
            </div>
          ))}
        </section>    
      ) : (
        <div className='flex flex-wrap gap-8 items-center justify-center w-full h-auto py-20'>
          {Array(3).fill().map(i => <div key={i} style={{ border: "1px solid #888" }} className='rounded-2xl w-[240px] h-[120px] bg-gray-100 animate-bounce inline-flex items-center justify-center cursor-not-allowed'>
            <span className="w-2/5 rounded-xl h-[16px] inline-block bg-gray-500 animate-pulse" />
          </div>)}
        </div>
      )}
    </Container>
    </>
  )
}

export default BonusQuestionPage
