import {
  TableRow,
  TableHead,
  TableContainer,
  TableCell,
  TableBody,
  Table
} from '@mui/material'
import { FiEdit2 } from 'react-icons/fi'
import { MdOutlineDelete } from 'react-icons/md'
import s from '@/styles/table.module.css'
import axios from 'axios'
import { findAuthToken } from '@/utils'
import { toast } from 'react-toastify'

const List = ({ data = [], setNewOptModal, setItem, isBonus = false }) => {
  const [token] = findAuthToken()

  /*   const editRow = (__) => {
    setNewOptModal(true)
    setItem(__)
  } */

  const deleteRow = async (__) => {
    if (confirm('Silmek istediğinize emin misiniz?')) {
      let fetchUrl = `${process.env.NEXT_PUBLIC_API_URL}${
        !isBonus
          ? '/InterestQuestionOption/' + __?.ItemId
          : '/DeleteBonusQuestion?recordType=3&itemId=' + __?.ItemId
      }`

      try {
        await axios.delete(fetchUrl, {
          headers: {
            Authorization: 'Bearer ' + token
          }
        })
        window.location.reload()
      } catch (e) {
        toast.error('Bir hata oluştu!')
        console.error(e)
      }
    }
  }

  return (
    <>
      <TableContainer sx={{ marginBottom: '1.5em' }}>
        <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
          <TableHead>
            <TableRow>
              <TableCell>Soru</TableCell>
              <TableCell align="right">Aksiyonlar</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.length > 0
              ? data.map((item) => (
                  <TableRow
                    key={item.InterestQuestionOptionId}
                    sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                  >
                    <TableCell component="th" scope="row">
                      {item.ItemName}
                    </TableCell>
                    <TableCell component="th" scope="row" align="right">
                      <div
                        className={`table-actions color-onhover mx-auto cursor-default inline-flex gap-2 w-max px-4 border-solid border transition-all border-gray-300 hover:bg-[#f1f3f5] h-full rounded-lg items-center justify-center py-2 `}
                      >
                        {/*                         <FiEdit2
                          className={`cursor-pointer inline-block transition-all text-slate-400 hover:text-blue-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => editRow(item)}
                        /> */}
                        <MdOutlineDelete
                          className={`cursor-pointer inline-block transition-all text-slate-400 text-lg hover:text-red-500 hover:scale-125 ${s['scale-onhover']}`}
                          onClick={() => deleteRow(item)}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              : null}
          </TableBody>
        </Table>
      </TableContainer>
      {!data.length ? (
        <i className="text-center py-4 block mb-4">Hiç seçenek eklenmemiş.</i>
      ) : null}
    </>
  )
}

export default List
