import { useEffect, useState } from 'react'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import { glycolMachine } from '../../../data/api'
import { useParams, useNavigate } from 'react-router-dom'

const initialForm = {
  date: '',
  BeforePressureReturnPsi: '',
  BeforePressureOutPsi: '',
  BeforeMeasureLine: '',
  AfterPressureReturnPsi: '',
  AfterPressureOutPsi: '',
  AfterMeasureLine: '',
  GallonsAdded: '',
  Notes: ''
}

function recordToForm(record) {
  return {
    date: record.glycolMachineDate?.split('T')[0] ?? '',
    BeforePressureReturnPsi: record.beforePressureReturnPsi ?? '',
    BeforePressureOutPsi: record.beforePressureOutPsi ?? '',
    BeforeMeasureLine: record.beforeMeasureLine ?? '',
    AfterPressureReturnPsi: record.afterPressureReturnPsi ?? '',
    AfterPressureOutPsi: record.afterPressureOutPsi ?? '',
    AfterMeasureLine: record.afterMeasureLine ?? '',
    GallonsAdded: record.gallonsAdded ?? '',
    Notes: record.notes ?? ''
  }
}

function GlycolMachineForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState(initialForm)
  const [originalForm, setOriginalForm] = useState(initialForm)
  const [loadedId, setLoadedId] = useState(null)

  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false

    setLoadedId(null)
    setOriginalForm(initialForm)
    setForm(initialForm)
    setErrors({})
    setStatus('')
    setLoading(Boolean(id))

    if (!id) return

    const loadRecord = async () => {
      try {
        const record = await glycolMachine.getById(id)

        console.log('Before Measure Line:', JSON.stringify(record.beforeMeasureLine))
        console.log('After Measure Line:', JSON.stringify(record.afterMeasureLine))

        if (cancelled) return

        const loadedForm = recordToForm(record)

        setForm(loadedForm)
        setOriginalForm(loadedForm)
        setLoadedId(id)
      } catch (error) {
        if (!cancelled) {
          console.error('Failed to load record:', error)
          setStatus('Failed to load reading.')
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadRecord()

    return () => {
      cancelled = true
    }
  }, [id])

  const validate = () => {
    const nextErrors = {}

    if (!form.date) {
      nextErrors.date = 'Date is required.'
    }

    if (!form.BeforeMeasureLine) {
      nextErrors.BeforeMeasureLine = 'Please select a line measure.'
    }

    if (!form.AfterMeasureLine) {
      nextErrors.AfterMeasureLine = 'Please select a line measure.'
    }

    const numericFields = [
      'BeforePressureReturnPsi',
      'BeforePressureOutPsi',
      'AfterPressureReturnPsi',
      'AfterPressureOutPsi',
      'GallonsAdded'
    ]

    numericFields.forEach(field => {
      const value = Number(form[field])

      if (
        form[field] === '' ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 2147483647
      ) {
        nextErrors[field] = 'Enter a valid whole number.'
      }
    })

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving || loading || (isEditing && loadedId !== id)) {
      return
    }

    if (!validate()) {
      setStatus('Please correct the required fields.')
      return
    }

    try {
      setSaving(true)
      setStatus('')

      const newReading = {
        glycolMachineDate: form.date,
        beforePressureReturnPsi: Number(form.BeforePressureReturnPsi),
        beforePressureOutPsi: Number(form.BeforePressureOutPsi),
        beforeMeasureLine: form.BeforeMeasureLine,
        afterPressureReturnPsi: Number(form.AfterPressureReturnPsi),
        afterPressureOutPsi: Number(form.AfterPressureOutPsi),
        afterMeasureLine: form.AfterMeasureLine,
        gallonsAdded: Number(form.GallonsAdded),
        notes: form.Notes.trim() || null
      }

      if (isEditing) {
        await glycolMachine.update(id, newReading)

        setOriginalForm({ ...form })
        setStatus('Reading updated successfully.')
      } else {
        await glycolMachine.add(newReading)

        setForm(initialForm)
        setStatus('Reading saved successfully.')
      }

      setErrors({})
    } catch (error) {
      console.error('Failed to save reading:', error)
      setStatus(error.message || 'Failed to save reading.')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (isEditing && loadedId === id) {
      setForm({ ...originalForm })
    } else {
      setForm({ ...initialForm })
    }

    setErrors({})
    setStatus('')
  }

  const formDisabled =
    saving || loading || (isEditing && loadedId !== id)

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>Glycol machine entry</h2>
        </div>
      </div>
      <FormCard title="Glycol machine entry" description="Record glycol system pressures, line level, and glycol added.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} disabled={formDisabled} />
            {errors.date && <small>{errors.date}</small>}
          </label>
          <label className='field'>
            <span>Before Pressure Return Psi</span>
            <input type='number' value={form.BeforePressureReturnPsi} onChange={(event) => setForm({ ...form, BeforePressureReturnPsi: event.target.value })} disabled={formDisabled} />
          </label>
          <label className='field'>
            <span>Before Pressure Out Psi</span>
            <input type='number' value={form.BeforePressureOutPsi} onChange={(event) => setForm({ ...form, BeforePressureOutPsi: event.target.value })} disabled={formDisabled} />
          </label>
          <label className='field'>
            <span>Before Measure Line</span>
            <select value={form.BeforeMeasureLine} onChange={(event) => setForm({ ...form, BeforeMeasureLine: event.target.value })} disabled={formDisabled}>
              <option value="">Select position</option>
              <option value="Above">Above</option>
              <option value="At">At</option>
              <option value="Below">Below</option>
            </select>
            {errors.BeforeMeasureLine && <small>{errors.BeforeMeasureLine}</small>}
          </label>
          <label className='field'>
            <span>After Pressure Return Psi</span>
            <input type='number' value={form.AfterPressureReturnPsi} onChange={(event) => setForm({ ...form, AfterPressureReturnPsi: event.target.value })} disabled={formDisabled} />
          </label>
          <label className='field'>
            <span>After Pressure Out Psi</span>
            <input type='number' value={form.AfterPressureOutPsi} onChange={(event) => setForm({ ...form, AfterPressureOutPsi: event.target.value })} disabled={formDisabled} />
          </label>
          <label className='field'>
            <span>After Measure Line</span>
            <select value={form.AfterMeasureLine} onChange={(event) => setForm({ ...form, AfterMeasureLine: event.target.value })} disabled={formDisabled}>
              <option value="">Select position</option>
              <option value="Above">Above</option>
              <option value="At">At</option>
              <option value="Below">Below</option>
            </select>
          </label>
          <label className='field'>
            <span>Gallons Added</span>
            <input type='number' value={form.GallonsAdded} onChange={(event) => setForm({ ...form, GallonsAdded: event.target.value })} disabled={formDisabled} />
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
              disabled={formDisabled}
            >
              <FiSave />
              {saving ? 'Saving...' : isEditing ? 'Update' : 'Save'}
            </button>

            <button
              className="button button--secondary"
              type="button"
              onClick={handleReset}
              disabled={formDisabled}
            >
              <FiRotateCcw /> Reset
            </button>

            <button
              className="button button--danger"
              type="button"
              onClick={() => navigate('/data-management')}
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

export default GlycolMachineForm
