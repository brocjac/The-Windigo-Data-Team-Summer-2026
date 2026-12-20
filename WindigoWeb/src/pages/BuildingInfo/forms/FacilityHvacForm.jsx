import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import { facilityHvacFilter } from '../../../data/api'

const filterSizes = ['20x25', '20x20', '16x22']

const initialForm = {
  ChangeDate: '',

  _20x25Changed: 'No',
  _20x25Mode: 'none',
  _20x25Amount: '',

  _20x20Changed: 'No',
  _20x20Mode: 'none',
  _20x20Amount: '',

  _16x22Changed: 'No',
  _16x22Mode: 'none',
  _16x22Amount: '',

  Notes: ''
}


function recordToForm(record) {
  return {
    ...initialForm,

    ChangeDate: record.facilityChangeDate?.split('T')[0] ?? '',

    _20x25Changed: record._20x25Changed ?? 'No',
    _20x20Changed: record._20x20Changed ?? 'No',
    _16x22Changed: record._16x22Changed ?? 'No',

    Notes: record.notes ?? ''
  }
}

function FacilityHvacFilter() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [loadedId, setLoadedId] = useState(null)

  const isEditing = Boolean(id)

  const [form, setForm] = useState({ ...initialForm })
  const [originalForm, setOriginalForm] = useState(null)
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
      const mode = form[`_${size}Mode`]
      const amount = form[`_${size}Amount`]

      if (
        mode !== 'none' &&
        (
          amount === '' ||
          !Number.isInteger(Number(amount)) ||
          Number(amount) < 0 ||
          Number(amount) > 2147483647
        )
      ) {
        nextErrors[`_${size}Amount`] =
          'Enter a valid inventory amount.'
      }
    })

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  useEffect(() => {
    let cancelled = false

    setLoadedId(null)
    setOriginalForm(null)
    setForm({ ...initialForm })
    setErrors({})
    setStatus('')
    setLoading(false)

    if (!id) return

    const loadRecord = async () => {
      try {
        setLoading(true)

        const record =
          await facilityHvacFilter.getById(id)

        if (cancelled) return

        const loadedForm = recordToForm(record)

        setForm(loadedForm)
        setOriginalForm(loadedForm)
        setLoadedId(id)
      }
      catch (error) {
        if (cancelled) return

        console.error(error)
        setStatus('Failed to load record.')
      }
      finally {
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

    if (
      saving ||
      loading ||
      (isEditing && loadedId !== id)
    ) {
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
        facilityChangeDate: form.ChangeDate,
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
        await facilityHvacFilter.update(id, record)

        const updatedForm = { ...form }

        filterSizes.forEach(size => {
          updatedForm[`_${size}Mode`] = 'none'
          updatedForm[`_${size}Amount`] = ''
        })

        setForm(updatedForm)
        setOriginalForm(updatedForm)

        setStatus('Record updated successfully.')
      }
      else {
        await facilityHvacFilter.add(record)
        setForm({ ...initialForm })
        setStatus('Record saved successfully.')
      }

      setErrors({})
    }
    catch (error) {
      console.error('Failed to save record:', error)
      setStatus(error.message || 'Failed to save record.')
    }
    finally {
      setSaving(false)
    }
  }
  const handleReset = () => {
    if (isEditing && loadedId === id && originalForm) {
      setForm({ ...originalForm })
    }
    else {
      setForm({ ...initialForm })
    }

    setErrors({})
    setStatus('')
  }

  const formDisabled =
    saving ||
    loading ||
    (isEditing && loadedId !== id)

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Facility HVAC Filter'
              : 'Facility HVAC Filter Form'}
          </h2>
        </div>
      </div>

      <FormCard
        title="Facility HVAC Filters"
        description="Record filter changes and update filter inventory."
      >
        <form
          className="form-grid"
          onSubmit={handleSubmit}
        >
          {/* Date field */}
          <label className="field">
            <span>Date</span>

            <input
              type="date"
              value={form.ChangeDate}
              disabled={formDisabled}
              onChange={event =>
                updateField('ChangeDate', event.target.value)
              }
            />

            {errors.ChangeDate && (
              <small>{errors.ChangeDate}</small>
            )}
          </label>

          {/* INSERT YOUR EXISTING filterSizes.map() HERE */}
          {
            filterSizes.map(size => {
              const changedKey = `_${size}Changed`
              const modeKey = `_${size}Mode`
              const amountKey = `_${size}Amount`

              return (
                <div className="groupField" key={size}>
                  <label className="field">
                    <span>{size} Filter Changed?</span>

                    <select
                      disabled={formDisabled}
                      value={
                        form[changedKey] === 'Fixed + Changed'
                          ? 'Fixed'
                          : form[changedKey]
                      }
                      onChange={event =>
                        updateField(changedKey, event.target.value)
                      }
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
                          disabled={formDisabled}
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
                      disabled={formDisabled}
                      onChange={event => {
                        setForm(previous => ({
                          ...previous,
                          [modeKey]: event.target.value,
                          [amountKey]: ''
                        }))
                      }}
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
                          : 'Inventory Before Filter Change'}
                      </span>

                      <input
                        type="number"
                        min="0"
                        max="2147483647"
                        step="1"
                        value={form[amountKey]}
                        disabled={formDisabled}
                        onChange={event =>
                          updateField(amountKey, event.target.value)
                        }
                      />
                      {errors[amountKey] && (
                        <small>{errors[amountKey]}</small>
                      )}
                    </label>
                  )}
                </div>
              )
            })
          }

          {/* Notes field */}
          <label className="field">
            <span>Notes</span>

            <textarea
              value={form.Notes}
              disabled={formDisabled}
              onChange={event =>
                updateField('Notes', event.target.value)
              }
            />
          </label>

          {/* Status messages */}
          {loading && <p>Loading record...</p>}

          {status && (
            <p className={`status ${status.includes('success')
              ? 'status--success'
              : 'status--error'
              }`}>
              {status}
            </p>
          )}

          {/* Action buttons */}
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
              disabled={formDisabled}
              onClick={handleReset}
            >
              <FiRotateCcw /> Reset
            </button>

            <button
              className="button button--danger"
              type="button"
              disabled={saving}
              onClick={() => navigate(-1)}
            >
              <FiX /> Cancel
            </button>
          </div>

        </form>
      </FormCard>
    </div>
  )
}

export default FacilityHvacFilter
