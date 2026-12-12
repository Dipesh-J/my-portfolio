import React from "react";
import CV from "../../assets/Dipesh_Joshi_Resume.pdf";

const CTA = () => {
  return (
    <div className="cta">
      <a href={CV} download="Dipesh_Joshi_Resume.pdf" className="btn">
        Download Resume
      </a>
      <a href="#contact" className="btn btn-primary">
        Let's Talk
      </a>
    </div>
  );
};

export default CTA;
