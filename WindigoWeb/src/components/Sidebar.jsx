import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { FiHome, FiUsers, FiTool, FiLayers, FiClipboard, FiDroplet, FiThermometer, FiFileText, FiZap, FiSnowflake, FiShield, FiCalendar, FiSettings, FiBarChart2 } from './Icons'

const menuItems = [
  {
    to: '/',
    label: 'Home',
    icon: FiHome
  },
  {
    label: 'Dashboards',
    icon: FiBarChart2,
    children: [
      {
        to: '/teams',
        label: 'Teams Dashboard',
        icon: FiUsers
      },
      {
        to: '/ice-maintenance',
        label: 'Ice & Maintenance Dashboard',
        icon: FiTool
      },
      {
        to: '/ice-maintenance/ice-depth',
        label: 'Ice Depth Dashboard',
        icon: FiDroplet
      },
      {
        to: '/ice-maintenance/maintenance',
        label: 'Maintenance Dashboard',
        icon: FiSettings
      }
    ]
  },
  {
    label: 'Rink & Building',
    icon: FiLayers,
    children: [
      {
        to: '/building-info',
        label: 'Rink & Building Info',
        icon: FiLayers
      },
      {
        to: '/building-info/ice-depth',
        label: 'Ice Depth Form',
        icon: FiClipboard
      },
      {
        to: '/building-info/rink-temperature',
        label: 'Rink Temperature',
        icon: FiThermometer
      }
    ]
  },
  {
    label: 'Maintenance',
    icon: FiTool,
    children: [
      {
        to: '/building-info/maintenance',
        label: 'Maintenance Form',
        icon: FiTool
      },
      {
        to: '/maintenance/hvac',
        label: 'HVAC Maintenance',
        icon: FiZap
      },
      {
        to: '/maintenance/ice',
        label: 'Ice Maintenance',
        icon: FiSnowflake
      },
      {
        to: '/maintenance/rink',
        label: 'Rink Maintenance',
        icon: FiShield
      }
    ]
  },
  {
    label: 'Zamboni',
    icon: FiCalendar,
    children: [
      {
        to: '/maintenance/zamboni/schedule',
        label: 'Zamboni Schedule',
        icon: FiCalendar
      },
      {
        to: '/maintenance/zamboni/maintenance',
        label: 'Zamboni Maintenance',
        icon: FiBarChart2
      }
    ]
  },
  {
    label: 'Utilities',
    icon: FiZap,
    children: [
      {
        to: '/billing/gas',
        label: 'Gas Usage',
        icon: FiFileText
      },
      {
        to: '/billing/electricity',
        label: 'Electricity Usage',
        icon: FiFileText
      }
    ]
  }
]

function toggleMenu(label) {
  setOpenMenus(prev => ({
    ...prev,
    [label]: !prev[label]
  }))
}

function Sidebar() {
  const [openMenus, setOpenMenus] = useState({})

  function toggleMenu(label) {
    setOpenMenus(prev => ({
      ...prev,
      [label]: !prev[label]
    }))
  }

  return (
    <aside className="sidebar">
      <nav className="sidebar__nav">

        {menuItems.map(({ to, label, icon: Icon, children }) => (

          children ? (
            <div key={label} className="sidebar__group">

              <button
                type="button"
                className="sidebar__dropdown"
                onClick={() => toggleMenu(label)}
                aria-expanded={!!openMenus[label]}
              >
                <Icon />
                <span>{label}</span>

                <span className="sidebar__arrow">
                  {openMenus[label] ? '▾' : '▸'}
                </span>
              </button>

              {openMenus[label] && (
                <div className="sidebar__submenu">

                  {children.map(({ to, label, icon: ChildIcon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end
                      className={({ isActive }) =>
                        `sidebar__link${isActive ? ' active' : ''}`
                      }
                    >
                      <ChildIcon />
                      <span>{label}</span>
                    </NavLink>
                  ))}

                </div>
              )}

            </div>
          ) : (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `sidebar__link${isActive ? ' active' : ''}`
              }
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          )

        ))}

      </nav>
    </aside>
  )
}

export default Sidebar
