import { BrowserRouter } from "react-router-dom";
import { useState, useEffect } from "react";

import { About, Contact, Experience, Hero, Navbar, Tech, Works, StarsCanvas, Certifications } from "./components";
import Education from "./components/Education";
import Welcome from "./components/Welcome";

const App = () => {
  // Always show welcome page initially, clear any previous localStorage flag
  const [showWelcome, setShowWelcome] = useState(() => {
    // Clear the flag to ensure welcome page shows
    localStorage.removeItem('hasVisitedBefore');
    return true;
  });

  useEffect(() => {
    if (showWelcome) {
      const timer = setTimeout(() => {
        setShowWelcome(false);
        // Set flag in localStorage to skip welcome page on future visits
        localStorage.setItem('hasVisitedBefore', 'true');
      }, 8000);

      return () => clearTimeout(timer);
    }
  }, [showWelcome]);

  // Function to skip welcome page
  const skipWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem('hasVisitedBefore', 'true');
  };

  if (showWelcome) {
    return (
      <div className="overflow-fix" style={{ position: 'relative' }}>
        <Welcome onComplete={skipWelcome} />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <div className='relative z-0 bg-primary overflow-fix'>
        <div className='bg-hero-pattern bg-cover bg-no-repeat bg-center'>
          <Navbar />
          <Hero />
        </div>
        <About />
        <Experience />
        <Education />
        <Tech />
        <Works />
        <Certifications />
        <div className='relative z-0'>
          <Contact />
          <StarsCanvas />
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
