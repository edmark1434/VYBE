export function createSubjectsController({ subjectsService }) {
  return {
    async listSubjects(req, res) {
      const subjects = await subjectsService.listSubjects(req.user.id)
      res.status(200).json({ data: { subjects } })
    },

    async getSubject(req, res) {
      const subject = await subjectsService.getSubject(req.user.id, req.validated.params.subjectId)
      res.status(200).json({ data: { subject } })
    },

    async createSubject(req, res) {
      const subject = await subjectsService.createSubject(req.user.id, req.validated.body)
      res.status(201).json({ data: { subject } })
    },

    async updateSubject(req, res) {
      const subject = await subjectsService.updateSubject(
        req.user.id,
        req.validated.params.subjectId,
        req.validated.body,
      )
      res.status(200).json({ data: { subject } })
    },

    async deleteSubject(req, res) {
      await subjectsService.deleteSubject(req.user.id, req.validated.params.subjectId)
      res.status(200).json({ data: { deleted: true } })
    },

    async listSchedules(req, res) {
      const schedules = await subjectsService.listSchedules(req.user.id)
      res.status(200).json({ data: { schedules } })
    },

    async createSchedule(req, res) {
      const schedule = await subjectsService.createSchedule(req.user.id, req.validated.body)
      res.status(201).json({ data: { schedule } })
    },

    async updateSchedule(req, res) {
      const schedule = await subjectsService.updateSchedule(
        req.user.id,
        req.validated.params.scheduleId,
        req.validated.body,
      )
      res.status(200).json({ data: { schedule } })
    },

    async deleteSchedule(req, res) {
      await subjectsService.deleteSchedule(req.user.id, req.validated.params.scheduleId)
      res.status(200).json({ data: { deleted: true } })
    },
  }
}
