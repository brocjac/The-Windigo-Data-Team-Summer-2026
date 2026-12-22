import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import { rinkDesHvacFilter } from '../../../data/api'

const filterSizes = ['24x24', '20x20', '18x24']

const initialForm = {
  ChangeDate: '',

  _24x24Changed: 'No',
  _24x24Mode: 'none',
  _24x24Amount: '',

  _20x20Changed: 'No',
  _20x20Mode: 'none',
  _20x20Amount: '',

  _18x24Changed: 'No',
  _18x24Mode: 'none',
  _18x24Amount: '',

  Notes: ''
}

function recordToForm(record) {
  return {
    ...initialForm,

    ChangeDate: record.rinkChangeDate?.split('T')[0] ?? '',

    _24x24Changed: record._24x24Changed ?? 'No',
    _20x20Changed: record._20x20Changed ?? 'No',
    _18x24Changed: record._18x24Changed ?? 'No',

    Notes: record.notes ?? ''
  }
}

function RinkHvacFilter() {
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

  const validate = () => {
    const nextErrors = {}

    if (!form.ChangeDate) {
      nextErrors.ChangeDate = 'Date is required.'
    }

    filterSizes.forEach(size => {
      const modeKey = `_${size}Mode`
      const amountKey = `_${size}Amount`
      const amount = Number(form[amountKey])

      if (form[modeKey] !== 'none') {
        if (form[amountKey] === '') {
          nextErrors[amountKey] = 'Enter an inventory amount.'
        } else if (
          !Number.isInteger(amount) ||
          amount < 0 ||
          amount > 2147483647
        ) {
          nextErrors[amountKey] = 'Enter a valid inventory amount.'
        }
      }
    })

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  useEffect(() => {
    let cancelled = false

    setLoadedId(null)
    setOriginalForm(initialForm)
    setForm(initialForm)
    setErrors({})
    setStatus('')
    setLoading(Boolean(id))

    if (!id) {
      console.warn('No record ID provided')
      return
    }

    const loadRecord = async () => {
      try {

        console.log('Requested ID:', id)

        const record = await rinkDesHvacFilter.getById(id)

        console.log('API response:', record)

        if (cancelled) return

        const loadedForm = recordToForm(record)

        console.log('Mapped form:', loadedForm)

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

  const updateField = (key, value) => {
    setForm(previous => ({
      ...previous,
      [key]: value
    }))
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

      const record = {
        rinkChangeDate: form.ChangeDate,
        notes: form.Notes.trim() || null
      }

      filterSizes.forEach(size => {
        const mode = form[`_${size}Mode`]

        record[`changed${size}`] =
          form[`_${size}Changed`]

        record[`inventory${size}Mode`] = mode

        record[`inventory${size}Amount`] =
          mode === 'none'
            ? 0
            : Number(form[`_${size}Amount`])
      })

      if (isEditing) {
        await rinkDesHvacFilter.update(id, record)

        const updatedForm = { ...form }

        filterSizes.forEach(size => {
          updatedForm[`_${size}Mode`] = 'none'
          updatedForm[`_${size}Amount`] = ''
        })

        setForm(updatedForm)
        setOriginalForm(updatedForm)
        setStatus('Reading updated successfully.')
      } else {
        await rinkDesHvacFilter.add(record)

        setForm(initialForm)
        setStatus('Reading saved successfully.')
      }

      setErrors({})
    } catch (error) {
      console.error('Failed to save record:', error)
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

  const formDisabled = saving || loading || (isEditing && loadedId !== id)

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>Rink Des HVAC Form</h2>
        </div>
      </div>
      <FormCard title="Rink HVAC Filters" description="Record filter changes and update filter inventory.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>

            <input
              type="date"
              value={form.ChangeDate}
              onChange={event =>
                updateField('ChangeDate', event.target.value)
              }
              disabled={formDisabled}
            />

            {errors.ChangeDate && (
              <small>{errors.ChangeDate}</small>
            )}
          </label>
          {filterSizes.map(size => {
            const changedKey = `_${size}Changed`
            const modeKey = `_${size}Mode`
            const amountKey = `_${size}Amount`

            return (
              <div className="groupField" key={size}>

                <label className="field">
                  <span>{size} Filter Changed?</span>

                  <select
                    value={
                      form[changedKey] === 'Fixed + Changed'
                        ? 'Fixed'
                        : form[changedKey]
                    }
                    onChange={event =>
                      updateField(changedKey, event.target.value)
                    }
                    disabled={formDisabled}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                    <option value="Down">Down</option>
                    <option value="Fixed">Fixed</option>
                  </select>
                </label>

                {(form[changedKey] === 'Fixed' ||
                  form[changedKey] === 'Fixed + Changed') && (

                    <label className="field">
                      <span>Was Filter Changed?</span>

                      <select
                        value={
                          form[changedKey] === 'Fixed + Changed'
                            ? 'Yes'
                            : 'No'
                        }
                        onChange={event =>
                          updateField(
                            changedKey,
                            event.target.value === 'Yes'
                              ? 'Fixed + Changed'
                              : 'Fixed'
                          )
                        }
                        disabled={formDisabled}
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </label>
                  )}

                <label className="field">
                  <span>Inventory Action</span>

                  <select
                    value={form[modeKey]}
                    onChange={event => {
                      const mode = event.target.value

                      setForm(previous => ({
                        ...previous,
                        [modeKey]: mode,
                        [amountKey]: ''
                      }))
                    }}
                    disabled={formDisabled}
                  >
                    <option value="none">
                      No Inventory Change
                    </option>

                    <option value="add">
                      Add to Current Inventory
                    </option>

                    <option value="set">
                      Set Exact Inventory
                    </option>
                  </select>
                </label>

                {form[modeKey] !== 'none' && (
                  <label className="field">
                    <span>
                      {form[modeKey] === 'add'
                        ? 'Amount Received'
                        : 'Exact Inventory Amount'}
                    </span>

                    <input
                      type="number"
                      min="0"
                      max="2147483647"
                      step="1"
                      value={form[amountKey]}
                      onChange={event =>
                        updateField(amountKey, event.target.value)
                      }
                      disabled={formDisabled}
                    />

                    {errors[amountKey] && (
                      <small>{errors[amountKey]}</small>
                    )}
                  </label>
                )}
              </div>
            )
          })}
          <label className="field">
            <span>Notes</span>

            <textarea
              value={form.Notes}
              onChange={event =>
                updateField('Notes', event.target.value)
              }
              disabled={formDisabled}
            />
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

export default RinkHvacFilter
