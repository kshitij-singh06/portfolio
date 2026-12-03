export interface Certification {
  id: string;
  title: string;
  issuer: string;
  /** Optional CDN or local logo URL for the issuing organization or language */
  issuerLogo?: string;
  /** Set true if the logo is monochrome dark and needs inversion in dark mode */
  invertLogoInDark?: boolean;
  /** Optional distinction such as "Top 2%" */
  distinction?: string;
  /** Marks a standout certification to render in the featured spotlight layout */
  featured?: boolean;
  issuedDate?: string;
  expiryDate?: string;
  credentialId?: string;
  /** Google Drive link to view the certificate PDF or image */
  driveUrl?: string;
  /** Optional official verification URL */
  verifyUrl?: string;
  /** Optional local path in /public for certificate preview modal */
  certificateImage?: string;
  /** Optional description (shown when provided) */
  summary?: string;
  /** Optional skill tags */
  skills?: string[];
}

export const certifications: Certification[] = [
  {
    id: 'nptel-cloud-computing',
    title: 'Cloud Computing',
    issuer: 'NPTEL · IIT Kharagpur',
    distinction: 'Top 2%',
    featured: true,
    driveUrl: 'https://drive.google.com/file/d/1APhQOamV1KkZR73PFkRyzW9yZeyYcME5/view', 
    summary:
      'Completed the IIT Kharagpur NPTEL Cloud Computing certification in the top 2% of candidates, covering cloud service models, virtualization, SLA management, resource provisioning, and distributed cloud architectures.',
  },
  {
    id: 'infosys-python-basics',
    title: 'Basics of Python',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    driveUrl: '', 
  },
  {
    id: 'infosys-python-fundamentals-1',
    title: 'Programming Fundamentals using Python - Part 1',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    driveUrl: '', 
  },
  {
    id: 'infosys-python-fundamentals-2',
    title: 'Programming Fundamentals using Python - Part 2',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg',
    driveUrl: '', 
  },
  {
    id: 'infosys-c-programming',
    title: 'C Programming Course',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/c/c-original.svg',
    driveUrl: '', 
  },
  {
    id: 'infosys-cpp-programming',
    title: 'C++ Programming Course',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/cplusplus/cplusplus-original.svg',
    driveUrl: '', 
  },
  {
    id: 'infosys-objective-c',
    title: 'Objective C - Beginners',
    issuer: 'Infosys Springboard',
    issuerLogo:
      'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/objectivec/objectivec-plain.svg',
    driveUrl: '', 
  },
];
