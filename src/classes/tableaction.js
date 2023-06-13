import { toast } from 'react-toastify'

export default class TableActions {
  static $test(i) {
    return alert(JSON.stringify(i))
  }

  static async delete({ InterestQuestionId: id }, token) {
    if (confirm('Silmek istediğinize emin misiniz?')) {
      const conf = {
        method: 'delete',
        headers: {
          Authorization: 'Bearer ' + token
        }
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/InterestQuestion/${id}`,
        conf
      )

      if (response.status === 200) {
        toast.success('Başarıyla silindi!')
        return setTimeout(() => window.location.reload(), 2000)
      }

      return toast.error('Satır silinemedi!')
    }
  }
}
