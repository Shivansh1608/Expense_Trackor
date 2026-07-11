import React, { useState, useRef, useEffect } from "react";
import { RiCurrencyLine } from "react-icons/ri";
import { Avatar } from "../assets";
import { MdOutlineKeyboardArrowDown } from "react-icons/md";
import { FiMenu, FiX } from "react-icons/fi";
import ThemeSwitch from "./themeswitch";
import useStore from "../store";

const links = ["Dashboard", "Transactions", "Accounts", "Planner", "Settings"];

const Navbar = ({ selected, setSelected }) => {
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="w-full flex items-center justify-between py-6 relative">
      <div
        className="flex items-center gap-2 cursor-pointer"
        onClick={() => setSelected(0)}
      >
        <div className="w-10 h-10 md:w-12 md:h-12 flex items-center justify-center bg-violet-700 rounded-xl shadow-md">
          <RiCurrencyLine className="text-white text-3xl hover:scale-110 transition-transform" />
        </div>
        <span className="text-xl font-bold text-black dark:text-white">
          My-Finance
        </span>
      </div>

      <div className="hidden md:flex items-center gap-4">
        {links.map((link, index) => (
          <div
            key={index}
            className={`${
              index === selected
                ? "bg-black dark:bg-slate-800 text-white shadow-sm"
                : "text-gray-700 dark:text-gray-500 hover:bg-slate-100 dark:hover:bg-slate-800/40"
            } px-6 py-2 rounded-full cursor-pointer transition-all`}
            onClick={() => setSelected(index)}
          >
            <span className="font-medium">{link}</span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-4 md:gap-10">
        <ThemeSwitch />

        <button
          onClick={() => setShowMobileMenu(!showMobileMenu)}
          className="md:hidden text-gray-700 dark:text-gray-300 hover:bg-slate-105 dark:hover:bg-slate-800/40 p-2 rounded-xl cursor-pointer transition-colors"
          aria-label="Toggle mobile menu"
        >
          {showMobileMenu ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>

        <div className="relative" ref={dropdownRef}>
          <div
            className="flex items-center gap-2 cursor-pointer select-none py-1.5 px-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/40 transition-colors"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <img
              src={Avatar}
              alt="User"
              className="w-10 md:w-12 h-10 md:h-12 rounded-full object-cover border border-violet-700/25"
            />
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-black dark:text-gray-200 leading-tight">
                {user?.name || "User"}
              </p>
              <span className="text-xs text-gray-500 dark:text-gray-550 block">
                {user?.email || "user@example.com"}
              </span>
            </div>
            <MdOutlineKeyboardArrowDown
              className={`hidden md:block text-xl text-gray-500 transition-transform duration-300 ${
                showDropdown ? "rotate-180" : ""
              }`}
            />
          </div>

          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-gray-150 dark:border-slate-700/60 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
              <button
                onClick={() => {
                  setSelected(4);
                  setShowDropdown(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer font-medium"
              >
                Settings
              </button>
              <div className="border-t border-gray-100 dark:border-slate-700 my-1"></div>
              <button
                onClick={() => {
                  logout();
                  setShowDropdown(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer font-medium"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {showMobileMenu && (
        <div className="absolute top-20 left-0 right-0 bg-white dark:bg-slate-900 border border-gray-150 dark:border-slate-800 rounded-2xl shadow-xl p-6 z-50 flex flex-col gap-4 animate-in fade-in slide-in-from-top-5 duration-200 md:hidden">
          {links.map((link, index) => (
            <div
              key={index}
              className={`${
                index === selected
                  ? "bg-violet-700 text-white shadow-md shadow-violet-750/10"
                  : "text-gray-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50"
              } px-6 py-3 rounded-xl cursor-pointer transition-all font-medium`}
              onClick={() => {
                setSelected(index);
                setShowMobileMenu(false);
              }}
            >
              <span>{link}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Navbar;
