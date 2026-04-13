import React from 'react';
import './navbar.less';

const NavBar = ({ currentStep }: { currentStep: number }) => {
  return (
    <div className="nav-bar">
      <div className={`nav-bar-item ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'red' : ''}`}>舌诊</div>
      <div className="nav-bar-dot-box">
        {Array.from({ length: 3 }).map((item, index) => {
          return <div className="nav-bar-dot" key={index} />;
        })}
      </div>
      <div className={`nav-bar-item ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'red' : ''}`}>面诊</div>
      <div className="nav-bar-dot-box">
        {Array.from({ length: 3 }).map((item, index) => {
          return <div className="nav-bar-dot" key={index} />;
        })}
      </div>
      <div className={`nav-bar-item ${currentStep === 3 ? 'active' : ''} ${currentStep > 3 ? 'red' : ''}`}>问诊</div>
    </div>
  );
};

export default NavBar;
