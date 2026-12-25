import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import { rinkMiscMaintenance } from '../../../data/api'

const initialForm = {
  date: '',
  Task: '',
  Notes: ''
}

const recordToForm = (reading) => ({
  date: reading.rinkMiscMaintenanceDate?.slice(0, 10) ?? '',
  Task: reading.task?.trim() ?? '',
  Notes: reading.notes?.trim() ?? ''
})

function RinkMiscMaintenanceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState({ ...initialForm })
  const [originalForm, setOriginalForm] = useState(null)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [loadedId, setLoadedId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setErrors({})
    setStatus('')
    setLoadedId(null)
    setOriginalForm(null)
    setForm({ ...initialForm })

    if (!isEditing) {
      setLoading(false)
      return
    }

    let cancelled = false

    const loadReading = async () => {
      setLoading(true)

      try {
        const reading = await rinkMiscMaintenance.getById(id)
        const mappedForm = recordToForm(reading)

        if (cancelled) return

        setForm(mappedForm)
        setOriginalForm({ ...mappedForm })
        setLoadedId(id)
      }
      catch (error) {
        if (cancelled) return

        console.error('Failed to load reading:', error)
        setStatus('Failed to load reading.')
      }
      finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadReading()

    return () => {
      cancelled = true
    }
  }, [id, isEditing])

  const validate = () => {
    const nextErrors = {}

    if (!form.date) {
      nextErrors.date = 'Date is required.'
    }

    if (!form.Task.trim()) {
      nextErrors.Task = 'Task is required.'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving || loading) return
    if (isEditing && loadedId !== id) return

    if (!validate()) {
      setStatus('Please correct the required fields.')
      return
    }

    setSaving(true)
    setStatus('')

    try {
      const newReading = {
        rinkMiscMaintenanceDate: form.date,
        task: form.Task.trim(),
        notes: form.Notes.trim() || null
      }

      if (isEditing) {
        await rinkMiscMaintenance.update(id, newReading)

        setOriginalForm(recordToForm(newReading))
        setStatus('Reading updated successfully.')
      }
      else {
        await rinkMiscMaintenance.add(newReading)

        setStatus('Reading saved successfully.')
      }
    }
    catch (error) {
      console.error('Failed to save reading:', error)
      setStatus('Failed to save reading.')
    }
    finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (isEditing && originalForm && loadedId === id) {
      setForm({ ...originalForm })
    }
    else {
      setForm({ ...initialForm })
    }

    setErrors({})
    setStatus('Form reset.')
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Rink Miscellaneous Maintenance'
              : 'Rink Miscellaneous Maintenance Form'}
          </h2>
        </div>
      </div>
      <FormCard title="Track miscellaneous rink maintenance" description="Log general maintenance tasks and repairs performed around the rink.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            {errors.date && <small>{errors.date}</small>}
          </label>
          <label className="field">
            <span>Task</span>
            <textarea value={form.Task} onChange={(event) => setForm({ ...form, Task: event.target.value })}/>
            {errors.Task && <small>{errors.Task}</small>}
          </label>
          <label className='field'>
            <span>Notes</span>
            <textarea value={form.Notes} onChange={(event) => setForm({ ...form, Notes: event.target.value })} />
          </label>
          {status && <p className={`status ${status.includes('success') ? 'status--success' : 'status--error'}`}>{status}</p>}
          <div className="form-actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={
                saving || loading || (isEditing && loadedId !== id)
              }
            >
              <FiSave />
              {saving ? 'Saving...' : isEditing ? 'Update' : 'Save'}
            </button>

            <button
              className="button button--secondary"
              type="button"
              onClick={handleReset}
              disabled={saving || loading}
            >
              <FiRotateCcw /> Reset
            </button>

            <button
              className="button button--danger"
              type="button"
              onClick={() => navigate(-1)}
              disabled={saving}
            >
              <FiX /> Cancel
            </button>
          </div>
        </form>
      </FormCard>
    </div>
  )
}

export default RinkMiscMaintenanceForm
