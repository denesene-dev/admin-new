import { Formik, Form } from 'formik'

export default function AddSurveyQuestionForm() {
  return (
    <Formik
      initialValues={initialValues}
      onSubmit={async (values, { setSubmitting }) => {
        setSubmitting(true)
        setSubmitting(false)
      }}
    >
      {() => <Form></Form>}
    </Formik>
  )
}
