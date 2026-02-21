import React from 'react';
import './BottomNavigationBar.css';

const BottomNavigationBar = ({ activeTab, onTabChange }) => {
  const tabs = [
    { label: 'Home', icon: 'home' },
    { label: 'Logs', icon: 'log' },
    { label: 'Settings', icon: 'settings' }
  ];

  return (
    <div className="bottom-navigation-bar">
      {tabs.map((tab, index) => (
        <button
          key={index}
          className={`tab-button ${activeTab === tab.label ? 'active' : ''}`}
          onClick={() => onTabChange(tab.label)}
        >
          <i className={`${tab.icon}-icon`}></i>
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
};

export default BottomNavigationBar;