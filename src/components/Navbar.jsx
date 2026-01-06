import React from 'react';

const Navbar = () => {
  return (
    <nav className="navbar navbar-expand-lg fixed-top">
      <div className="container">
        <a className="navbar-brand text-light" href="#hero">
          <span className="logo-accent">TravelFund</span>
        </a>
        <button
          className="navbar-toggler text-light border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse justify-content-end" id="navbarNav">
          <ul className="navbar-nav">
            <li className="nav-item">
              <a className="nav-link" href="#hero">Home</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#about">About Team</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#app">TravelFund App</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
