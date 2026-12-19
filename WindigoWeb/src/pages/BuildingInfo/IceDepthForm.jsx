import { useEffect, useState } from 'react'
import { useParams, useNavigate } from "react-router-dom";
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../components/FormCard'
import { iceDepthReadings as iceDepth } from '../../data/api'

function IceDepthForm() {
  const {id} = useParams();
  const navigate = useNavigate();

  const isEditing = id !== undefined;
  const [form, setForm] = useState({date: ''})
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')
  const [selectedZone, setSelectedZone] = useState(null);

  const [loadedId, setLoadedId] = useState(null);

  const [depths, setDepths] = useState(Array(16).fill(''))
  
  useEffect(() => {
    let active = true;

    setLoadedId(null);
    setSelectedZone(null);
    setForm({ date: '' });
    setDepths(Array(16).fill(''));
    setErrors({});
    setStatus('');

    if (isEditing) {
      iceDepth.getById(id)
        .then((reading) => {
          if (!active) return;

          setForm({
            date: reading.readingDate.slice(0, 10)
          });

          setSelectedZone(reading.zoneId);

          const zoneDepths = Array(16).fill('');

          zoneDepths[reading.zoneId - 1] =
            String(reading.iceDepth ?? '');

          setDepths(zoneDepths);
          setLoadedId(id);
        })
        .catch((error) => {
          if (!active) return;

          console.error(error);
          setStatus('Failed to retrieve reading.');
        });
    }

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const validate = () => {
    const nextErrors = {};

    if (!form.date) {
      nextErrors.date = 'Date is required.';
    }

    depths.forEach((depth, index) => {
      if (isEditing && index + 1 !== selectedZone) {
        return;
      }

      if (!depth.trim()) {
        nextErrors[`zone${index + 1}`] =
          'Ice depth is required.';
      } else if (fractionToDecimal(depth) === null) {
        nextErrors[`zone${index + 1}`] =
          'Enter a valid fraction or decimal.';
      }
    });

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isEditing && loadedId !== id) {
      return;
    }

    if (!validate()) {
      setStatus('Please correct the highlighted fields.');
      return;
    }

    try {
      if (isEditing) {
        const updatedReading = {
          readingId: Number(id),
          readingDate: form.date,
          zoneId: selectedZone,
          iceDepth: fractionToDecimal(
            depths[selectedZone - 1]
          )
        };

        await iceDepth.update(id, updatedReading);

        setStatus('Reading updated successfully.');
      } else {
        const newReadings = depths.map((depth, index) => ({
          readingDate: form.date,
          zoneId: index + 1,
          iceDepth: fractionToDecimal(depth)
        }));

        await iceDepth.add(newReadings);

        setStatus('Reading saved successfully.');
      }
    } catch (error) {
      console.error('Failed to save readings:', error);
      setStatus('Failed to save readings.');
    }
  };

  function fractionToDecimal(value) {
    if (!value || !value.trim()){
      return null
    }

    const input = value.trim()

    // Mixed fraction: "1 1/2"
    if (input.includes(' ')){
      const parts = input.split(/\s+/)

      if (parts.length !== 2) {
        return null
      }

      const whole = Number(parts[0])

      const [numerator, denominator] = parts[1].split('/').map(Number)

      if (
        Number.isNaN(whole) ||
        Number.isNaN(numerator) ||
        Number.isNaN(denominator) ||
        denominator === 0) 
      {
        return null
      }

      return whole + (numerator / denominator)
    }

    // Simple fraction: "3/4"
    if (input.includes('/')) {
      const [numerator, denominator] = input.split('/').map(Number)

      if (
        Number.isNaN(numerator) ||
        Number.isNaN(denominator) ||
        denominator === 0) {
        return null
      }

      return numerator / denominator
    }

    // Already decimal: "1.5"
    const decimal = Number(input)

    return Number.isNaN(decimal) ? null : decimal
  }

  const handleReset = async () => {
    try {
      if (isEditing) {
        if (loadedId !== id) return;

        const reading = await iceDepth.getById(id);

        const zoneDepths = Array(16).fill('');

        zoneDepths[reading.zoneId - 1] =
          String(reading.iceDepth ?? '');

        setForm({
          date: reading.readingDate.slice(0, 10)
        });

        setDepths(zoneDepths);
      } else {
        setForm({ date: '' });
        setDepths(Array(16).fill(''));
      }

      setErrors({});
      setStatus('');
    } catch (error) {
      console.error('Failed to reset reading:', error);
      setStatus('Failed to reset reading.');
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Ice Depth Readings'
              : 'Ice Depth Form'}
          </h2>
        </div>
      </div>
      <FormCard title="Record surface depth" description="Capture the latest ice measurements for rink operations.">
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>
            <input
              type="date"
              value={form.date ?? ''}
              disabled={isEditing}
              onChange={(event) =>
                setForm({ ...form, date: event.target.value })
              }
            />
            {errors.date && <small>{errors.date}</small>}
          </label>
          <div className="ice-depth-grid">
            {depths.map((depth, index) => {
              if (isEditing && index + 1 !== selectedZone) {
                return null;
              }
              const decimal = fractionToDecimal(depth)
              return(
                <label className='field' key={index}>
                  <span>Zone {index + 1}</span>
                  <input 
                    type='text' 
                    placeholder='Example: 1 1/2'
                    value={depth}
                    onChange={(event) => {
                      const newDepths = [...depths]
                      newDepths[index] = event.target.value
                      setDepths(newDepths)
                    }}/>
                      {decimal !== null && (
                        <small>Decimal: {decimal.toFixed(3)}</small>
                      )}
                      {errors[`zone${index + 1}`] && (
                        <small>{errors[`zone${index + 1}`]}</small>
                      )}
                </label>
                
              )
            })}
          </div>
          {status && <p className={`status ${status.includes('success') ? 'status--success' : 'status--error'}`}>{status}</p>}
          <div className="form-actions">
            <button
              className="button button--primary"
              type="submit"
              disabled={isEditing && loadedId !== id}
            >
              <FiSave />
              {isEditing ? 'Save Changes' : 'Save'}
            </button>
            <button className="button button--secondary" type="button" onClick={handleReset}><FiRotateCcw /> Reset</button>
            <button
              className="button button--danger"
              type="button"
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

export default IceDepthForm
