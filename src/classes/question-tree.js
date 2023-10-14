class QuestionTree {
  data = []

  constructor(data) {
    this.data = data
  }

  get getAll() {
    return this.data
  }

  get brands() {
    return this.data.filter(
      (row) => row.RecordType == 1 && row.ItemItemId === 0
    )
  }

  brandSurveys(source, brandRow) {
    return source.filter((row) => row.ItemItemId === brandRow.ItemId)
  }

  surveyQuestions(source, surveyRow) {
    return source.filter(
      (row) => row.ItemItemId === surveyRow.ItemId && row.RecordType === 2
    )
  }
}

export default QuestionTree
