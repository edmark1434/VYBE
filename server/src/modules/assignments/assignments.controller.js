export function createAssignmentsController({ assignmentsService }) {
  return {
    async listAssignments(req, res) {
      const assignments = await assignmentsService.listAssignments(
        req.user.id,
        req.validated.query,
      )
      res.status(200).json({ data: { assignments } })
    },

    async getAssignment(req, res) {
      const assignment = await assignmentsService.getAssignment(
        req.user.id,
        req.validated.params.assignmentId,
      )
      res.status(200).json({ data: { assignment } })
    },

    async createAssignment(req, res) {
      const assignment = await assignmentsService.createAssignment(
        req.user.id,
        req.validated.body,
      )
      res.status(201).json({ data: { assignment } })
    },

    async updateAssignment(req, res) {
      const assignment = await assignmentsService.updateAssignment(
        req.user.id,
        req.validated.params.assignmentId,
        req.validated.body,
      )
      res.status(200).json({ data: { assignment } })
    },

    async deleteAssignment(req, res) {
      await assignmentsService.deleteAssignment(
        req.user.id,
        req.validated.params.assignmentId,
      )
      res.status(200).json({ data: { deleted: true } })
    },
  }
}
