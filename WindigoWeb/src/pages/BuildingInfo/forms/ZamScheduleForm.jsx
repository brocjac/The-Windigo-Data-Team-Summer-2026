import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import {
  zambonis as zambonisApi,
  zamSchedule
} from '../../../data/api'

const initialForm = {
  date: '',
  zamboniId: '',
  notes: ''
}

const recordToForm = (record) => ({
  date: record.zamScheduleDate?.slice(0, 10) ?? '',
  zamboniId: String(record.zamboniId ?? ''),
  notes: record.notes ?? ''
})

function ZamScheduleForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [zambonis, setZambonis] = useState([])
  const [form, setForm] = useState({ ...initialForm })
  const [originalForm, setOriginalForm] = useState(null)
  const [loadedId, setLoadedId] = useState(null)

  const [status, setStatus] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingZambonis, setLoadingZambonis] = useState(true)

  useEffect(() => {
    let cancelled = false

    const loadZambonis = async () => {
      try {
        const data = await zambonisApi.getAll()

        if (!cancelled) {
          setZambonis(data)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load Zambonis:', error)
          setStatus('Failed to load Zambonis.')
        }
      } finally {
        if (!cancelled) {
          setLoadingZambonis(false)
        }
      }
    }

    loadZambonis()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    let cancelled = false

    setForm({ ...initialForm })
    setOriginalForm(null)
    setLoadedId(null)
    setErrors({})
    setStatus('')

    if (!id) {
      setLoading(false)
      return
    }

    const loadSchedule = async () => {
      setLoading(true)

      try {
        const record = await zamSchedule.getById(id)

        if (cancelled) return

        const mappedForm = recordToForm(record)

        setForm(mappedForm)
        setOriginalForm(mappedForm)
        setLoadedId(id)

      } catch (error) {
        if (cancelled) return

        console.error('Failed to load schedule:', error)
        setStatus('Failed to load schedule.')

      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadSchedule()

    return () => {
      cancelled = true
    }
  }, [id])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((current) => ({
      ...current,
      [name]: value
    }))
  }

  const validate = () => {
    const newErrors = {}

    if (!form.date) {
      newErrors.date = 'Schedule date is required.'
    }

    if (!form.zamboniId) {
      newErrors.zamboniId = 'Please select a Zamboni.'
    } else if (
      !zambonis.some(
        (zam) => String(zam.zamboniId) === form.zamboniId
      )
    ) {
      newErrors.zamboniId = 'Please select a valid Zamboni.'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving || loading || loadingZambonis) return

    if (isEditing && loadedId !== id) {
      setStatus('Schedule has not been loaded.')
      return
    }

    if (!validate()) {
      setStatus('Please enter the required information.')
      return
    }

    setSaving(true)
    setStatus('')

    try {
      const newSchedule = {
        zamScheduleDate: form.date,
        notes: form.notes.trim() || null,
        zamboniId: Number(form.zamboniId)
      }

      if (isEditing) {
        await zamSchedule.update(id, newSchedule)

        setOriginalForm({ ...form })
        setStatus('Zamboni schedule updated successfully.')

      } else {
        await zamSchedule.add(newSchedule)

        setForm({ ...initialForm })
        setStatus('Zamboni schedule saved successfully.')
      }

      setErrors({})

    } catch (error) {
      console.error('Failed to save Zamboni schedule:', error)
      setStatus('Failed to save Zamboni schedule.')

    } finally {
      setSaving(false)
    }
  }

  const resetForm = () => {
    if (isEditing && originalForm && loadedId === id) {
      setForm({ ...originalForm })
    } else {
      setForm({ ...initialForm })
    }

    setErrors({})
    setStatus('')
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Zamboni Schedule'
              : 'Zamboni Schedule Form'}
          </h2>
        </div>
      </div>

      <FormCard
        title={
          isEditing
            ? 'Edit Zamboni Schedule'
            : 'Zamboni Schedule'
        }
        description="Assign a Zamboni and worker to a schedule date."
      >
        <form
          className="form-grid"
          onSubmit={handleSubmit}
        >
          <label className="field">
            <span>Date</span>

            <input type="date" name="date" value={form.date} onChange={handleChange} />

            {errors.date && (
              <small>{errors.date}</small>
            )}
          </label>

          <label className="field">
            <span>Zamboni</span>

            <select
              name="zamboniId"
              value={form.zamboniId}
              onChange={handleChange}
            >
              <option value="">
                Select Zamboni
              </option>

              {zambonis.map((zam) => (
                <option
                  key={zam.zamboniId}
                  value={zam.zamboniId}
                >
                  {zam.zamboni1}
                </option>
              ))}
            </select>

            {errors.zamboniId && (
              <small>{errors.zamboniId}</small>
            )}
          </label>

          <label className="field">
            <span>Notes</span>

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
            />
          </label>

          {status && (
            <p
              className={`status ${status.includes('success')
                ? 'status--success'
                : 'status--error'
                }`}
            >
              {status}
            </p>
          )}

          <div className="form-actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={
                saving ||
                loading ||
                loadingZambonis ||
                (isEditing && loadedId !== id)
              }
            >
              <FiSave />
              {saving ? 'Saving...' : isEditing ? 'Update' : 'Save'}
            </button>

            <button
              className="button button--secondary"
              type="button"
              onClick={resetForm}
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

export default ZamScheduleForm