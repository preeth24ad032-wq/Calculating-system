/**
 * VTU Academic Knowledge Engine
 * Contains college registries, branch registries, CBCS scheme syllabi templates,
 * and USN decoders.
 */

export const VTU_COLLEGES = {
  'MW': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'RV': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'MS': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BM': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'PE': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'DS': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'SI': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'JS': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'KL': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'NH': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'CR': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'MV': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'NT': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'RN': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BY': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'OX': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'GA': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'AM': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'AL': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'SD': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BI': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BE': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'JN': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'PD': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BL': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'ST': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'VC': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'AT': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'BO': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'HK': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi',
  'KS': 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi'
};

export const VTU_BRANCHES = {
  'CS': 'Computer Science & Engineering',
  'IS': 'Information Science & Engineering',
  'EC': 'Electronics & Communication Engineering',
  'EE': 'Electrical & Electronics Engineering',
  'ME': 'Mechanical Engineering',
  'CV': 'Civil Engineering',
  'AI': 'Artificial Intelligence & Machine Learning',
  'AIM': 'Artificial Intelligence & Machine Learning',
  'AIDS': 'Artificial Intelligence & Data Science',
  'AD': 'Artificial Intelligence & Data Science',
  'CD': 'Computer Science & Design',
  'CY': 'Cyber Security',
  'DS': 'Data Science',
  'BT': 'Biotechnology',
  'AE': 'Aeronautical Engineering',
  'AU': 'Automobile Engineering',
  'CH': 'Chemical Engineering',
  'RO': 'Robotics & Automation',
  'MCA': 'Master of Computer Applications',
  'MBA': 'Master of Business Administration',
  'IC': 'Instrumentation & Control Engineering',
  'EI': 'Electronics & Instrumentation'
};

/**
 * VTU Syllabus templates by scheme, branch, semester
 */
export const SYLLABUS_TEMPLATES = {
  '2021': {
    'CS': {
      1: [
        { code: '21MAT11', name: 'Calculus and Differential Equations', credits: 3 },
        { code: '21PHY12', name: 'Engineering Physics', credits: 3 },
        { code: '21ELE13', name: 'Basic Electrical Engineering', credits: 3 },
        { code: '21CIV14', name: 'Elements of Civil Engineering & Mechanics', credits: 3 },
        { code: '21EVN15', name: 'Environmental Studies', credits: 1 },
        { code: '21PHYL16', name: 'Engineering Physics Laboratory', credits: 1 },
        { code: '21ELEL17', name: 'Basic Electrical Engineering Laboratory', credits: 1 },
        { code: '21EGH18', name: 'Communicative English', credits: 1 },
        { code: '21IDT19', name: 'Innovation and Design Thinking', credits: 1 }
      ],
      2: [
        { code: '21MAT21', name: 'Advanced Calculus and Numerical Methods', credits: 3 },
        { code: '21CHE22', name: 'Engineering Chemistry', credits: 3 },
        { code: '21PSP23', name: 'Problem Solving through Programming (C)', credits: 3 },
        { code: '21ELN24', name: 'Basic Electronics & Communication', credits: 3 },
        { code: '21EME25', name: 'Elements of Mechanical Engineering', credits: 3 },
        { code: '21CHEL26', name: 'Engineering Chemistry Laboratory', credits: 1 },
        { code: '21CPL27', name: 'Computer Programming Laboratory', credits: 1 },
        { code: '21EGH28', name: 'Professional Writing Skills in English', credits: 1 },
        { code: '21SFH29', name: 'Scientific Foundations of Health', credits: 1 }
      ],
      3: [
        { code: '21MAT31', name: 'Transform Calculus, Fourier Series & Numerical Tech', credits: 3 },
        { code: '21CS32', name: 'Data Structures and Applications', credits: 4 },
        { code: '21CS33', name: 'Analog and Digital Electronics', credits: 4 },
        { code: '21CS34', name: 'Computer Organization and Architecture', credits: 3 },
        { code: '21CSL35', name: 'Object Oriented Programming with JAVA Lab', credits: 1 },
        { code: '21UH46', name: 'Social Connect and Responsibility', credits: 1 },
        { code: '21KSK37', name: 'Samskrutika Kannada / Balake Kannada', credits: 1 },
        { code: '21CIP37', name: 'Constitution of India & Professional Ethics', credits: 1 }
      ],
      4: [
        { code: '21MAT41', name: 'Mathematical Foundations for Computing & Prob', credits: 3 },
        { code: '21CS42', name: 'Design and Analysis of Algorithms', credits: 4 },
        { code: '21CS43', name: 'Microprocessor and Microcontroller', credits: 3 },
        { code: '21CS44', name: 'Operating Systems', credits: 3 },
        { code: '21CSL46', name: 'Python Programming Laboratory', credits: 1 },
        { code: '21UH48', name: 'Universal Human Values', credits: 1 },
        { code: '21CS45', name: 'Biology for Engineers', credits: 2 }
      ],
      5: [
        { code: '21CS51', name: 'Automata Theory and Compiler Design', credits: 3 },
        { code: '21CS52', name: 'Computer Networks', credits: 4 },
        { code: '21CS53', name: 'Database Management Systems', credits: 3 },
        { code: '21CS54', name: 'Artificial Intelligence and Machine Learning', credits: 3 },
        { code: '21CSL55', name: 'DBMS Laboratory with Mini Project', credits: 1 },
        { code: '21CIV57', name: 'Environmental Studies', credits: 1 },
        { code: '21CS58X', name: 'Professional Elective Course - 1', credits: 3 },
        { code: '21RMI56', name: 'Research Methodology and IPR', credits: 2 }
      ],
      6: [
        { code: '21CS61', name: 'Software Engineering & Project Management', credits: 3 },
        { code: '21CS62', name: 'Full Stack Development', credits: 4 },
        { code: '21CS63', name: 'Cloud Computing and Big Data', credits: 3 },
        { code: '21CS64X', name: 'Professional Elective Course - 2', credits: 3 },
        { code: '21CSO65X', name: 'Open Elective Course - 1', credits: 3 },
        { code: '21CSL66', name: 'Full Stack Web Dev Laboratory', credits: 1 },
        { code: '21CSP67', name: 'Mini Project', credits: 2 }
      ],
      7: [
        { code: '21CS71', name: 'Internet of Things and Cyber Physical Systems', credits: 3 },
        { code: '21CS72X', name: 'Professional Elective Course - 3', credits: 3 },
        { code: '21CS73X', name: 'Professional Elective Course - 4', credits: 3 },
        { code: '21CSO74X', name: 'Open Elective Course - 2', credits: 3 },
        { code: '21CSP75', name: 'Project Work Phase - 1', credits: 2 }
      ],
      8: [
        { code: '21CSP81', name: 'Project Work Phase - 2', credits: 8 },
        { code: '21INT82', name: 'Technical Seminar / Internship', credits: 3 },
        { code: '21CS83X', name: 'Professional Elective Course - 5', credits: 3 }
      ]
    },
    'EC': {
      3: [
        { code: '21MAT31', name: 'Transform Calculus & Numerical Techniques', credits: 3 },
        { code: '21EC32', name: 'Digital System Design using Verilog', credits: 4 },
        { code: '21EC33', name: 'Electronic Principles and Circuits', credits: 4 },
        { code: '21EC34', name: 'Network Analysis', credits: 3 },
        { code: '21ECL35', name: 'Analog Circuits Laboratory', credits: 1 },
        { code: '21CIP37', name: 'Constitution of India', credits: 1 }
      ],
      4: [
        { code: '21MAT41', name: 'Complex Analysis & Linear Algebra', credits: 3 },
        { code: '21EC42', name: 'Analog Communication', credits: 3 },
        { code: '21EC43', name: 'Signals and Systems', credits: 4 },
        { code: '21EC44', name: 'Control Systems', credits: 3 },
        { code: '21ECL46', name: 'Communication Lab', credits: 1 }
      ]
    }
  },
  '2022': {
    'CS': {
      1: [
        { code: '22MATS11', name: 'Mathematics-I for Computer Science Stream', credits: 4 },
        { code: '22PHYS12', name: 'Physics for Computer Science Stream', credits: 4 },
        { code: '22POPC13', name: 'Principles of Programming using C', credits: 3 },
        { code: '22ESC142', name: 'Basic Electronics & Communication Engineering', credits: 3 },
        { code: '22ETC15D', name: 'Introduction to Web Programming', credits: 3 },
        { code: '22PLC16A', name: 'Python Programming Laboratory', credits: 1.5 },
        { code: '22EGH18', name: 'Communicative English', credits: 1 },
        { code: '22IDT19', name: 'Innovation & Design Thinking', credits: 1 }
      ],
      2: [
        { code: '22MATS21', name: 'Mathematics-II for Computer Science Stream', credits: 4 },
        { code: '22CHES22', name: 'Chemistry for Computer Science Stream', credits: 4 },
        { code: '22CED23', name: 'Computer-Aided Engineering Drawing', credits: 3 },
        { code: '22ESC241', name: 'Basic Electrical Engineering', credits: 3 },
        { code: '22PLC26B', name: 'Object-Oriented Java Laboratory', credits: 1.5 },
        { code: '22SFH28', name: 'Scientific Foundations of Health', credits: 1 },
        { code: '22KSK29', name: 'Samskrutika / Balake Kannada', credits: 1 }
      ],
      3: [
        { code: '22MATCS31', name: 'Mathematics for Computer Science (Discrete Maths)', credits: 3 },
        { code: '22CS32', name: 'Digital Design and Computer Organization', credits: 4 },
        { code: '22CS33', name: 'Operating Systems', credits: 4 },
        { code: '22CS34', name: 'Data Structures and Applications', credits: 3 },
        { code: '22CSL35', name: 'Data Structures Laboratory', credits: 1 },
        { code: '22ESC36', name: 'Social Connect & Responsibility', credits: 1 },
        { code: '22KBK37', name: 'Balake Kannada / Samskrutika Kannada', credits: 1 },
        { code: '22CIP37', name: 'Constitution of India & Professional Ethics', credits: 1 }
      ],
      4: [
        { code: '22MATCS41', name: 'Mathematical Foundations for Computing & Stats', credits: 3 },
        { code: '22CS42', name: 'Analysis & Design of Algorithms', credits: 4 },
        { code: '22CS43', name: 'Database Management Systems', credits: 3 },
        { code: '22CS44', name: 'Microcontrollers & Embedded Systems', credits: 3 },
        { code: '22CSL45', name: 'Algorithm Design Laboratory', credits: 1 },
        { code: '22UHV46', name: 'Universal Human Values', credits: 1 },
        { code: '22BIO47', name: 'Biology for Engineers', credits: 2 }
      ],
      5: [
        { code: '22CS51', name: 'Software Engineering & Agile Methodologies', credits: 3 },
        { code: '22CS52', name: 'Computer Networks & Protocols', credits: 4 },
        { code: '22CS53', name: 'Theory of Computation & Automata', credits: 3 },
        { code: '22CS54', name: 'Artificial Intelligence & Machine Learning', credits: 3 },
        { code: '22CSL55', name: 'Computer Networks & AI Laboratory', credits: 1 },
        { code: '22RMI56', name: 'Research Methodology and IPR', credits: 2 },
        { code: '22CS571', name: 'Cloud Computing Architecture (Elective-1)', credits: 3 },
        { code: '22ENV58', name: 'Environmental Studies', credits: 1 }
      ],
      6: [
        { code: '22CS61', name: 'Full Stack Web Development (MERN)', credits: 4 },
        { code: '22CS62', name: 'Big Data Analytics & Hadoop Systems', credits: 3 },
        { code: '22CS63', name: 'Information Security & Cryptography', credits: 3 },
        { code: '22CS641', name: 'Deep Learning & Computer Vision (Elective-2)', credits: 3 },
        { code: '22CSO651', name: 'Mobile Application Development (Open Elective)', credits: 3 },
        { code: '22CSL66', name: 'Full Stack Development Laboratory', credits: 1 },
        { code: '22CSP67', name: 'Mini Project in Computer Science', credits: 2 }
      ],
      7: [
        { code: '22CS71', name: 'Internet of Things & Edge Analytics', credits: 3 },
        { code: '22CS721', name: 'Blockchain Technology & Distributed Ledgers', credits: 3 },
        { code: '22CS731', name: 'DevOps & Site Reliability Engineering', credits: 3 },
        { code: '22CSO741', name: 'Enterprise Computing & Microservices', credits: 3 },
        { code: '22CSP75', name: 'Major Project Work Phase - 1', credits: 3 }
      ],
      8: [
        { code: '22CSP81', name: 'Major Project Work Phase - 2', credits: 10 },
        { code: '22INT82', name: 'Technical Internship / Industry Practice', credits: 4 }
      ]
    },
    'AI': {
      3: [
        { code: '22MATCS31', name: 'Mathematics for AI (Linear Algebra & Calculus)', credits: 3 },
        { code: '22AI32', name: 'Foundations of Artificial Intelligence', credits: 4 },
        { code: '22AI33', name: 'Operating Systems & System Architecture', credits: 4 },
        { code: '22AI34', name: 'Data Structures and Algorithms for AI', credits: 3 },
        { code: '22AIL35', name: 'Data Structures & AI Lab', credits: 1 },
        { code: '22CIP37', name: 'Constitution of India & Ethics', credits: 1 }
      ],
      4: [
        { code: '22MATCS41', name: 'Probability & Statistics for Data Science', credits: 3 },
        { code: '22AI42', name: 'Machine Learning Algorithms & Techniques', credits: 4 },
        { code: '22AI43', name: 'Database Management & Data Warehousing', credits: 3 },
        { code: '22AI44', name: 'Design and Analysis of Algorithms', credits: 3 },
        { code: '22AIL45', name: 'Machine Learning Laboratory', credits: 1 },
        { code: '22BIO47', name: 'Biology for Engineers', credits: 2 }
      ],
      5: [
        { code: '22AI51', name: 'Deep Learning & Neural Architectures', credits: 3 },
        { code: '22AI52', name: 'Computer Networks & Edge AI', credits: 4 },
        { code: '22AI53', name: 'Natural Language Processing (NLP)', credits: 3 },
        { code: '22AI54', name: 'Knowledge Representation & Reasoning', credits: 3 },
        { code: '22AIL55', name: 'Deep Learning & NLP Laboratory', credits: 1 },
        { code: '22RMI56', name: 'Research Methodology and IPR', credits: 2 },
        { code: '22ENV58', name: 'Environmental Studies', credits: 1 }
      ],
      6: [
        { code: '22AI61', name: 'Reinforcement Learning & Robotics AI', credits: 4 },
        { code: '22AI62', name: 'Computer Vision & Image Processing', credits: 3 },
        { code: '22AI63', name: 'Cloud AI & MLOps Pipelines', credits: 3 },
        { code: '22AIL66', name: 'Computer Vision & MLOps Laboratory', credits: 1 },
        { code: '22AIP67', name: 'AI Capstone Mini Project', credits: 2 }
      ]
    },
    'EC': {
      3: [
        { code: '22MATE31', name: 'Differential Equations & Linear Algebra', credits: 3 },
        { code: '22EC32', name: 'Digital System Design using Verilog', credits: 4 },
        { code: '22EC33', name: 'Electronic Circuits & Semiconductor Devices', credits: 4 },
        { code: '22EC34', name: 'Network Theory and Synthesis', credits: 3 },
        { code: '22ECL35', name: 'Analog & Digital Circuits Laboratory', credits: 1 },
        { code: '22CIP37', name: 'Constitution of India', credits: 1 }
      ],
      4: [
        { code: '22MATE41', name: 'Complex Analysis & Probability', credits: 3 },
        { code: '22EC42', name: 'Analog & Digital Communication Systems', credits: 4 },
        { code: '22EC43', name: 'Signals, Systems & Transforms', credits: 4 },
        { code: '22EC44', name: 'Control Systems Engineering', credits: 3 },
        { code: '22ECL45', name: 'Communication & HDL Laboratory', credits: 1 },
        { code: '22BIO47', name: 'Biology for Engineers', credits: 2 }
      ],
      5: [
        { code: '22EC51', name: 'Digital Signal Processing (DSP)', credits: 3 },
        { code: '22EC52', name: 'VLSI Design & Fabrication', credits: 4 },
        { code: '22EC53', name: 'Electromagnetic Waves & Antennas', credits: 3 },
        { code: '22EC54', name: 'Embedded System Microcontrollers (ARM)', credits: 3 },
        { code: '22ECL55', name: 'DSP & VLSI Laboratory', credits: 1 },
        { code: '22RMI56', name: 'Research Methodology and IPR', credits: 2 }
      ],
      6: [
        { code: '22EC61', name: 'Microwave & Optical Fiber Communications', credits: 4 },
        { code: '22EC62', name: 'Wireless & Cellular 5G Networks', credits: 3 },
        { code: '22EC63', name: 'Embedded IoT Architecture', credits: 3 },
        { code: '22ECL66', name: 'Advanced Communication & IoT Lab', credits: 1 },
        { code: '22ECP67', name: 'Mini Project in Electronics', credits: 2 }
      ]
    }
  },
  '2025': {
    'CS': {
      1: [
        { code: '25MAT11', name: 'Calculus, Vectors & Linear Algebra', credits: 4 },
        { code: '25PHY12', name: 'Quantum & Applied Physics for Computing', credits: 4 },
        { code: '25CSE13', name: 'Algorithmic Problem Solving & Python Programming', credits: 3 },
        { code: '25ELE14', name: 'Smart Electrical & Electronic Systems', credits: 3 },
        { code: '25ENG15', name: 'Professional English & Technical Communication', credits: 2 },
        { code: '25CPY16', name: 'Python & Algorithmic Problem Solving Lab', credits: 1.5 },
        { code: '25PHL17', name: 'Applied Physics & Sensor Interface Lab', credits: 1.5 },
        { code: '25IDT18', name: 'Design Thinking, Innovation & IP', credits: 1 }
      ],
      2: [
        { code: '25MAT21', name: 'Differential Equations & Numerical Methods', credits: 4 },
        { code: '25CHE22', name: 'Engineering Chemistry & Sustainable Nanomaterials', credits: 4 },
        { code: '25CS23', name: 'Object-Oriented Principles & Modern C++', credits: 3 },
        { code: '25CAD24', name: 'Digital Engineering Graphics & 3D Modeling', credits: 3 },
        { code: '25KAN25', name: 'Balake Kannada / Samskrutika Kannada', credits: 1 },
        { code: '25CHL26', name: 'Chemistry & Material Characterization Lab', credits: 1.5 },
        { code: '25CSL27', name: 'Modern C++ & Data Structures Lab', credits: 1.5 },
        { code: '25COI28', name: 'Constitution of India, Ethics & Cyber Law', credits: 1 }
      ]
    },
    'AI': {
      1: [
        { code: '25MAT11', name: 'Mathematics-I (Linear Algebra & Calculus for AI)', credits: 4 },
        { code: '25PHY12', name: 'Physics of Computation & Sensors', credits: 4 },
        { code: '25AI13', name: 'Computational Thinking & Python for AI', credits: 3 },
        { code: '25ELE14', name: 'Electronics for Embedded AI', credits: 3 },
        { code: '25ENG15', name: 'Technical English & AI Ethics Overview', credits: 2 },
        { code: '25AIL16', name: 'Python for AI & Data Lab', credits: 1.5 },
        { code: '25PHL17', name: 'Applied Physics Laboratory', credits: 1.5 },
        { code: '25IDT18', name: 'Innovation & Design Thinking', credits: 1 }
      ],
      2: [
        { code: '25MAT21', name: 'Mathematics-II (Probability & Statistics for AI)', credits: 4 },
        { code: '25CHE22', name: 'Green Chemistry & Sensor Materials', credits: 4 },
        { code: '25AI23', name: 'Object-Oriented Programming & C++ for AI', credits: 3 },
        { code: '25CAD24', name: 'Digital Modeling & Visual Design', credits: 3 },
        { code: '25KAN25', name: 'Balake Kannada / Samskrutika Kannada', credits: 1 },
        { code: '25AIL27', name: 'Data Structures & Algorithms Lab for AI', credits: 1.5 },
        { code: '25COI28', name: 'Constitution of India & Cyber Ethics', credits: 1 }
      ]
    },
    'EC': {
      1: [
        { code: '25MAT11', name: 'Calculus, Vectors & Complex Analysis', credits: 4 },
        { code: '25PHY12', name: 'Semiconductor Physics & Electromagnetics', credits: 4 },
        { code: '25ECE13', name: 'Introduction to Circuit Theory & Devices', credits: 3 },
        { code: '25CSE14', name: 'C Programming for Hardware & Embedded Systems', credits: 3 },
        { code: '25ENG15', name: 'Professional English Communication', credits: 2 },
        { code: '25ECL16', name: 'Basic Circuits & Instrumentation Lab', credits: 1.5 },
        { code: '25CPY17', name: 'Embedded C Programming Lab', credits: 1.5 },
        { code: '25IDT18', name: 'Design Thinking & Maker Innovation', credits: 1 }
      ],
      2: [
        { code: '25MAT21', name: 'Differential Equations & Transforms', credits: 4 },
        { code: '25CHE22', name: 'Electronic Materials & Chemistry', credits: 4 },
        { code: '25EC23', name: 'Digital Logic & System Design', credits: 3 },
        { code: '25CAD24', name: 'Electronic CAD & PCB Design', credits: 3 },
        { code: '25KAN25', name: 'Balake / Samskrutika Kannada', credits: 1 },
        { code: '25ECL27', name: 'Digital Electronics Laboratory', credits: 1.5 },
        { code: '25COI28', name: 'Constitution of India & Professional Ethics', credits: 1 }
      ]
    }
  }
};

/**
 * Decode USN to College, Joining Year, Scheme, Branch, and Roll Number
 */
export function decodeUSN(rawUSN) {
  if (!rawUSN) return null;
  const usn = rawUSN.trim().toUpperCase();

  // Regex for VTU USN (e.g. 1RV21CS001, 2BM22EC045, 4SI20IS012, 4MW22AIM01, 4MW22CS401)
  const regex = /^([1-4])([A-Z]{2})([0-9]{2})([A-Z]{2,4})([0-9]{2,3})$/;
  const match = usn.match(regex);

  if (!match) {
    return {
      isValid: false,
      usn,
      error: 'Invalid USN format. Example: 1RV21CS001'
    };
  }

  const [, regionCode, collegeCode, yearCode, branchCode, rollNo] = match;
  const yearNumber = parseInt(yearCode, 10);
  const fullYear = 2000 + yearNumber;

  let scheme = '2022';
  if (yearNumber >= 25) scheme = '2025';
  else if (yearNumber >= 22) scheme = '2022';
  else if (yearNumber >= 21) scheme = '2021';
  else if (yearNumber >= 18) scheme = '2018';
  else scheme = '2017';

  const collegeName = 'Shri Madhwa Vadiraja Institute of Technology and Management, Bantakal, Udupi';
  const branchName = VTU_BRANCHES[branchCode] || `Engineering Division [${branchCode}]`;

  // Estimate current semester based on join year
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1; // 1-12
  let estimatedSem = (currentYear - fullYear) * 2;
  if (currentMonth >= 8 || currentMonth <= 1) estimatedSem += 1;
  if (estimatedSem < 1) estimatedSem = 1;
  if (scheme === '2025' && estimatedSem > 2) estimatedSem = 1;
  if (scheme === '2022' && estimatedSem > 8) estimatedSem = 6;

  return {
    isValid: true,
    usn,
    regionCode,
    collegeCode: collegeCode === 'MW' ? '4MW' : collegeCode,
    collegeName,
    yearCode,
    admissionYear: fullYear,
    scheme,
    branchCode,
    branchName,
    rollNo,
    estimatedSem
  };
}

/**
 * Get syllabus subjects for branch, scheme, semester
 */
export function getSyllabus(scheme = '2022', branch = 'CS', semester = 1) {
  const normScheme = String(scheme);
  const branchData = SYLLABUS_TEMPLATES[normScheme]?.[branch];
  const semSubjects = branchData?.[semester];

  if (semSubjects) {
    return semSubjects.map(s => ({
      code: s.code,
      name: s.name,
      credits: s.credits
    }));
  }

  return [];
}
