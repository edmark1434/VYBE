import { useState } from 'react'
import { Check, Shield, Timer, Trash2, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/useAuth.js'
import { useFocus } from '../../app/providers/useFocus.js'
import { useSettings } from '../../app/providers/useSettings.js'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { apiClient, getApiErrorMessage } from '../../services/api/apiClient.js'

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'preferences', label: 'Daily Goal' },
  { id: 'timer', label: 'Study Timer' },
  { id: 'account', label: 'Account' },
]

function ProfileSection({ user, onUpdateProfile }) {
  const [fullName, setFullName] = useState(user?.fullName ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '')
  const [savedMessage, setSavedMessage] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSavedMessage('')
    setError('')
    setIsSaving(true)

    try {
      await onUpdateProfile({
        fullName: fullName.trim(),
        email: email.trim(),
        avatarUrl: avatarUrl.trim() || null,
      })
      setSavedMessage('Profile saved.')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update your profile.'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="settings-panel" aria-labelledby="settings-profile-title">
      <div className="settings-panel__heading">
        <div>
          <span className="settings-eyebrow">YOUR DETAILS</span>
          <h2 id="settings-profile-title">Profile</h2>
        </div>
        <UserRound size={23} aria-hidden="true" />
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <div className="settings-profile-photo">
          <div className="settings-avatar" aria-label="Profile picture preview">
            {avatarUrl
              ? <img alt="" src={avatarUrl} />
              : <span aria-hidden="true">{fullName.trim().charAt(0).toUpperCase() || 'S'}</span>}
          </div>
          <div>
            <strong>Account avatar</strong>
            <p>Optionally provide an image URL (https://...) to display as your avatar.</p>
          </div>
        </div>

        <div className="settings-fields">
          <label className="settings-field">
            <span>Full name</span>
            <input
              autoComplete="name"
              maxLength={100}
              onChange={(event) => {
                setFullName(event.target.value)
                setSavedMessage('')
              }}
              required
              value={fullName}
            />
          </label>
          <label className="settings-field">
            <span>Email</span>
            <input
              autoComplete="email"
              onChange={(event) => {
                setEmail(event.target.value)
                setSavedMessage('')
              }}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="settings-field">
            <span>Avatar URL (optional)</span>
            <input
              autoComplete="off"
              onChange={(event) => {
                setAvatarUrl(event.target.value)
                setSavedMessage('')
              }}
              placeholder="https://example.com/avatar.png"
              type="url"
              value={avatarUrl}
            />
          </label>
        </div>

        {error && <p className="settings-error" role="alert">{error}</p>}

        <div className="settings-form__footer">
          {savedMessage && <p className="settings-success" role="status">{savedMessage}</p>}
          <button className="memphis-button" disabled={isSaving} type="submit">
            {isSaving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>
    </section>
  )
}

function PreferencesSection({
  dailyStudyGoalMinutes,
  setDailyStudyGoalMinutes,
  onGoalUpdated,
}) {
  const [goalMinutes, setGoalMinutes] = useState(String(dailyStudyGoalMinutes))
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMessage('')
    setError('')
    setIsSaving(true)

    try {
      await setDailyStudyGoalMinutes(Number(goalMinutes))
      await onGoalUpdated()
      setMessage('Daily focus goal saved.')
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Could not update your daily focus goal.'))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section className="settings-panel" aria-labelledby="settings-preferences-title">
      <div className="settings-panel__heading">
        <div>
          <span className="settings-eyebrow">MAKE IT YOURS</span>
          <h2 id="settings-preferences-title">Daily focus goal</h2>
        </div>
        <Check size={23} aria-hidden="true" />
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>
        <label className="settings-field settings-field--goal">
          <span>Daily focus goal (minutes)</span>
          <input
            max="1440"
            min="1"
            onChange={(event) => {
              setGoalMinutes(event.target.value)
              setMessage('')
            }}
            required
            step="5"
            type="number"
            value={goalMinutes}
          />
          <small>Choose between 1 minute and 1440 minutes (24 hours). Syncs to your account.</small>
        </label>

        {error && <p className="settings-error" role="alert">{error}</p>}

        <div className="settings-form__footer">
          {message && <p className="settings-success" role="status">{message}</p>}
          <button className="memphis-button" disabled={isSaving} type="submit">
            {isSaving ? 'Saving...' : 'Save daily goal'}
          </button>
        </div>
      </form>
    </section>
  )
}

function TimerSection({ timerDurations, setTimerDurations }) {
  const [draft, setDraft] = useState(timerDurations)
  const [message, setMessage] = useState('')
  const durations = [
    { key: 'focus', label: 'Focus session' },
    { key: 'short', label: 'Short break' },
    { key: 'long', label: 'Long break' },
  ]

  function saveTimerSettings(event) {
    event.preventDefault()
    const updatedDurations = Object.fromEntries(
      Object.entries(draft).map(([key, value]) => [key, Number(value)]),
    )
    setTimerDurations(updatedDurations)
    setDraft(updatedDurations)
    setMessage('Timer durations saved on this device.')
  }

  return (
    <section className="settings-panel" aria-labelledby="settings-timer-title">
      <div className="settings-panel__heading">
        <div>
          <span className="settings-eyebrow">FIND YOUR FLOW</span>
          <h2 id="settings-timer-title">Study timer</h2>
        </div>
        <Timer size={23} aria-hidden="true" />
      </div>

      <form className="settings-form" onSubmit={saveTimerSettings}>
        <div className="settings-fields settings-fields--timer">
          {durations.map(({ key, label }) => (
            <label className="settings-field" key={key}>
              <span>{label} (minutes)</span>
              <input
                max="120"
                min="1"
                onChange={(event) => {
                  setDraft((currentDraft) => ({ ...currentDraft, [key]: event.target.value }))
                  setMessage('')
                }}
                required
                step="1"
                type="number"
                value={draft[key]}
              />
            </label>
          ))}
        </div>
        <p className="settings-help">
          Timer defaults are stored locally in your browser and applied to the Focus and Dashboard timers.
        </p>
        <div className="settings-form__footer">
          {message && <p className="settings-success" role="status">{message}</p>}
          <button className="memphis-button" type="submit">Save timer settings</button>
        </div>
      </form>
    </section>
  )
}

function AccountSection({ email, onDeleteAccount }) {
  const navigate = useNavigate()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    setPasswordError('')
    setPasswordMessage('')

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.')
      return
    }

    if (newPassword === currentPassword) {
      setPasswordError('Choose a new password different from your current password.')
      return
    }

    setIsUpdatingPassword(true)
    try {
      await apiClient.patch('/auth/password', {
        currentPassword,
        newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordMessage('Password updated successfully.')
    } catch (requestError) {
      setPasswordError(getApiErrorMessage(requestError, 'Could not update your password.'))
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  async function confirmDeleteAccount() {
    setIsDeleting(true)
    setDeleteError('')
    try {
      await onDeleteAccount()
      navigate('/register', { replace: true })
    } catch (requestError) {
      setDeleteError(getApiErrorMessage(requestError, 'Could not delete your account.'))
      setIsDeleting(false)
    }
  }

  return (
    <>
      <section className="settings-panel" aria-labelledby="settings-account-title">
        <div className="settings-panel__heading">
          <div>
            <span className="settings-eyebrow">ACCOUNT SECURITY</span>
            <h2 id="settings-account-title">Account</h2>
          </div>
          <Shield size={23} aria-hidden="true" />
        </div>

        <div className="settings-account-summary">
          <span>Signed in as</span>
          <strong>{email}</strong>
        </div>

        <form className="settings-form settings-password-form" onSubmit={handlePasswordSubmit}>
          <div>
            <h3>Change password</h3>
            <p>Use a unique password with at least 8 characters.</p>
          </div>
          <div className="settings-fields">
            <label className="settings-field">
              <span>Current password</span>
              <input
                autoComplete="current-password"
                minLength="8"
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                type="password"
                value={currentPassword}
              />
            </label>
            <label className="settings-field">
              <span>New password</span>
              <input
                autoComplete="new-password"
                minLength="8"
                onChange={(event) => setNewPassword(event.target.value)}
                required
                type="password"
                value={newPassword}
              />
            </label>
            <label className="settings-field">
              <span>Confirm new password</span>
              <input
                autoComplete="new-password"
                minLength="8"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
          </div>
          {passwordError && <p className="settings-error" role="alert">{passwordError}</p>}
          {passwordMessage && <p className="settings-success" role="status">{passwordMessage}</p>}
          <button className="memphis-button" disabled={isUpdatingPassword} type="submit">
            {isUpdatingPassword ? 'Updating...' : 'Update password'}
          </button>
        </form>

        <div className="settings-danger-zone">
          <div>
            <h3>Delete account</h3>
            <p>Permanently removes your account and all associated academic data.</p>
          </div>
          <button
            className="settings-delete-button"
            onClick={() => {
              setDeleteError('')
              setIsDeleteDialogOpen(true)
            }}
            type="button"
          >
            <Trash2 size={17} aria-hidden="true" />
            Delete account
          </button>
          {deleteError && <p className="settings-error" role="alert">{deleteError}</p>}
        </div>
      </section>

      {isDeleteDialogOpen && (
        <dialog
          aria-labelledby="delete-account-title"
          className="settings-delete-dialog"
          onCancel={(event) => {
            event.preventDefault()
            setIsDeleteDialogOpen(false)
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              setIsDeleteDialogOpen(false)
            }
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setIsDeleteDialogOpen(false)
          }}
          ref={(dialog) => {
            if (dialog && !dialog.open) dialog.showModal()
          }}
        >
          <span className="settings-eyebrow">ACCOUNT MANAGEMENT</span>
          <h2 id="delete-account-title">Delete account permanently?</h2>
          <p>
            This will permanently delete your account, subjects, schedules, assignments, exams, focus history, and grades.
          </p>
          <div className="settings-delete-dialog__actions">
            <button
              className="memphis-button memphis-button--secondary"
              disabled={isDeleting}
              onClick={() => setIsDeleteDialogOpen(false)}
              type="button"
            >
              Cancel
            </button>
            <button
              className="settings-delete-button"
              disabled={isDeleting}
              onClick={() => void confirmDeleteAccount()}
              type="button"
            >
              {isDeleting ? 'Deleting...' : 'Delete permanently'}
            </button>
          </div>
        </dialog>
      )}
    </>
  )
}

export default function SettingsPage() {
  const { user, updateProfile, deleteAccount } = useAuth()
  const { refreshFocusSummary } = useFocus()
  const {
    dailyStudyGoalMinutes,
    setDailyStudyGoalMinutes,
    timerDurations,
    setTimerDurations,
  } = useSettings()
  const [activeSection, setActiveSection] = useState('profile')

  return (
    <div className="settings-page">
      <WorkspaceSidebar activeSection="settings" />

      <main className="settings-main">
        <div className="settings-content">
          <header className="settings-heading">
            <span className="settings-eyebrow">MAKE YOUR SPACE YOURS</span>
            <h1>Settings</h1>
            <p>Manage your account and preferences.</p>
          </header>

          <div className="settings-sections" role="group" aria-label="Settings sections">
            {SECTIONS.map(({ id, label }) => (
              <button
                aria-pressed={activeSection === id}
                className={activeSection === id
                  ? 'settings-sections__button settings-sections__button--active'
                  : 'settings-sections__button'}
                key={id}
                onClick={() => setActiveSection(id)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>

          {activeSection === 'profile' && (
            <ProfileSection
              onUpdateProfile={updateProfile}
              user={user}
            />
          )}
          {activeSection === 'preferences' && (
            <PreferencesSection
              dailyStudyGoalMinutes={dailyStudyGoalMinutes}
              onGoalUpdated={refreshFocusSummary}
              setDailyStudyGoalMinutes={setDailyStudyGoalMinutes}
            />
          )}
          {activeSection === 'timer' && (
            <TimerSection
              setTimerDurations={setTimerDurations}
              timerDurations={timerDurations}
            />
          )}
          {activeSection === 'account' && (
            <AccountSection
              email={user?.email ?? ''}
              onDeleteAccount={deleteAccount}
            />
          )}
        </div>
      </main>
    </div>
  )
}
