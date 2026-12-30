import { useState } from 'react'
import FormCard from '../../components/FormCard'

// Form components
import FacilityHvacForm from './forms/FacilityHvacForm'
import RinkHvacForm from './forms/RinkDesHvacForm'
import IceMaintenanceForm from './forms/IceMaintenanceForm'
import MiscRinkMaintenanceForm from './forms/MiscRinkMaintenanceForm'
import ZamMaintenanceForm from './forms/ZamMaintenanceForm'
import ZamScheduleForm from './forms/ZamScheduleForm'
import GlycolMachineForm from './forms/GlycolMachineForm'

// Form configuration
const formConfigs = {
  facility: {
    label: 'Facility HVAC Filter Change',
    component: FacilityHvacForm
  },
  rink: {
    label: 'Rink Desiccant HVAC Filter Change',
    component: RinkHvacForm
  },
  iceMaintenance: {
    label: 'Ice Maintenance',
    component: IceMaintenanceForm
  },
  miscRinkMaintenance: {
    label: 'Miscellaneous Rink Maintenance',
    component: MiscRinkMaintenanceForm
  },
  zamMaintenance: {
    label: 'Zamboni Maintenance',
    component: ZamMaintenanceForm
  },
  zamSchedule: {
    label: 'Zamboni Schedule',
    component: ZamScheduleForm
  },
  glycolMachine: {
    label: 'Glycol Machine',
    component: GlycolMachineForm
  }
}

function MaintenanceForm() {
  const [formType, setFormType] = useState('facility')

  const SelectedForm = formConfigs[formType]?.component

  return (
    <div className="page">
      <div className="page__header">
        <div>
          <p className="eyebrow">Forms</p>
          <h2>Maintenance Form</h2>
        </div>
      </div>

      <FormCard
        title="Report maintenance work"
        description="Capture maintenance needs across the rink facility."
      >
        <label className="field">
          <span>Select Form</span>

          <select
            value={formType}
            onChange={(event) => setFormType(event.target.value)}
          >
            {Object.entries(formConfigs).map(([key, config]) => (
              <option key={key} value={key}>
                {config.label}
              </option>
            ))}
          </select>
        </label>

        {SelectedForm && <SelectedForm key={formType} />}

      </FormCard>
    </div>
  )
}

export default MaintenanceForm