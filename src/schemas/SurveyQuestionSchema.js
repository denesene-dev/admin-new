import * as yup from 'yup'

export const initialValues = {}

export const validationSchema = yup.object({
  Question: yup.string().required(),
  OrderNo: yup.number(),
  Score: yup.number(),
  Sex: yup.string(),
  OptionComponentType: yup.string().required(),
  OptionDirection: yup.string().required(),
  AnswerType: yup.string().required(),
  OptionDirection: yup.string().required(),
  ValueType: yup.string().required()
})
