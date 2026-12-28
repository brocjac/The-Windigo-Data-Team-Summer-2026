import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../components/FormCard'
import { gasStats } from '../../data/api'

const initialForm = {
  BillingDate: '',
  ReadDate: '',
  BillingDays: '',
  CustomerCharge: '',
  OtherCharges: '',
  TaxCost: '',
  SummaryOfOtherCharges: '',
  PreviousBalanceAndAdjustments: '',
  BaseGasCost: '',
  PurchaseGasAdjustment: '',
  DistributionCharge: '',
  NaturalGasUsedTherms: '',
  HeatingDegreeDays: '',
  CoolingDegreeDays: ''
}

const recordToForm = (record) => ({
  BillingDate: record.naturalGasBillingDate?.slice(0, 10) ?? '',
  ReadDate: record.naturalGasReadDate?.slice(0, 10) ?? '',
  BillingDays: record.naturalGasBillingDays ?? '',
  CustomerCharge: record.customerCharge ?? '',
  OtherCharges: record.otherGasCharges ?? '',
  TaxCost: record.taxCost ?? '',
  SummaryOfOtherCharges: record.summaryOfOtherCharges ?? '',
  PreviousBalanceAndAdjustments: record.previousBalanceAndAdjustmentsGas ?? '',
  BaseGasCost: record.baseGasCost ?? '',
  PurchaseGasAdjustment: record.purchaseGasAdjustment ?? '',
  DistributionCharge: record.distributionCharge ?? '',
  NaturalGasUsedTherms: record.naturalGasUsedTherms ?? '',
  HeatingDegreeDays: record.gasHeatingDegreeDays ?? '',
  CoolingDegreeDays: record.gasCoolingDegreeDays ?? ''
})

function GasUsageForm() {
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
        const record = await gasStats.getById(id)

        if (cancelled) return

        const mappedForm = recordToForm(record)

        setForm(mappedForm)
        setOriginalForm(mappedForm)
        setLoadedId(id)

      } catch (error) {
        if (cancelled) return

        console.error('Failed to load gas reading:', error)
        setStatus('Failed to load gas reading.')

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
      (field) =>
        field !== 'BillingDate' &&
        field !== 'ReadDate' &&
        field !== 'SummaryOfOtherCharges'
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
        naturalGasBillingDate: form.BillingDate,
        naturalGasReadDate: form.ReadDate,
        naturalGasBillingDays: Number(form.BillingDays),
        otherGasCharges: Number(form.OtherCharges),
        previousBalanceAndAdjustmentsGas:
          Number(form.PreviousBalanceAndAdjustments),
        baseGasCost: Number(form.BaseGasCost),
        purchaseGasAdjustment: Number(form.PurchaseGasAdjustment),
        distributionCharge: Number(form.DistributionCharge),
        customerCharge: Number(form.CustomerCharge),
        taxCost: Number(form.TaxCost),
        naturalGasUsedTherms: Number(form.NaturalGasUsedTherms),
        gasHeatingDegreeDays: Number(form.HeatingDegreeDays),
        gasCoolingDegreeDays: Number(form.CoolingDegreeDays)
      }

      if (isEditing) {
        await gasStats.update(id, newReading)

        setOriginalForm({ ...form })
        setStatus('Reading updated successfully.')

      } else {
        await gasStats.add(newReading)

        setForm({ ...initialForm })
        setStatus('Reading saved successfully.')
      }

      setErrors({})

    } catch (error) {
      console.error('Failed to save gas reading:', error)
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
            {isEditing ? 'Edit Gas Usage' : 'Gas Usage Form'}
          </h2>
        </div>
      </div>
      <FormCard title={isEditing ? 'Edit gas usage' : 'Gas usage entry'} description="Record new monthly gas consumption for the facility.">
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
            <span>Base Gas Cost</span>
            <input value={form.BaseGasCost} onChange={(event) => setForm({ ...form, BaseGasCost: event.target.value })} />
          </label>
          <label className="field">
            <span>Purchase Gas Adjustment</span>
            <input value={form.PurchaseGasAdjustment} onChange={(event) => setForm({ ...form, PurchaseGasAdjustment: event.target.value })} />
          </label>
          <label className="field">
            <span>Distribution Charge</span>
            <input value={form.DistributionCharge} onChange={(event) => setForm({ ...form, DistributionCharge: event.target.value })} />
          </label>
          <label className="field">
            <span>Total Therms</span>
            <input value={form.NaturalGasUsedTherms} onChange={(event) => setForm({ ...form, NaturalGasUsedTherms: event.target.value })} />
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

export default GasUsageForm
