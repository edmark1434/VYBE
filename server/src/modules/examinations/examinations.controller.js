export function createExaminationsController({ examinationsService }) {
  return {
    async listExaminations(req, res) {
      const examinations = await examinationsService.listExaminations(
        req.user.id,
        req.validated.query,
      )
      res.status(200).json({ data: { examinations } })
    },

    async getExamination(req, res) {
      const examination = await examinationsService.getExamination(
        req.user.id,
        req.validated.params.examinationId,
      )
      res.status(200).json({ data: { examination } })
    },

    async createExamination(req, res) {
      const examination = await examinationsService.createExamination(
        req.user.id,
        req.validated.body,
      )
      res.status(201).json({ data: { examination } })
    },

    async updateExamination(req, res) {
      const examination = await examinationsService.updateExamination(
        req.user.id,
        req.validated.params.examinationId,
        req.validated.body,
      )
      res.status(200).json({ data: { examination } })
    },

    async deleteExamination(req, res) {
      await examinationsService.deleteExamination(
        req.user.id,
        req.validated.params.examinationId,
      )
      res.status(200).json({ data: { deleted: true } })
    },
  }
}
