import { useEffect, useState } from 'react'
import { useParams, useNavigate } from "react-router-dom";
import { FiSave, FiRotateCcw, FiX } from 'react-icons/fi'
import FormCard from '../../components/FormCard'
import {getRinkTempHumidity, addRinkTempHumidity, updateRinkTempHumidity} from '../../data/api'

function RinkTemperatureForm() {
  const {id} = useParams();
  const navigate = useNavigate();

  const isEditing = id !== undefined;
  const [form, setForm] = useState({ date: '', airTemp: '', humidity: ''})
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('')

  const [loadedId, setLoadedId] = useState(null);

  console.log("Record ID:", id);
  console.log("Editing:", isEditing);

  const [readings, setReadings] = useState([])

  useEffect(() => {
    let active = true;

    setLoadedId(null);
    setForm({ date: '', iceTemp: '', humidity: '' });
    setStatus('');
    setErrors({});

    getRinkTempHumidity()
      .then((data) => {
        if (!active) return;

        setReadings(data);

        if (isEditing) {
          const reading = data.find(
            (item) => String(item.rinkTempHumidityId) === id
          );

          if (reading) {
            setForm({
              date: reading.rinkTempHumidityDate.slice(0, 10),
              iceTemp: reading.temperature,
              humidity: reading.humidity
            });

            setLoadedId(id);
          } else {
            setStatus('Reading not found.');
          }
        }
      })
      .catch((error) => {
        if (!active) return;

        console.error('Failed to retrieve rink readings:', error);
        setStatus('Failed to retrieve rink readings.');
      });

    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const validate = () => {
    const nextErrors = {}
    if (!form.date) nextErrors.date = 'Date is required.'
    if (!form.iceTemp) nextErrors.iceTemp = 'Ice temperature is required.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isEditing && loadedId !== id) {
      return;
    }
    if (!validate()) {
      setStatus('Please correct the required fields.')
      return
    }
    try {
      const newReading = {
        rinkTempHumidityDate: form.date,
        temperature: Number(form.iceTemp),
        humidity: Number(form.humidity)
      }

      if (isEditing) {
        await updateRinkTempHumidity(id, {
          ...newReading,
          rinkTempHumidityId: Number(id)
        });

        setStatus('Reading updated successfully.');
      } else {
        await addRinkTempHumidity(newReading);

        setStatus('Reading saved successfully.');
      }
    }
    catch (error) {
      try {
        const updatedReadings = await getRinkTempHumidity();
        setReadings(updatedReadings);
      } catch (error) {
        console.error('Failed to refresh readings:', error);
      }
    }
  }

  const handleReset = () => {
    if (isEditing) {
      const reading = readings.find(
        (item) => String(item.rinkTempHumidityId) === id
      );

      if (reading) {
        setForm({
          date: reading.rinkTempHumidityDate.slice(0, 10),
          iceTemp: reading.temperature,
          humidity: reading.humidity
        });
      }
    } else {
      setForm({
        date: '',
        iceTemp: '',
        humidity: ''
      });
    }

    setErrors({});
    setStatus('');
  }

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>
            {isEditing
              ? 'Edit Rink Temperature'
              : 'Rink Temperature Form'}
          </h2>
        </div>
      </div>
      <FormCard title={isEditing
        ? `Edit Reading #${id}`
        : 'Track rink conditions'} 
        description="Log environmental conditions to maintain consistent ice quality."
      >
        <form className="form-grid" onSubmit={handleSubmit}>
          <label className="field">
            <span>Date</span>
            <input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            {errors.date && <small>{errors.date}</small>}
          </label>
          <label className="field">
            <span>Ice Temperature</span>
            <input value={form.iceTemp} onChange={(event) => setForm({ ...form, iceTemp: event.target.value })} />
            {errors.iceTemp && <small>{errors.iceTemp}</small>}
          </label>
          <label className="field">
            <span>Humidity</span>
            <input value={form.humidity} onChange={(event) => setForm({ ...form, humidity: event.target.value })} />
          </label>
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

      <section className="card">
        <h3>Recent Readings</h3>
        <div className="maintenance-list">
          {readings.map((reading) => (
            <div className="maintenance-item" key={reading.rinkTempHumidityId}>
              <div><strong>{reading.rinkTempHumidityDate}</strong><p>Air {reading.temperature}°F • Ice ?????°F • Humidity {reading.humidity}%</p></div>
              <span className="badge">Stable</span>
            </div>
          ))}
          <div className="maintenance-item">
            <div><strong>2026-01-28 • 06:00</strong><p>Air 20°F • Ice 18°F • Humidity 51%</p></div>
            <span className="badge">Stable</span>
          </div>
        </div>
      </section>
    </div>
  )
}

export default RinkTemperatureForm
