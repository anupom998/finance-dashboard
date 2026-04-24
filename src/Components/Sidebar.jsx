import React from 'react';
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, ReceiptText, LineChart as LineChartIcon, Settings } from 'lucide-react';

export default function Sidebar() {

     
  const location = useLocation();

  const navLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Transactions', path: '/transactions', icon: <ReceiptText size={20} /> },
    { name: 'Insights', path: '/insights', icon: <LineChartIcon size={20} /> },
  ];

    return(
        <div className="drawer-side z-50 shadow-xl lg:shadow-none border-r border-base-200/50">
        <label htmlFor="main-drawer" aria-label="close sidebar" className="drawer-overlay"></label>
        <div className="w-72 min-h-full bg-base-100 text-base-content flex flex-col pt-0">
          {/* Sidebar Header */}
          <Link to={"/"} className="flex items-center gap-3 px-6 h-16 sticky top-0 bg-base-100 z-10 mb-4 border-b border-base-200/50">
            <div className="w-8 h-8 bg-linear-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-primary-content
             font-bold shadow-sm">
              FP
            </div>
            <span className="text-xl font-bold tracking-tight bg-clip-text text-primary bg-linear-to-r from-base-content to-base-content/70">
              Finance Dashboard
            </span>
          </Link>

          {/* Navigation Links */}
          <ul className="menu px-4 py-2 gap-1 flex-1 text-base font-medium">
            {navLinks.map((link) => {
              const isActive = location.pathname.startsWith(link.path);
              return (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className={`rounded-xl py-3 px-4 transition-all duration-200 ${isActive
                      ? "active bg-primary/10 text-primary pointer-events-none font-semibold"
                      : "text-base-content/70 hover:bg-base-200 hover:text-base-content"
                      }`}
                  >
                    {React.cloneElement(link.icon, {
                      className: isActive ? "stroke-primary" : "stroke-current",
                      strokeWidth: isActive ? 2.5 : 2
                    })}
                    <span className="ml-2">{link.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Sidebar Footer */}
          <div className="p-4 mt-auto border-t border-base-200/50">
            <div className="bg-base-200 rounded-2xl p-4 relative overflow-hidden group hover:bg-base-300 transition-colors cursor-pointer">
              <div className="absolute top-0 right-0 w-16 h-16 bg-primary/10 rounded-full blur-xl group-hover:bg-primary/20 transition-colors"></div>
              <div className="flex items-center gap-3 relative z-10">
                <div className="p-2 bg-base-100 rounded-lg shadow-sm group-hover:shadow transition-shadow">
                  <Settings size={18} className="text-base-content/80 group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-base-content">System Settings</h4>
                  <p className="text-xs text-base-content/60">Manage preferences</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
}