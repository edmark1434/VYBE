export function createGradesController({ gradesService }) {
  return {
    async getSummary(req, res) {
      const summary = await gradesService.getSummary(req.user.id)
      res.status(200).json({ data: summary })
    },

    async listAssessments(req, res) {
      const assessments = await gradesService.listAssessments(req.user.id, req.validated.query)
      res.status(200).json({ data: { assessments } })
    },

    async createAssessment(req, res) {
      const assessment = await gradesService.createAssessment(req.user.id, req.validated.body)
      res.status(201).json({ data: { assessment } })
    },

    async updateAssessment(req, res) {
      const assessment = await gradesService.updateAssessment(
        req.user.id,
        req.validated.params.assessmentId,
        req.validated.body,
      )
      res.status(200).json({ data: { assessment } })
    },

    async deleteAssessment(req, res) {
      await gradesService.deleteAssessment(req.user.id, req.validated.params.assessmentId)
      res.status(200).json({ data: { deleted: true } })
    },

    async createScore(req, res) {
      const score = await gradesService.createScore(
        req.user.id,
        req.validated.params.assessmentId,
        req.validated.body,
      )
      res.status(201).json({ data: { score } })
    },

    async updateScore(req, res) {
      const score = await gradesService.updateScore(
        req.user.id,
        req.validated.params.scoreId,
        req.validated.body,
      )
      res.status(200).json({ data: { score } })
    },

    async deleteScore(req, res) {
      await gradesService.deleteScore(req.user.id, req.validated.params.scoreId)
      res.status(200).json({ data: { deleted: true } })
    },
  }
}
