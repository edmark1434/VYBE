export function createFocusController({ focusService }) {
  return {
    async getSummary(req, res) {
      const summary = await focusService.getSummary(req.user.id, req.validated.query)
      res.status(200).json({ data: summary })
    },

    async listSessions(req, res) {
      const sessions = await focusService.listSessions(req.user.id, req.validated.query)
      res.status(200).json({ data: { sessions } })
    },

    async startSession(req, res) {
      const session = await focusService.startSession(req.user.id, req.validated.body)
      res.status(201).json({ data: { session } })
    },

    async finishSession(req, res) {
      const session = await focusService.finishSession(
        req.user.id,
        req.validated.params.sessionId,
        req.validated.body,
      )
      res.status(200).json({ data: { session } })
    },
  }
}
