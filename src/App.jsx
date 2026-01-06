// Main App Component
import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Dashboard from './components/Dashboard';

function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Dashboard />
    </>
  );
}

export default App;
