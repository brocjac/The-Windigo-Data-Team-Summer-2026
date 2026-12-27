import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../components/FormCard'
import { electricityStats } from '../../data/api'

const initialForm = {
  BillingDate: '',
  ReadDate: '',
  BillingDays: '',
  OnPeakCharges: '',
  OffPeakCharges: '',
  SystemDemandCharges: '',
  CustomerDemandCharges: '',
  CustomerCharge: '',
  OtherCharges: '',
  TaxCost: '',
  SummaryOfOtherCharges: '',
  PreviousBalanceAndAdjustments: '',
  OnPeakEnergyUsageKWh: '',
  OffPeakEnergyUsageKWh: '',
  SystemDemandKW: '',
  CustomerDemandKW: '',
  HeatingDegreeDays: '',
  CoolingDegreeDays: ''
}

const recordToForm = (record) => ({
  BillingDate: record.electricityBillingDate?.slice(0, 10) ?? '',
  ReadDate: record.electricityReadDate?.slice(0, 10) ?? '',
  BillingDays: record.electricityBillingDays ?? '',
  OnPeakCharges: record.onPeakEnergyCharges ?? '',
  OffPeakCharges: record.offPeakEnergyCharges ?? '',
  SystemDemandCharges: record.systemDemandCharges ?? '',
  CustomerDemandCharges: record.customerDemandCharges ?? '',
  CustomerCharge: record.customerCharge ?? '',
  OtherCharges: record.otherCharges ?? '',
  TaxCost: record.taxCost ?? '',
  SummaryOfOtherCharges: record.summaryOfOtherCharges ?? '',
  PreviousBalanceAndAdjustments: record.previousBalanceAndAdjustmentsElectric ?? '',
  OnPeakEnergyUsageKWh: record.onPeakEnergyUsageKWh ?? '',
  OffPeakEnergyUsageKWh: record.offPeakEnergyUsageKWh ?? '',
  SystemDemandKW: record.systemDemandKW ?? '',
  CustomerDemandKW: record.customerDemandKW ?? '',
  HeatingDegreeDays: record.electricityHeatingDegreeDays ?? '',
  CoolingDegreeDays: record.electricityCoolingDegreeDays ?? ''
})

function ElectricityUsageForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState({ ...initialForm })
  const [originalForm, setOriginalForm] = useState(null)
  const [loadedId, setLoadedId] = useState(null)

  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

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

    const loadReading = async () => {
      setLoading(true)

      try {
        const record = await electricityStats.getById(id)

        if (cancelled) return

        const mappedForm = recordToForm(record)

        setForm(mappedForm)
        setOriginalForm(mappedForm)
        setLoadedId(id)

      } catch (error) {
        if (cancelled) return

        console.error('Failed to load reading:', error)
        setStatus('Failed to load electricity reading.')

      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadReading()

    return () => {
      cancelled = true
    }
  }, [id])

  const validate = () => {
    const nextErrors = {}

    if (!form.BillingDate) {
      nextErrors.BillingDate = 'Billing date is required.'
    }

    if (!form.ReadDate) {
      nextErrors.ReadDate = 'Read date is required.'
    }

    const numericFields = Object.keys(initialForm).filter(
      (field) => field !== 'BillingDate' && field !== 'ReadDate'
    )

    numericFields.forEach((field) => {
      if (
        String(form[field]).trim() === '' ||
        !Number.isFinite(Number(form[field]))
      ) {
        nextErrors[field] = 'Enter a valid number.'
      }
    })

    if (
      !Number.isInteger(Number(form.BillingDays)) ||
      Number(form.BillingDays) <= 0
    ) {
      nextErrors.BillingDays = 'Enter valid billing days.'
    }

    setErrors(nextErrors)

    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (saving || loading) return

    if (isEditing && loadedId !== id) {
      setStatus('Reading has not been loaded.')
      return
    }

    if (!validate()) {
      setStatus('Please correct the required fields.')
      return
    }

    setSaving(true)
    setStatus('')

    try {
      const newReading = {
        electricityBillingDate: form.BillingDate,
        electricityReadDate: form.ReadDate,
        electricityBillingDays: Number(form.BillingDays),
        onPeakEnergyCharges: Number(form.OnPeakCharges),
        offPeakEnergyCharges: Number(form.OffPeakCharges),
        systemDemandCharges: Number(form.SystemDemandCharges),
        customerDemandCharges: Number(form.CustomerDemandCharges),
        customerCharge: Number(form.CustomerCharge),
        otherCharges: Number(form.OtherCharges),
        taxCost: Number(form.TaxCost),
        summaryOfOtherCharges: Number(form.SummaryOfOtherCharges),
        previousBalanceAndAdjustmentsElectric: Number(form.PreviousBalanceAndAdjustments),
        onPeakEnergyUsageKWh: Number(form.OnPeakEnergyUsageKWh),
        offPeakEnergyUsageKWh: Number(form.OffPeakEnergyUsageKWh),
        systemDemandKW: Number(form.SystemDemandKW),
        customerDemandKW: Number(form.CustomerDemandKW),
        electricityHeatingDegreeDays: Number(form.HeatingDegreeDays),
        electricityCoolingDegreeDays: Number(form.CoolingDegreeDays)
      }

      if (isEditing) {
        await electricityStats.update(id, newReading)

        setOriginalForm({ ...form })
        setStatus('Reading updated successfully.')

      } else {
        await electricityStats.add(newReading)

        setForm({ ...initialForm })
        setStatus('Reading saved successfully.')
      }

      setErrors({})

    } catch (error) {
      console.error('Failed to save reading:', error)
      setStatus('Failed to save reading.')

    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    if (isEditing && originalForm && loadedId === id) {
      setForm({ ...originalForm })
    } else {
      setForm({ ...initialForm })
    }

    setErrors({})
    setStatus('Form reset.')
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Billing</p>
          <h2>
            {isEditing
              ? 'Edit Electricity Usage'
              : 'Electricity Usage Form'}
          </h2>
        </div>
      </div>
      <FormCard title="Electricity usage entry" description="Record monthly utility consumption and spend.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Billing Date</span>
            <input type="date" value={form.BillingDate} onChange={(event) => setForm({ ...form, BillingDate: event.target.value })} />
          </label>
          <label className="field">
            <span>Read Date</span>
            <input type="date" value={form.ReadDate} onChange={(event) => setForm({ ...form, ReadDate: event.target.value })} />
          </label>
          <label className="field">
            <span>Billing Days</span>
            <input type='Number' value={form.BillingDays} onChange={(event) => setForm({ ...form, BillingDays: event.target.value })} />
          </label>
          <label className="field">
            <span>On-Peak Usage Cost</span>
            <input type='Number' value={form.OnPeakCharges} onChange={(event) => setForm({ ...form, OnPeakCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>On-Peak Usage kWh</span>
            <input type='Number' value={form.OnPeakEnergyUsageKWh} onChange={(event) => setForm({ ...form, OnPeakEnergyUsageKWh: event.target.value })} />
          </label>
          <label className="field">
            <span>Off-Peak Usage Cost</span>
            <input type='Number' value={form.OffPeakCharges} onChange={(event) => setForm({ ...form, OffPeakCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>Off-Peak Usage kWh</span>
            <input type='Number' value={form.OffPeakEnergyUsageKWh} onChange={(event) => setForm({ ...form, OffPeakEnergyUsageKWh: event.target.value })} />
          </label>
          <label className="field">
            <span>System Demand Charges</span>
            <input type='Number' value={form.SystemDemandCharges} onChange={(event) => setForm({ ...form, SystemDemandCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>Customer Demand Charges</span>
            <input type='Number' value={form.CustomerDemandCharges} onChange={(event) => setForm({ ...form, CustomerDemandCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>Customer Charge</span>
            <input type='Number' value={form.CustomerCharge} onChange={(event) => setForm({ ...form, CustomerCharge: event.target.value })} />
          </label>
          <label className="field">
            <span>Other Charges</span>
            <input type='Number' value={form.OtherCharges} onChange={(event) => setForm({ ...form, OtherCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>Tax Cost</span>
            <input type='Number' value={form.TaxCost} onChange={(event) => setForm({ ...form, TaxCost: event.target.value })} />
          </label>
          <label className="field">
            <span>Summary Of Other Charges</span>
            <input type='Number' value={form.SummaryOfOtherCharges} onChange={(event) => setForm({ ...form, SummaryOfOtherCharges: event.target.value })} />
          </label>
          <label className="field">
            <span>Previous Balance And Adjustments</span>
            <input type='Number' value={form.PreviousBalanceAndAdjustments} onChange={(event) => setForm({ ...form, PreviousBalanceAndAdjustments: event.target.value })} />
          </label>
          <label className="field">
            <span>System Demand KW</span>
            <input type='Number' value={form.SystemDemandKW} onChange={(event) => setForm({ ...form, SystemDemandKW: event.target.value })} />
          </label>
          <label className="field">
            <span>Customer Demand KW</span>
            <input type='Number' value={form.CustomerDemandKW} onChange={(event) => setForm({ ...form, CustomerDemandKW: event.target.value })} />
          </label>
          <label className="field">
            <span>Heating Degree Days</span>
            <input type='Number' value={form.HeatingDegreeDays} onChange={(event) => setForm({ ...form, HeatingDegreeDays: event.target.value })} />
          </label>
          <label className="field">
            <span>Cooling Degree Days</span>
            <input type='Number' value={form.CoolingDegreeDays} onChange={(event) => setForm({ ...form, CoolingDegreeDays: event.target.value })} />
          </label>
          {status && <p className="status status--success">{status}</p>}
          <div className="form-actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={
                saving ||
                loading ||
                (isEditing && loadedId !== id)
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

export default ElectricityUsageForm
