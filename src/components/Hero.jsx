import { motion } from "framer-motion";
import { styles } from "../styles";
import { ComputersCanvas } from "./canvas";
import { init } from 'ityped';
import React, { useEffect, useRef, useState } from "react";
import { AiOutlineGithub } from "react-icons/ai";
import { ImLinkedin } from "react-icons/im";
import { AiOutlineInstagram } from "react-icons/ai";
import { BiLinkAlt } from "react-icons/bi";
import { Rajan } from "../assets";
import "./Hero.scss";

const Hero = () => {
  const textRef = useRef();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check if device is mobile
    const checkMobile = () => {
      const mediaQuery = window.matchMedia("(max-width: 768px)");
      setIsMobile(mediaQuery.matches);
    };

    // Set initial value
    checkMobile();

    // Add listener for window resize
    window.addEventListener("resize", checkMobile);
    
    // Cleanup
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
  
  useEffect(() => {
    init(textRef.current, { 
      showCursor: true, 
      strings: [
        'Frontend Developer', 
        'AWS Cloud Enthusiast', 
        'API Developer', 
        'Problem Solver', 
        'Tech Enthusiast'
      ]
    });
  }, []);
  
  return (
    <section className={`relative w-full h-screen mx-auto`}>
      <div
        className={`head1 absolute inset-0 top-[120px] max-w-7xl mx-auto ${styles.paddingX} flex flex-row items-start gap-5`}
      >
        <div className='flex flex-col justify-center items-center mt-5'>
          <div className='w-5 h-5 rounded-full bg-[#915EFF]' />
          <div className='w-1 sm:h-80 h-40 violet-gradient' />
        </div>

        <div className="head2">
          <h1 className={`${styles.heroHeadText} text-white`}>
            Hi there, I'm <p className='name text-[#915EFF]'>Divya Patel</p>
          </h1>
          <h3>
            <span ref={textRef} className={`${styles.heroSubText} mt-2 green-text-gradient`}></span>
          </h3>

          <div className="absolute link1">
            <a href="https://github.com/divyaff17" target="_blank" rel="noopener noreferrer">
              <AiOutlineGithub />
            </a>
            <a href="https://www.linkedin.com/in/divya-patel-b8960b284" target="_blank" rel="noopener noreferrer">
              <ImLinkedin />
            </a>
            <a href="https://www.instagram.com/divya_dp17" target="_blank" rel="noopener noreferrer">
              <AiOutlineInstagram />
            </a>
          </div>
        </div>
      </div>
      
      {/* Desktop photo position (absolute) */}
      {!isMobile && (
        <div className="imgcontainer1 absolute violet-gradient">
          <img src={Rajan} alt="Divya" className="object-contain" />
        </div>
      )}

      {/* Mobile photo position (between text and computer) */}
      {isMobile && (
        <div className="mobile-photo-container">
          <div className="imgcontainer1 violet-gradient mx-auto" style={{ marginTop: '220px' }}>
            <img src={Rajan} alt="Divya" className="object-contain" />
          </div>
        </div>
      )}

      {/* Computer canvas - restored to original position */}
      <ComputersCanvas />

      <div className='absolute xs:bottom-10 bottom-32 w-full flex justify-center'>
        <a href='#education'>
          <div className='w-[35px] h-[64px] rounded-3xl border-4 border-secondary flex justify-center items-start p-2'>
            <motion.div
              animate={{
                y: [0, 24, 0],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                repeatType: "loop",
              }}
              className='w-3 h-3 rounded-full bg-secondary mb-1'
            />
          </div>
        </a>
      </div>
    </section>
  );
};

export default Hero;
