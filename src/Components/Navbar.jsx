import { Link, useLocation } from 'react-router-dom';
import { useFinanceStore } from '../store/useFinanceStore';
import { Settings, User, LogOut, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navbar() {

  const currentRole = useFinanceStore((state) => state.currentRole);
  const setRole = useFinanceStore((state) => state.setRole);
  const theme = useFinanceStore((state) => state.theme);
  const toggleTheme = useFinanceStore((state) => state.toggleTheme);

  const location = useLocation();

  return (
    <div className="w-full  navbar bg-base-100 shadow-sm px-4 sticky top-0 z-50 transition-colors">
      <div className="flex-none lg:hidden">
        <label htmlFor="main-drawer" className="btn btn-square btn-ghost text-secondary">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" className="inline-block w-6 h-6 stroke-current"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </label>
      </div>

      <Link to={"/"} className="flex-1 lg:hidden cursor-pointer">
        <span className="text-lg font-bold text-primary">Finance Dashboard</span>
      </Link>

      <div className="flex-1 hidden lg:block">
        <h1 className="text-xl font-bold px-4 capitalize tracking-tight">
          {location.pathname.replace('/', '') || 'Dashboard'}
        </h1>
      </div>

      <div className="flex-none gap-3 md:gap-6">
        {/* Role Switcher */}
        <div className="flex items-center gap-2">
          <div className="badge badge-primary badge-outline font-semibold uppercase text-xs hidden sm:flex cursor-pointer">
            {currentRole}
          </div>
          <select
            className="select select-sm w-full max-w-xs  cursor-pointer select-secondary  border-accent text-primary bg-accent/10 outline-none"
            value={currentRole}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="viewer">Viewer Mode</option>
            <option value="admin">Admin Mode</option>
          </select>
        </div>

        {/* Theme Toggle */}
        <motion.button 
          whileTap={{ scale: 0.85, rotate: 15 }}
          onClick={toggleTheme}
          className="btn btn-ghost btn-circle text-primary hover:bg-primary/20 transition-colors"
          aria-label="Toggle Dark Mode"
        >
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </motion.button>

        {/* User Profile Dropdown */}
        <div className="dropdown dropdown-end">
          <motion.div whileTap={{ scale: 0.85 }} tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar placeholder bg-primary/10 text-primary hover:bg-primary/20 transition-colors">
            <div className="w-10 rounded-full flex items-center justify-center">
              <User size={20} />
            </div>
          </motion.div>
          <ul tabIndex={0} className="mt-3 z-1 p-2 shadow-lg menu menu-sm dropdown-content bg-base-100 rounded-box w-52 border border-base-200">
            <li className="menu-title px-4 py-2">
              <span className="font-bold text-base-content">User Account</span>
              <span className="text-xs text-base-content/60 font-normal">Logged in as {currentRole}</span>
            </li>
            <div className="divider my-0"></div>
            <li><a className="py-3"><User size={16} /> Profile</a></li>
            <li><a className="py-3"><Settings size={16} /> Settings</a></li>
            <li className="text-error mt-1"><a className="py-3 focus:bg-error/10"><LogOut size={16} /> Logout</a></li>
          </ul>
        </div>
      </div>
    </div>
  )
}