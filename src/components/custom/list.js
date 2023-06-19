import {
  TableRow,
  TableHead,
  TableContainer,
  TableCell,
  TableBody,
  Table
} from '@mui/material'

const List = ({ data = [] }) => {
  return (
    <TableContainer sx={{ marginBottom: '1.5em' }}>
      <Table sx={{ minWidth: 650 }} size="small" aria-label="a dense table">
        <TableHead>
          <TableRow>
            <TableCell>Soru</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {!data.length ? (
            <>No option</>
          ) : (
            data.map((item) => (
              <TableRow
                key={item.InterestQuestionOptionId}
                sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
              >
                <TableCell component="th" scope="row">
                  {item.ItemName}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default List
