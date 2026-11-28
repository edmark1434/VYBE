import { useEffect, useState } from 'react'
import { Camera, Check, Shield, Timer, Trash2, UserRound } from 'lucide-react'
import WorkspaceSidebar from '../../components/layout/WorkspaceSidebar.jsx'
import { useSettings } from '../../app/providers/useSettings.js'

const INITIAL_PROFILE = {
  fullName: 'Student Name',
  email: 'student@example.edu',
  studentNumber: '202600001',
}

const INITIAL_PREFERENCES = {
  assignmentReminders: true,
  examinationReminders: true,
  weeklySummary: false,
}

const SECTIONS = [
  { id: 'profile', label: 'Profile' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'timer', label: 'Study Timer' },
  { id: 'account', label: 'Account' },
]

function ProfileSection({ onSave, profile, setProfile, savedMessage, setSavedMessage }) {
  const [avatarUrl, setAvatarUrl] = useState('')
  const [photoError, setPhotoError] = useState('')

  useEffect(() => {
    if (!avatarUrl.startsWith('blob:')) return undefined
    return () => URL.revokeObjectURL(avatarUrl)
  }, [avatarUrl])

  function handlePhotoChange(event) {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setPhotoError('Choose an image file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Choose an image smaller than 5 MB.')
      event.target.value = ''
      return
    }

    setPhotoError('')
    setSavedMessage('')
    setAvatarUrl(URL.createObjectURL(file))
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

      <form
        className="settings-form"
        onSubmit={(event) => {
          event.preventDefault()
          onSave()
        }}
      >
        <div className="settings-profile-photo">
          <div className="settings-avatar" aria-label="Profile picture preview">
            {avatarUrl
              ? <img alt="" src={avatarUrl} />
              : <span aria-hidden="true">{profile.fullName.trim().charAt(0).toUpperCase() || 'S'}</span>}
          </div>
          <div>
            <strong>Profile picture</strong>
            <p>Choose an image up to 5 MB. Preview only.</p>
            <label className="settings-photo-button">
              <Camera size={16} aria-hidden="true" />
              Choose photo
              <input
                accept="image/*"
                aria-label="Choose profile picture"
                onChange={handlePhotoChange}
                type="file"
              />
            </label>
            {photoError && <p className="settings-error" role="alert">{photoError}</p>}
          </div>
        </div>

        <div className="settings-fields">
          <label className="settings-field">
            <span>Full name</span>
            <input
              autoComplete="name"
              maxLength={100}
              onChange={(event) => {
                setProfile({ ...profile, fullName: event.target.value })
                setSavedMessage('')
              }}
              required
              value={profile.fullName}
            />
          </label>
          <label className="settings-field">
            <span>Email</span>
            <input
              autoComplete="email"
              onChange={(event) => {
                setProfile({ ...profile, email: event.target.value })
                setSavedMessage('')
              }}
              required
              type="email"
              value={profile.email}
            />
          </label>
          <label className="settings-field">
            <span>Student number</span>
            <input
              autoComplete="off"
              maxLength={40}
              onChange={(event) => {
                setProfile({ ...profile, studentNumber: event.target.value })
                setSavedMessage('')
              }}
              value={profile.studentNumber}
            />
          </label>
        </div>

        <div className="settings-form__footer">
          {savedMessage && <p className="settings-success" role="status">{savedMessage}</p>}
          <button className="memphis-button" type="submit">Save changes</button>
        </div>
      </form>
    </section>
  )
}

function PreferencesSection({
  dailyStudyGoalMinutes,
  preferences,
  setDailyStudyGoalMinutes,
  setPreferences,
}) {
  const [message, setMessage] = useState('')
  const [goalHours, setGoalHours] = useState(String(dailyStudyGoalMinutes / 60))
  const notifications = [
    { key: 'assignmentReminders', label: 'Assignment due-date reminders' },
    { key: 'examinationReminders', label: 'Upcoming examination reminders' },
    { key: 'weeklySummary', label: 'Weekly study summary' },
  ]

  function updatePreference(key, value) {
    setPreferences((currentPreferences) => ({ ...currentPreferences, [key]: value }))
    setMessage('')
  }

  return (
    <section className="settings-panel" aria-labelledby="settings-preferences-title">
      <div className="settings-panel__heading">
        <div>
          <span className="settings-eyebrow">MAKE IT YOURS</span>
          <h2 id="settings-preferences-title">Preferences</h2>
        </div>
        <Check size={23} aria-hidden="true" />
      </div>

      <form
        className="settings-form"
        onSubmit={(event) => {
          event.preventDefault()
          setDailyStudyGoalMinutes(Number(goalHours) * 60)
          setMessage('Preferences saved for this preview session.')
        }}
      >
        <fieldset className="settings-choice-group">
          <legend>Notifications</legend>
          {notifications.map(({ key, label }) => (
            <label className="settings-toggle" key={key}>
              <span>{label}</span>
              <input
                checked={preferences[key]}
                onChange={(event) => updatePreference(key, event.target.checked)}
                type="checkbox"
              />
            </label>
          ))}
        </fieldset>

        <label className="settings-field settings-field--goal">
          <span>Daily study goal (hours)</span>
          <input
            max="12"
            min="0.5"
            onChange={(event) => {
              setGoalHours(event.target.value)
              setMessage('')
            }}
            required
            step="0.5"
            type="number"
            value={goalHours}
          />
          <small>Choose between 30 minutes and 12 hours.</small>
        </label>

        <div className="settings-form__footer">
          {message && <p className="settings-success" role="status">{message}</p>}
          <button className="memphis-button" type="submit">Save preferences</button>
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
    setMessage('Timer durations saved for this preview session.')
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
        <p className="settings-help">These durations also update the Dashboard focus timer until you refresh.</p>
        <div className="settings-form__footer">
          {message && <p className="settings-success" role="status">{message}</p>}
          <button className="memphis-button" type="submit">Save timer settings</button>
        </div>
      </form>
    </section>
  )
}

function AccountSection({ email }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [deleteMessage, setDeleteMessage] = useState('')

  function handlePasswordSubmit(event) {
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

    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordMessage('Password changes are unavailable in this preview; no password was changed.')
  }

  function finishDeletePreview() {
    setIsDeleteDialogOpen(false)
    setDeleteMessage('Account deletion is unavailable in this preview. No account data was deleted.')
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
          <span className="settings-account-summary__tag">PREVIEW ACCOUNT</span>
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
          <button className="memphis-button" type="submit">Update password</button>
        </form>

        <div className="settings-danger-zone">
          <div>
            <h3>Delete account</h3>
            <p>This action is permanent when account management is connected.</p>
          </div>
          <button
            className="settings-delete-button"
            onClick={() => {
              setDeleteMessage('')
              setIsDeleteDialogOpen(true)
            }}
            type="button"
          >
            <Trash2 size={17} aria-hidden="true" />
            Delete account
          </button>
          {deleteMessage && <p className="settings-success" role="status">{deleteMessage}</p>}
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
          <h2 id="delete-account-title">Delete account?</h2>
          <p>Account deletion is not connected in this preview. No account data will be removed.</p>
          <div className="settings-delete-dialog__actions">
            <button
              className="memphis-button memphis-button--secondary"
              onClick={() => setIsDeleteDialogOpen(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="settings-delete-button" onClick={finishDeletePreview} type="button">
              Confirm preview
            </button>
          </div>
        </dialog>
      )}
    </>
  )
}

export default function SettingsPage() {
  const {
    dailyStudyGoalMinutes,
    setDailyStudyGoalMinutes,
    timerDurations,
    setTimerDurations,
  } = useSettings()
  const [activeSection, setActiveSection] = useState('profile')
  const [profile, setProfile] = useState(INITIAL_PROFILE)
  const [profileSavedMessage, setProfileSavedMessage] = useState('')
  const [preferences, setPreferences] = useState(INITIAL_PREFERENCES)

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
              onSave={() => setProfileSavedMessage('Profile changes saved for this preview session.')}
              profile={profile}
              savedMessage={profileSavedMessage}
              setProfile={setProfile}
              setSavedMessage={setProfileSavedMessage}
            />
          )}
          {activeSection === 'preferences' && (
            <PreferencesSection
              dailyStudyGoalMinutes={dailyStudyGoalMinutes}
              preferences={preferences}
              setDailyStudyGoalMinutes={setDailyStudyGoalMinutes}
              setPreferences={setPreferences}
            />
          )}
          {activeSection === 'timer' && (
            <TimerSection
              setTimerDurations={setTimerDurations}
              timerDurations={timerDurations}
            />
          )}
          {activeSection === 'account' && <AccountSection email={profile.email} />}

          <p className="settings-preview-note">
            Settings are preview-only and are not saved to an account or database.
          </p>
        </div>
      </main>
    </div>
  )
}
