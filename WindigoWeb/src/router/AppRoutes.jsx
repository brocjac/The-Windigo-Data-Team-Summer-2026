import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import Login from '../pages/Login/Login'
import Register from '../pages/Login/Registration'
import ProtectedRoute from '../components/ProtectedRoute'

const HomePage = lazy(() => import('../pages/Home/HomePage'))
const TeamsDashboard = lazy(() => import('../pages/Teams/TeamsDashboard'))
const IceMaintenanceDashboard = lazy(() => import('../pages/IceMaintenance/IceMaintenanceDashboard'))
const IceDepthDashboard = lazy(() => import('../pages/IceMaintenance/IceDepthDashboard'))
const MaintenanceDashboard = lazy(() => import('../pages/IceMaintenance/MaintenanceDashboard'))
const RinkBuildingInfo = lazy(() => import('../pages/BuildingInfo/RinkBuildingInfo'))
const IceDepthForm = lazy(() => import('../pages/BuildingInfo/IceDepthForm'))
const MaintenanceForm = lazy(() => import('../pages/BuildingInfo/MaintenanceForm'))
const RinkTemperatureForm = lazy(() => import('../pages/BuildingInfo/RinkTemperatureForm'))
const BillingForms = lazy(() => import('../pages/BuildingInfo/BillingForms'))
const HVACMaintenance = lazy(() => import('../pages/Maintenance/HVACMaintenance'))
const FacilityHvacForm = lazy(() => import('../pages/BuildingInfo/forms/FacilityHvacForm'))
const RinkHvacForm = lazy(() => import('../pages/BuildingInfo/forms/RinkDesHvacForm'))
const GlycolMachineForm = lazy(() => import('../pages/BuildingInfo/forms/GlycolMachineForm'))
const IceMaintenance = lazy(() => import('../pages/BuildingInfo/forms/IceMaintenanceForm'))
const RinkMiscMaintenanceForm = lazy(() => import('../pages/BuildingInfo/forms/MiscRinkMaintenanceForm'))
const RinkMaintenance = lazy(() => import('../pages/Maintenance/RinkMaintenance'))
const ZamboniSchedule = lazy(() => import('../pages/BuildingInfo/forms/ZamScheduleForm'))
const ZamboniMaintenance = lazy(() => import('../pages/BuildingInfo/forms/ZamMaintenanceForm'))
const GasUsageForm = lazy(() => import('../pages/Billing/GasUsageForm'))
const ElectricityUsageForm = lazy(() => import('../pages/Billing/ElectricityUsageForm'))
const DataManagement = lazy(() => import('../pages/DataManagement'))

function PageLoading() {
  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '60vh',
      color: '#888',
      fontFamily: 'system-ui, sans-serif',
      fontSize: '1rem',
    }}>
      Loading…
    </div>
  )
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="/" element={<HomePage />} />
            {/* Dashboards */}
            <Route path="/teams" element={<TeamsDashboard />} />
            <Route path="/ice-maintenance" element={<IceMaintenanceDashboard />} />
            <Route path="/ice-maintenance/ice-depth" element={<IceDepthDashboard />} />
            <Route path="/ice-maintenance/maintenance" element={<MaintenanceDashboard />} />
            {/* Forms */}
            <Route path="/building-info" element={<RinkBuildingInfo />} />
            <Route path="/building-info/ice-depth" element={<IceDepthForm />} />
            <Route path="/building-info/ice-depth/:id" element={<IceDepthForm />} />
            <Route path="/building-info/maintenance" element={<MaintenanceForm />} />
            <Route path="/building-info/rink-temperature" element={<RinkTemperatureForm />} />
            <Route path="/building-info/rink-temperature/:id" element={<RinkTemperatureForm />} />
            <Route path="/building-info/glycol-machine" element={<GlycolMachineForm />} />
            <Route path="/building-info/glycol-machine/:id" element={<GlycolMachineForm />} />
            <Route path="/building-info/billing" element={<BillingForms />} />

            <Route path="/maintenance/hvac" element={<HVACMaintenance />} />
            <Route path="/maintenance/hvac/facility-filter" element={<FacilityHvacForm />} />
            <Route path="/maintenance/hvac/facility-filter/:id" element={<FacilityHvacForm />} />
            <Route path="/maintenance/hvac/rink-filter" element={<RinkHvacForm />} />
            <Route path="/maintenance/hvac/rink-filter/:id" element={<RinkHvacForm />} />
            <Route path="/maintenance/ice" element={<IceMaintenance />} />
            <Route path="/maintenance/ice/:id" element={<IceMaintenance />} />
            <Route path="/maintenance/rinkMiscMaintenance" element={<RinkMiscMaintenanceForm />}/>
            <Route path="/maintenance/rinkMiscMaintenance/:id" element={<RinkMiscMaintenanceForm />}/>
            <Route path="/maintenance/rink" element={<RinkMaintenance />} />
            <Route path="/maintenance/zamboni/schedule" element={<ZamboniSchedule />} />
            <Route path="/maintenance/zamboni/schedule/:id" element={<ZamboniSchedule />} />
            <Route path="/maintenance/zamboni/maintenance" element={<ZamboniMaintenance />} />
            <Route path="/maintenance/zamboni/maintenance/:id" element={<ZamboniMaintenance />} />

            <Route path="/billing/gas" element={<GasUsageForm />} />
            <Route path="/billing/gas/:id" element={<GasUsageForm />} />
            <Route path="/billing/electricity" element={<ElectricityUsageForm />} />
            <Route path="/billing/electricity/:id" element={<ElectricityUsageForm />} />

            <Route path="/data-management" element={<DataManagement />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}

export default AppRoutes

