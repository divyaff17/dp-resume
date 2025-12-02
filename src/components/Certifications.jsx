import React, { useState } from "react";
import { motion } from "framer-motion";
import { styles } from "../styles";
import { SectionWrapper } from "../hoc";
import { fadeIn, textVariant } from "../utils/motion";
import { certifications } from "../constants";

const CertificationCard = ({ title, issuer, date, image, credentialLink }) => (
  <div className='bg-black-200 p-6 rounded-3xl w-full max-w-xs mx-auto'>
    <div className='relative w-full h-[180px] mb-4'>
      <img
        src={image}
        alt={title}
        className='w-full h-full object-contain rounded-xl'
        loading="lazy"
      />
    </div>
    <h3 className='text-white font-bold text-[20px]'>{title}</h3>
    <p className='mt-2 text-secondary text-[14px]'>Issued by: {issuer}</p>
    {date && <p className='text-secondary text-[14px]'>Date: {date}</p>}
    
    {credentialLink && (
      <button
        onClick={() => window.open(credentialLink, "_blank")}
        className='mt-4 py-2 px-4 bg-tertiary text-white text-[14px] font-semibold rounded-lg hover:bg-blue-600 transition-colors'
      >
        View Credential
      </button>
    )}
  </div>
);

const Certifications = () => {
  const [showAll, setShowAll] = useState(false);
  const initialDisplay = 6;
  
  // Make sure we have valid certificates data
  const validCertifications = certifications || [];
  
  // Determine which certificates to display
  const displayedCertifications = showAll 
    ? validCertifications 
    : validCertifications.slice(0, initialDisplay);

  return (
    <div className='mt-12 bg-black-100 rounded-[20px]'>
      <div className={`bg-tertiary rounded-2xl ${styles.padding} min-h-[200px]`}>
        <motion.div variants={textVariant()}>
          <p className={styles.sectionSubText}>My achievements</p>
          <h2 className={styles.sectionHeadText}>Certifications.</h2>
        </motion.div>
      </div>
      
      <div className='-mt-20 pb-14 px-6 flex flex-wrap justify-center gap-7'>
        {displayedCertifications.map((cert, index) => (
          <CertificationCard 
            key={`cert-${index}`} 
            title={cert.title || "Certificate"}
            issuer={cert.issuer || "Unknown"}
            date={cert.date}
            image={cert.image}
            credentialLink={cert.credentialLink}
          />
        ))}
      </div>
      
      {validCertifications.length > initialDisplay && (
        <div className="flex justify-center pb-10">
          <button
            onClick={() => setShowAll(!showAll)}
            className="py-3 px-6 bg-tertiary text-white font-bold rounded-lg hover:bg-blue-600 transition-colors"
          >
            {showAll ? "Show Less" : "Show More"}
          </button>
        </div>
      )}
    </div>
  );
};

export default SectionWrapper(Certifications, ""); 