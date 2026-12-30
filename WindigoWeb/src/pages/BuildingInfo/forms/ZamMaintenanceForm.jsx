import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../../components/FormCard'
import {
  zambonis as zambonisApi,
  maintenanceCategory,
  maintenanceChecks,
  zamMaintenance
} from '../../../data/api'

const initialZamboni = {
  zamboniId: '',
  bladeInventory: '',
  bladeWidth: '',
  notes: '',
  maintenanceSearch: '',
  maintenanceItemIds: []
}

const createInitialForm = () => ({
  date: '',
  zambonis: [
    {
      ...initialZamboni,
      maintenanceItemIds: []
    }
  ]
})

const recordToForm = (reading) => ({
  date: reading.zamMaintenanceDate?.slice(0, 10) ?? '',
  zambonis: [
    {
      zamboniId: String(reading.zamboniId ?? ''),
      bladeInventory: reading.bladeInventory ?? '',
      bladeWidth: reading.bladeWidth ?? '',
      notes: reading.notes ?? '',
      maintenanceSearch: '',
      maintenanceItemIds: reading.maintenanceItemIds ?? []
    }
  ]
})

function ZamMaintenanceForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState(createInitialForm)
  const [originalForm, setOriginalForm] = useState(null)
  const [status, setStatus] = useState('')
  const [errors, setErrors] = useState({})

  const [zambonis, setZambonis] = useState([])
  const [categories, setCategories] = useState([])
  const [checks, setChecks] = useState([])

  const [loadedId, setLoadedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let cancelled = false

    setErrors({})
    setStatus('')
    setLoadedId(null)
    setOriginalForm(null)
    setForm(createInitialForm())
    setLoading(true)

    const loadData = async () => {
      try {
        const [
          zamboniData,
          categoryData,
          checkData,
          maintenanceData
        ] = await Promise.all([
          zambonisApi.getAll(),
          maintenanceCategory.getAll(),
          maintenanceChecks.getAll(),
          isEditing
            ? zamMaintenance.getById(id)
            : Promise.resolve(null)
        ])

        if (cancelled) return

        setZambonis(zamboniData)
        setCategories(categoryData)
        setChecks(checkData)

        if (isEditing) {
          const mappedForm = recordToForm(maintenanceData)

          setForm(mappedForm)
          setOriginalForm(structuredClone(mappedForm))
          setLoadedId(id)
        }
      }
      catch (error) {
        if (cancelled) return

        console.error('Failed to load maintenance data:', error)
        setStatus('Failed to load maintenance data.')
      }
      finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [id, isEditing])

  const updateZamboni = (index, field, value) => {
    setForm((current) => ({
      ...current,
      zambonis: current.zambonis.map((zam, i) =>
        i === index ? { ...zam, [field]: value } : zam
      )
    }))
  }

  const removeZamboni = (index) => {
    setForm((current) => ({
      ...current,
      zambonis: current.zambonis.filter(
        (_, i) => i !== index
      )
    }))
  }

  const validate = () => {
    const newErrors = {}
    const selectedZambonis = new Set()

    if (!form.date) {
      newErrors.date = 'Maintenance date is required.'
    }

    form.zambonis.forEach((zam, index) => {
      if (!zam.zamboniId) {
        newErrors[`zamboni-${index}`] =
          'Please select a Zamboni.'
      }
      else if (selectedZambonis.has(Number(zam.zamboniId))) {
        newErrors[`zamboni-${index}`] =
          'This Zamboni is already selected.'
      }

      selectedZambonis.add(Number(zam.zamboniId))

      if (
        zam.bladeInventory === '' ||
        !Number.isInteger(Number(zam.bladeInventory)) ||
        Number(zam.bladeInventory) < 0
      ) {
        newErrors[`bladeInventory-${index}`] =
          'Enter a valid blade inventory.'
      }

      if (
        zam.bladeWidth !== '' &&
        (
          !Number.isFinite(Number(zam.bladeWidth)) ||
          Number(zam.bladeWidth) < 0
        )
      ) {
        newErrors[`bladeWidth-${index}`] =
          'Enter a valid blade width.'
      }

      if (zam.maintenanceItemIds.length === 0) {
        newErrors[`maintenance-${index}`] =
          'Select at least one maintenance item.'
      }
    })

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const addMaintenanceItem = (index) => {
    const zam = form.zambonis[index]
    const selectedCheck = checks.find(
      (check) =>
        check.checksAndRepairs === zam.maintenanceSearch
    )

    if (!selectedCheck) {
      setStatus('Please select a valid maintenance item.')
      return
    }

    const selectedId =
      selectedCheck.maintenanceChecksAndRepairsId

    if (zam.maintenanceItemIds.includes(selectedId)) {
      setStatus('That maintenance item is already selected.')
      return
    }

    setForm((current) => ({
      ...current,

      zambonis: current.zambonis.map((item, i) =>
        i === index ? {
          ...item,
          maintenanceSearch: '',
          maintenanceItemIds: [
            ...item.maintenanceItemIds,
            selectedId
          ]
        } : item
      )
    }))

    setStatus('')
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
      const newReading = form.zambonis.map((zam) => ({
        zamMaintenanceDate: form.date,
        notes: zam.notes.trim() || null,
        bladeInventory: Number(zam.bladeInventory),
        bladeWidth: zam.bladeWidth === ''
          ? null
          : Number(zam.bladeWidth),
        zamboniId: Number(zam.zamboniId),
        maintenanceItemIds: zam.maintenanceItemIds
      }))

      if (isEditing) {
        await zamMaintenance.update(id, newReading[0])

        setOriginalForm(structuredClone(form))
        setStatus('Maintenance updated successfully.')
      }
      else {
        await zamMaintenance.add(newReading)

        setForm(createInitialForm())
        setStatus('Maintenance saved successfully.')
      }
    }
    catch (error) {
      console.error('Failed to save maintenance:', error)
      setStatus('Failed to save maintenance.')
    }
    finally {
      setSaving(false)
    }
  }

  const removeMaintenanceItem = (index, id) => {
    setForm((current) => ({
      ...current,
      zambonis: current.zambonis.map((zam, i) =>
        i === index
          ? {
            ...zam,
            maintenanceItemIds:
              zam.maintenanceItemIds.filter(
                (itemId) => itemId !== id
              )
          }
          : zam
      )
    }))
  }

  const resetForm = () => {
    if (isEditing && originalForm && loadedId === id) {
      setForm(structuredClone(originalForm))
    }
    else {
      setForm(createInitialForm())
    }

    setErrors({})
    setStatus('Form reset.')
  }

  const addZamboni = () => {
    setForm((current) => ({
      ...current,
      zambonis: [
        ...current.zambonis,
        {
          ...initialZamboni,
          maintenanceItemIds: []
        }
      ]
    }))
  }
  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Zamboni Maintenance'
              : 'Zamboni Maintenance Form'}
          </h2>
        </div>
      </div>
      <FormCard title="Zamboni Maintenance" description="Record all maintenance done on the zamboni.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            {errors.date && (<small>{errors.date}</small>)}
          </label>
          {form.zambonis.map((zam, index) => (
            <div className='groupField' key={index}>
              <h3>
                {zambonis.find(
                  (item) =>
                    String(item.zamboniId) === String(zam.zamboniId)
                )?.zamboni1 ?? `Zamboni ${index + 1}`}
              </h3>
              {/* Zambonis */}
              <label className="field">
                <span>Zamboni</span>

                <select
                  id={`zamboniId-${index}`}
                  name="zamboniId"
                  value={zam.zamboniId}
                  onChange={(event) =>
                    updateZamboni(index, 'zamboniId', event.target.value)
                  }
                >
                  <option value="">Select Zamboni</option>

                  {zambonis.map((item) => (
                    <option
                      key={item.zamboniId}
                      value={item.zamboniId}
                    >
                      {item.zamboni1}
                    </option>
                  ))}
                </select>

                {errors[`zamboni-${index}`] && (
                  <small>{errors[`zamboni-${index}`]}</small>
                )}
              </label>

              {/* Maintenance Checks & Repairs */}
              <div className="maintenance-checks">
                <h3>Maintenance Checks & Repairs</h3>
                <input
                  id='maintenanceSearch'
                  list={`maintenance-options-${index}`}
                  placeholder='Search maintenance item...'
                  value={zam.maintenanceSearch}
                  onChange={(event) =>
                    updateZamboni(
                      index, 'maintenanceSearch', event.target.value
                    )
                  } />

                <button type='button' onClick={() => addMaintenanceItem(index)}>Add</button>

                <datalist id={`maintenance-options-${index}`}>
                  {checks.map((check) => (
                    <option key={check.maintenanceChecksAndRepairsId} value={check.checksAndRepairs} />
                  ))}
                </datalist>
              </div>

              <div className="selected-maintenance-items">
                {zam.maintenanceItemIds.map((id) => {
                  const check = checks.find(
                    (item) => item.maintenanceChecksAndRepairsId === id
                  )
                  if (!check) {
                    return null
                  }
                  return (
                    <div key={id} className='selected-maintenance-item'>
                      <span>{check.checksAndRepairs}</span>
                      <button type='button' onClick={() => removeMaintenanceItem(index, id)}>Remove</button>
                    </div>
                  )
                })}
              </div>
              {errors[`maintenance-${index}`] && (
                <small>{errors[`maintenance-${index}`]}</small>
              )}

              {/* Blade Width */}
              <label className='field'>
                <span>Blade Width</span>
                <input id='bladeWidth' name='bladeWidth' type='number' step='0.0001' min='0' value={zam.bladeWidth} onChange={(event) => updateZamboni(index, 'bladeWidth', event.target.value)} />
              </label>
              {errors[`bladeWidth-${index}`] && (
                <small>{errors[`bladeWidth-${index}`]}</small>
              )}

              {/* Blade Inventory */}
              <label className='field'>
                <span>Blade Inventory</span>
                <input id='bladeInventory' name='bladeInventory' type='number' min='0' value={zam.bladeInventory} onChange={(event) => updateZamboni(index, 'bladeInventory', event.target.value)} required />
              </label>
              {errors[`bladeInventory-${index}`] && (
                <small>{errors[`bladeInventory-${index}`]}</small>
              )}

              <label className='field'>
                <span>Notes</span>
                <textarea value={zam.notes} onChange={(event) => updateZamboni(index, 'notes', event.target.value)} />
              </label>

              {!isEditing && form.zambonis.length > 1 && (
                <button
                  type="button"
                  className="button button--danger"
                  onClick={() => removeZamboni(index)}
                >
                  <FiX /> Remove Zamboni
                </button>
              )}

            </div>
          ))}

          {!isEditing && (
            <button
              type="button"
              className="button button--secondary"
              onClick={addZamboni}
            >
              Add Zamboni
            </button>
          )}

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
export default ZamMaintenanceForm