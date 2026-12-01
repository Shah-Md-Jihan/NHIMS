"use client";

import { useSession } from "@/lib/auth-client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  InputHTMLAttributes,
  ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

type IconProps = { className?: string };

const ArrowLeftIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="m15 18-6-6 6-6" />
  </svg>
);

const BuildingIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" />
    <path d="M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4" />
  </svg>
);

const MapPinIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const PulseIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M3 12h4l2-5 4 10 2-5h6" />
  </svg>
);

const UserIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
  </svg>
);

const FileIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5" />
  </svg>
);

const UploadIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M12 16V4m0 0L8 8m4-4 4 4" />
    <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
);

const ImageIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <rect height="16" rx="2" width="18" x="3" y="4" />
    <circle cx="8.5" cy="9.5" r="1.5" />
    <path d="m21 16-5-5L5 20" />
  </svg>
);

const ChevronDownIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);

const ShieldCheckIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1 1 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

const CheckIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2.4"
    viewBox="0 0 24 24"
  >
    <path d="m5 12 5 5L19 7" />
  </svg>
);

const AlertIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v4.5M12 16h.01" />
  </svg>
);

const InfoIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="1.8"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </svg>
);

const XIcon = ({ className }: IconProps) => (
  <svg
    aria-hidden="true"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

/* ------------------------------------------------------------------ */
/* Form options and file rules                                         */
/* ------------------------------------------------------------------ */

const hospitalTypes = [
  "Government Hospital",
  "Private Hospital",
  "Medical College Hospital",
  "Specialized Hospital",
  "Diagnostic Center",
];

const facilities = [
  "Emergency Service",
  "ICU",
  "CCU",
  "Operation Theater",
  "Ambulance Service",
  "Pharmacy",
  "Laboratory",
  "Blood Bank",
  "Radiology & Imaging",
  "Indoor Patient Service",
  "Outdoor Patient Service",
  "Dialysis Center",
  "NICU",
];

const sectionLinks = [
  { id: "basic-information", label: "Basic information" },
  { id: "address", label: "Address" },
  { id: "facilities", label: "Facilities" },
  { id: "representative", label: "Representative" },
  { id: "legal-documents", label: "Documents" },
] as const;

const MAX_LOGO_SIZE = 2 * 1024 * 1024; // 2 MB
const MAX_DOCUMENT_SIZE = 5 * 1024 * 1024; // 5 MB
const ALLOWED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_DOCUMENT_TYPES = ["image/jpeg", "image/jpg", "image/png"];

type DocumentKey = "license" | "registration" | "tradeLicense" | "supporting";

type FormErrors = Record<string, string>;

type StatusMessage = {
  type: "error" | "info" | "success";
  text: string;
};

type ImgbbUploadResponse = {
  data?: {
    url?: string;
    display_url?: string;
  };
};

interface DocumentField {
  key: DocumentKey;
  label: string;
  description: string;
  required: boolean;
  multiple: boolean;
}

const documentFields: DocumentField[] = [
  {
    key: "license",
    label: "Hospital license",
    description: "The current license issued for this hospital.",
    required: true,
    multiple: false,
  },
  {
    key: "registration",
    label: "Hospital registration certificate",
    description: "Official registration certificate from the health authority.",
    required: true,
    multiple: false,
  },
  {
    key: "tradeLicense",
    label: "Trade license",
    description: "Current trade license of the hospital or diagnostic center.",
    required: false,
    multiple: false,
  },
  {
    key: "supporting",
    label: "Additional supporting documents",
    description: "Any other document that supports this application.",
    required: false,
    multiple: true,
  },
];

/* ------------------------------------------------------------------ */
/* Bangladesh divisions, districts, and upazilas                       */
/* ------------------------------------------------------------------ */

const bangladeshLocations: Record<string, Record<string, string[]>> = {
  Barishal: {
    Barguna: [
      "Amtali",
      "Barguna Sadar",
      "Betagi",
      "Bamna",
      "Patharghata",
      "Taltali",
    ],
    Barishal: [
      "Barishal Sadar",
      "Agailjhara",
      "Babuganj",
      "Bakerganj",
      "Banaripara",
      "Gaurnadi",
      "Hizla",
      "Mehendiganj",
      "Muladi",
      "Wazirpur",
    ],
    Bhola: [
      "Bhola Sadar",
      "Burhanuddin",
      "Char Fasson",
      "Daulatkhan",
      "Lalmohan",
      "Manpura",
      "Tazumuddin",
    ],
    Jhalokathi: ["Jhalokathi Sadar", "Kathalia", "Nalchity", "Rajapur"],
    Patuakhali: [
      "Bauphal",
      "Dashmina",
      "Dumki",
      "Galachipa",
      "Kalapara",
      "Mirzaganj",
      "Patuakhali Sadar",
      "Rangabali",
    ],
    Pirojpur: [
      "Bhandaria",
      "Kawkhali",
      "Mathbaria",
      "Nazirpur",
      "Nesarabad (Swarupkathi)",
      "Pirojpur Sadar",
      "Zianagar",
    ],
  },
  Chattogram: {
    Bandarban: [
      "Alikadam",
      "Bandarban Sadar",
      "Lama",
      "Naikhongchhari",
      "Rowangchhari",
      "Ruma",
      "Thanchi",
    ],
    Brahmanbaria: [
      "Akhaura",
      "Ashuganj",
      "Bancharampur",
      "Bijoynagar",
      "Brahmanbaria Sadar",
      "Kasba",
      "Nabinagar",
      "Nasirnagar",
      "Sarail",
    ],
    Chandpur: [
      "Chandpur Sadar",
      "Faridganj",
      "Haimchar",
      "Haziganj",
      "Kachua",
      "Matlab Dakshin",
      "Matlab Uttar",
      "Shahrasti",
    ],
    Chattogram: [
      "Anwara",
      "Banshkhali",
      "Boalkhali",
      "Chandanaish",
      "Fatikchhari",
      "Hathazari",
      "Karnaphuli",
      "Lohagara",
      "Mirsharai",
      "Patiya",
      "Rangunia",
      "Raozan",
      "Sandwip",
      "Satkania",
      "Sitakunda",
    ],
    "Cox's Bazar": [
      "Chakaria",
      "Cox's Bazar Sadar",
      "Kutubdia",
      "Maheshkhali",
      "Pekua",
      "Ramu",
      "Teknaf",
      "Ukhiya",
    ],
    Cumilla: [
      "Adarsha Sadar",
      "Barura",
      "Brahmanpara",
      "Burichang",
      "Chandina",
      "Chauddagram",
      "Cumilla Sadar Dakshin",
      "Daudkandi",
      "Debidwar",
      "Homna",
      "Laksam",
      "Manoharganj",
      "Meghna",
      "Muradnagar",
      "Nangalkot",
      "Titas",
    ],
    Feni: [
      "Chhagalnaiya",
      "Daganbhuiyan",
      "Feni Sadar",
      "Fulgazi",
      "Parshuram",
      "Sonagazi",
    ],
    Khagrachhari: [
      "Dighinala",
      "Khagrachhari Sadar",
      "Lakshmichhari",
      "Mahalchhari",
      "Manikchhari",
      "Matiranga",
      "Panchhari",
      "Ramgarh",
    ],
    Lakshmipur: [
      "Kamalnagar",
      "Lakshmipur Sadar",
      "Raipur",
      "Ramganj",
      "Ramgati",
    ],
    Noakhali: [
      "Begumganj",
      "Chatkhil",
      "Companiganj",
      "Hatiya",
      "Kabirhat",
      "Noakhali Sadar",
      "Senbagh",
      "Sonaimuri",
      "Subarnachar",
    ],
    Rangamati: [
      "Baghaichhari",
      "Barkal",
      "Belaichhari",
      "Juraichhari",
      "Kaptai",
      "Kawkhali",
      "Langadu",
      "Naniarchar",
      "Rajasthali",
      "Rangamati Sadar",
    ],
  },
  Dhaka: {
    Dhaka: ["Dhamrai", "Dohar", "Keraniganj", "Nawabganj", "Savar"],
    Faridpur: [
      "Alfadanga",
      "Bhanga",
      "Boalmari",
      "Charbhadrasan",
      "Faridpur Sadar",
      "Madhukhali",
      "Nagarkanda",
      "Sadarpur",
      "Saltha",
    ],
    Gazipur: ["Gazipur Sadar", "Kaliakair", "Kaliganj", "Kapasia", "Sreepur"],
    Gopalganj: [
      "Gopalganj Sadar",
      "Kashiani",
      "Kotalipara",
      "Muksudpur",
      "Tungipara",
    ],
    Kishoreganj: [
      "Austagram",
      "Bajitpur",
      "Bhairab",
      "Hossainpur",
      "Itna",
      "Karimganj",
      "Katiadi",
      "Kishoreganj Sadar",
      "Kuliarchar",
      "Mithamain",
      "Nikli",
      "Pakundia",
      "Tarail",
    ],
    Madaripur: ["Dasar", "Kalkini", "Madaripur Sadar", "Rajoir", "Shibchar"],
    Manikganj: [
      "Daulatpur",
      "Ghior",
      "Harirampur",
      "Manikganj Sadar",
      "Saturia",
      "Shibalaya",
      "Singair",
    ],
    Munshiganj: [
      "Gazaria",
      "Lohajang",
      "Munshiganj Sadar",
      "Sirajdikhan",
      "Sreenagar",
      "Tongibari",
    ],
    Narayanganj: [
      "Araihazar",
      "Bandar",
      "Narayanganj Sadar",
      "Rupganj",
      "Sonargaon",
    ],
    Narsingdi: [
      "Belabo",
      "Monohardi",
      "Narsingdi Sadar",
      "Palash",
      "Raipura",
      "Shibpur",
    ],
    Rajbari: [
      "Baliakandi",
      "Goalandaghat",
      "Kalukhali",
      "Pangsha",
      "Rajbari Sadar",
    ],
    Shariatpur: [
      "Bhedarganj",
      "Damudya",
      "Gosairhat",
      "Naria",
      "Shariatpur Sadar",
      "Zanjira",
    ],
    Tangail: [
      "Basail",
      "Bhuapur",
      "Delduar",
      "Dhanbari",
      "Ghatail",
      "Gopalpur",
      "Kalihati",
      "Madhupur",
      "Mirzapur",
      "Nagarpur",
      "Sakhipur",
      "Tangail Sadar",
    ],
  },
  Khulna: {
    Bagerhat: [
      "Bagerhat Sadar",
      "Chitalmari",
      "Fakirhat",
      "Kachua",
      "Mollahat",
      "Mongla",
      "Morrelganj",
      "Rampal",
      "Sarankhola",
    ],
    Chuadanga: ["Alamdanga", "Chuadanga Sadar", "Damurhuda", "Jibannagar"],
    Jashore: [
      "Abhaynagar",
      "Bagherpara",
      "Chaugachha",
      "Jashore Sadar",
      "Jhikargachha",
      "Keshabpur",
      "Manirampur",
      "Sharsha",
    ],
    Jhenaidah: [
      "Harinakunda",
      "Jhenaidah Sadar",
      "Kaliganj",
      "Kotchandpur",
      "Maheshpur",
      "Shailkupa",
    ],
    Khulna: [
      "Batiaghata",
      "Dacope",
      "Dighalia",
      "Dumuria",
      "Koyra",
      "Paikgachha",
      "Phultala",
      "Rupsha",
      "Terokhada",
    ],
    Kushtia: [
      "Bheramara",
      "Daulatpur",
      "Khoksa",
      "Kumarkhali",
      "Kushtia Sadar",
      "Mirpur",
    ],
    Magura: ["Magura Sadar", "Mohammadpur", "Shalikha", "Sreepur"],
    Meherpur: ["Gangni", "Meherpur Sadar", "Mujibnagar"],
    Narail: ["Kalia", "Lohagara", "Narail Sadar"],
    Satkhira: [
      "Assasuni",
      "Debhata",
      "Kalaroa",
      "Kaliganj",
      "Satkhira Sadar",
      "Shyamnagar",
      "Tala",
    ],
  },
  Mymensingh: {
    Jamalpur: [
      "Bakshiganj",
      "Dewanganj",
      "Islampur",
      "Jamalpur Sadar",
      "Madarganj",
      "Melandaha",
      "Sarishabari",
    ],
    Mymensingh: [
      "Bhaluka",
      "Dhobaura",
      "Fulbaria",
      "Gaffargaon",
      "Gauripur",
      "Haluaghat",
      "Ishwarganj",
      "Muktagachha",
      "Mymensingh Sadar",
      "Nandail",
      "Phulpur",
      "Tarakanda",
    ],
    Netrokona: [
      "Atpara",
      "Barhatta",
      "Durgapur",
      "Kalmakanda",
      "Kendua",
      "Khaliajuri",
      "Madan",
      "Mohanganj",
      "Netrokona Sadar",
      "Purbadhala",
    ],
    Sherpur: [
      "Jhenaigati",
      "Nakla",
      "Nalitabari",
      "Sherpur Sadar",
      "Sreebardi",
    ],
  },
  Rajshahi: {
    Bogura: [
      "Adamdighi",
      "Bogura Sadar",
      "Dhunat",
      "Dhupchanchia",
      "Gabtali",
      "Kahaloo",
      "Nandigram",
      "Sariakandi",
      "Shajahanpur",
      "Sherpur",
      "Shibganj",
      "Sonatola",
    ],
    Chapainawabganj: [
      "Bholahat",
      "Chapainawabganj Sadar",
      "Gomastapur",
      "Nachole",
      "Shibganj",
    ],
    Joypurhat: ["Akkelpur", "Joypurhat Sadar", "Kalai", "Khetlal", "Panchbibi"],
    Naogaon: [
      "Atrai",
      "Badalgachhi",
      "Dhamoirhat",
      "Mahadevpur",
      "Manda",
      "Niamatpur",
      "Naogaon Sadar",
      "Patnitala",
      "Porsha",
      "Raninagar",
      "Sapahar",
    ],
    Natore: [
      "Bagatipara",
      "Baraigram",
      "Gurudaspur",
      "Lalpur",
      "Naldanga",
      "Natore Sadar",
      "Singra",
    ],
    Pabna: [
      "Atgharia",
      "Bera",
      "Bhangura",
      "Chatmohar",
      "Faridpur",
      "Ishwardi",
      "Pabna Sadar",
      "Santhia",
      "Sujanagar",
    ],
    Rajshahi: [
      "Bagha",
      "Bagmara",
      "Charghat",
      "Durgapur",
      "Godagari",
      "Mohanpur",
      "Paba",
      "Puthia",
      "Tanore",
    ],
    Sirajganj: [
      "Belkuchi",
      "Chauhali",
      "Kamarkhanda",
      "Kazipur",
      "Raiganj",
      "Shahjadpur",
      "Sirajganj Sadar",
      "Tarash",
      "Ullapara",
    ],
  },
  Rangpur: {
    Dinajpur: [
      "Birampur",
      "Birganj",
      "Biral",
      "Bochaganj",
      "Chirirbandar",
      "Dinajpur Sadar",
      "Ghoraghat",
      "Hakimpur",
      "Kaharole",
      "Khansama",
      "Nawabganj",
      "Parbatipur",
      "Phulbari",
    ],
    Gaibandha: [
      "Fulchhari",
      "Gaibandha Sadar",
      "Gobindaganj",
      "Palashbari",
      "Sadullapur",
      "Saghata",
      "Sundarganj",
    ],
    Kurigram: [
      "Bhurungamari",
      "Char Rajibpur",
      "Chilmari",
      "Kurigram Sadar",
      "Nageshwari",
      "Phulbari",
      "Rajarhat",
      "Raomari",
      "Ulipur",
    ],
    Lalmonirhat: [
      "Aditmari",
      "Hatibandha",
      "Kaliganj",
      "Lalmonirhat Sadar",
      "Patgram",
    ],
    Nilphamari: [
      "Dimla",
      "Domar",
      "Jaldhaka",
      "Kishoreganj",
      "Nilphamari Sadar",
      "Saidpur",
    ],
    Panchagarh: ["Atwari", "Boda", "Debiganj", "Panchagarh Sadar", "Tetulia"],
    Rangpur: [
      "Badarganj",
      "Gangachara",
      "Kaunia",
      "Mithapukur",
      "Pirgachha",
      "Pirganj",
      "Rangpur Sadar",
      "Taraganj",
    ],
    Thakurgaon: [
      "Baliadangi",
      "Haripur",
      "Pirganj",
      "Ranisankail",
      "Thakurgaon Sadar",
    ],
  },
  Sylhet: {
    Habiganj: [
      "Ajmiriganj",
      "Bahubal",
      "Baniyachong",
      "Chunarughat",
      "Habiganj Sadar",
      "Lakhai",
      "Madhabpur",
      "Nabiganj",
      "Sayestaganj",
    ],
    Moulvibazar: [
      "Barlekha",
      "Juri",
      "Kamalganj",
      "Kulaura",
      "Moulvibazar Sadar",
      "Rajnagar",
      "Sreemangal",
    ],
    Sunamganj: [
      "Bishwamvarpur",
      "Chhatak",
      "Derai",
      "Dharampasha",
      "Dowarabazar",
      "Jagannathpur",
      "Jamalganj",
      "Madhyanagar",
      "Shantiganj",
      "Sullah",
      "Sunamganj Sadar",
      "Tahirpur",
    ],
    Sylhet: [
      "Balaganj",
      "Beanibazar",
      "Bishwanath",
      "Companiganj",
      "Dakshin Surma",
      "Fenchuganj",
      "Golapganj",
      "Gowainghat",
      "Jaintiapur",
      "Kanaighat",
      "Osmani Nagar",
      "Sylhet Sadar",
      "Zakiganj",
    ],
  },
};

const divisions = Object.keys(bangladeshLocations);

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

const inputBaseClass =
  "w-full rounded-lg border bg-white text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:ring-4 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400";

const inputClass = `${inputBaseClass} h-11 border-zinc-200 px-3.5 focus:border-teal-600 focus:ring-teal-600/10`;
const inputErrorClass = `${inputBaseClass} h-11 border-red-300 px-3.5 focus:border-red-500 focus:ring-red-500/10`;
const textareaClass = `${inputBaseClass} min-h-24 resize-y border-zinc-200 px-3.5 py-2.5 leading-relaxed focus:border-teal-600 focus:ring-teal-600/10`;
const textareaErrorClass = `${inputBaseClass} min-h-24 resize-y border-red-300 px-3.5 py-2.5 leading-relaxed focus:border-red-500 focus:ring-red-500/10`;

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const getDocumentActionLabel = (field: DocumentField, fileCount: number) => {
  if (field.multiple) {
    return fileCount > 0 ? "Add more files" : "Upload files";
  }

  return fileCount > 0 ? "Replace file" : "Upload file";
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const isValidUrl = (value: string) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

const isValidPhoneNumber = (value: string) => {
  const digits = value.replace(/\D/g, "");

  return digits.length >= 10 && digits.length <= 15;
};

const validationOrder = [
  "hospitalName",
  "hospitalType",
  "hospitalRegistrationNumber",
  "establishedYear",
  "officialEmail",
  "officialContactNumber",
  "websiteUrl",
  "fullAddress",
  "postalCode",
  "googleMapsLocation",
  "representativeFullName",
  "representativeDesignation",
  "representativeEmail",
  "representativeContactNumber",
  "representativeNid",
  "license",
  "registration",
];

const getErrorTargetId = (key: string) =>
  key === "license" || key === "registration" ? `document-${key}` : key;

const validateForm = (form: HTMLFormElement): FormErrors => {
  const formData = new FormData(form);
  const getValue = (name: string) => String(formData.get(name) ?? "").trim();
  const nextErrors: FormErrors = {};

  const requiredFields: Array<[string, string]> = [
    ["hospitalName", "Enter the hospital name."],
    ["hospitalType", "Select the hospital type."],
    ["hospitalRegistrationNumber", "Enter the hospital registration number."],
    ["officialEmail", "Enter the official email address."],
    ["officialContactNumber", "Enter the official contact number."],
    ["fullAddress", "Enter the full hospital address."],
    ["representativeFullName", "Enter the representative's full name."],
    ["representativeDesignation", "Enter the representative's designation."],
    ["representativeEmail", "Enter the representative's official email."],
    [
      "representativeContactNumber",
      "Enter the representative's contact number.",
    ],
  ];

  for (const [name, message] of requiredFields) {
    if (!getValue(name)) nextErrors[name] = message;
  }

  const officialEmail = getValue("officialEmail");
  if (
    officialEmail &&
    !nextErrors.officialEmail &&
    !emailPattern.test(officialEmail)
  ) {
    nextErrors.officialEmail =
      "Enter a valid email address, e.g. info@hospital.org.";
  }

  const officialContactNumber = getValue("officialContactNumber");
  if (
    officialContactNumber &&
    !nextErrors.officialContactNumber &&
    !isValidPhoneNumber(officialContactNumber)
  ) {
    nextErrors.officialContactNumber =
      "Enter a valid contact number with 10-15 digits.";
  }

  const establishedYear = getValue("establishedYear");
  if (establishedYear) {
    const year = Number(establishedYear);
    const currentYear = new Date().getFullYear();

    if (!Number.isInteger(year) || year < 1800 || year > currentYear) {
      nextErrors.establishedYear = `Enter a year between 1800 and ${currentYear}.`;
    }
  }

  const websiteUrl = getValue("websiteUrl");
  if (websiteUrl && !isValidUrl(websiteUrl)) {
    nextErrors.websiteUrl =
      "Enter a full website URL starting with http:// or https://.";
  }

  const postalCode = getValue("postalCode");
  if (postalCode && !/^\d{4}$/.test(postalCode)) {
    nextErrors.postalCode = "Enter a 4-digit postal code.";
  }

  const googleMapsLocation = getValue("googleMapsLocation");
  if (googleMapsLocation && !isValidUrl(googleMapsLocation)) {
    nextErrors.googleMapsLocation = "Enter a valid Google Maps link.";
  }

  const representativeEmail = getValue("representativeEmail");
  if (
    representativeEmail &&
    !nextErrors.representativeEmail &&
    !emailPattern.test(representativeEmail)
  ) {
    nextErrors.representativeEmail =
      "Enter a valid email address, e.g. director@hospital.org.";
  }

  const representativeContactNumber = getValue("representativeContactNumber");
  if (
    representativeContactNumber &&
    !nextErrors.representativeContactNumber &&
    !isValidPhoneNumber(representativeContactNumber)
  ) {
    nextErrors.representativeContactNumber =
      "Enter a valid contact number with 10-15 digits.";
  }

  const representativeNid = getValue("representativeNid").replace(/[\s-]/g, "");
  if (
    representativeNid &&
    !/^(\d{10}|\d{13}|\d{17})$/.test(representativeNid)
  ) {
    nextErrors.representativeNid = "NID must contain 10, 13, or 17 digits.";
  }

  return nextErrors;
};

const uploadImageToImgbb = async (file: File, label: string) => {
  const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

  if (!apiKey) {
    throw new Error(
      "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to your environment.",
    );
  }

  const body = new FormData();
  body.append("image", file);

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${apiKey}`,
      {
        method: "POST",
        body,
        signal: controller.signal,
      },
    );

    if (!response.ok) {
      throw new Error(
        `${label} could not be uploaded (status ${response.status}).`,
      );
    }

    const result = (await response.json()) as ImgbbUploadResponse;
    const url = result.data?.url ?? result.data?.display_url;

    if (!url) {
      throw new Error(`${label} upload did not return an image URL.`);
    }

    return url;
  } catch (error) {
    if ((error as { name?: string })?.name === "AbortError") {
      throw new Error(`${label} upload timed out. Please try again.`);
    }

    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
};

const Field = ({
  id,
  label,
  required = false,
  hint,
  error,
  className = "",
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) => (
  <div className={`space-y-1.5 ${className}`}>
    <label className="block text-[13px] font-medium text-zinc-700" htmlFor={id}>
      {label}
      {required ? (
        <span aria-hidden="true" className="ml-0.5 text-red-500">
          *
        </span>
      ) : (
        <span className="ml-1.5 text-[11px] font-normal text-zinc-400">
          Optional
        </span>
      )}
    </label>
    {children}
    {hint ? (
      <p className="text-xs leading-relaxed text-zinc-500" id={`${id}-hint`}>
        {hint}
      </p>
    ) : null}
    {error ? (
      <p
        className="flex items-start gap-1 text-xs font-medium leading-relaxed text-red-600"
        id={`${id}-error`}
      >
        <AlertIcon className="mt-px size-3.5 shrink-0" />
        {error}
      </p>
    ) : null}
  </div>
);

interface TextFieldProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "name" | "className" | "required"
> {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  required?: boolean;
}

const TextField = ({
  id,
  label,
  hint,
  error,
  className = "",
  required = false,
  ...inputProps
}: TextFieldProps) => {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <Field
      className={className}
      error={error}
      hint={hint}
      id={id}
      label={label}
      required={required}
    >
      <input
        {...inputProps}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={error ? inputErrorClass : inputClass}
        id={id}
        name={id}
        required={required}
      />
    </Field>
  );
};

const SelectField = ({
  id,
  label,
  value,
  placeholder,
  options,
  onChange,
  required = false,
  disabled = false,
  hint,
  error,
  className = "",
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  options: string[];
  onChange: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  hint?: string;
  error?: string;
  className?: string;
}) => {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <Field
      className={className}
      error={error}
      hint={hint}
      id={id}
      label={label}
      required={required}
    >
      <div className="relative">
        <select
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          className={`${error ? inputErrorClass : inputClass} appearance-none pr-9`}
          disabled={disabled}
          id={id}
          name={id}
          onChange={(event) => onChange(event.target.value)}
          required={required}
          value={value}
        >
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
      </div>
    </Field>
  );
};

const SectionHeader = ({
  id,
  step,
  icon,
  title,
  description,
}: {
  id: string;
  step: number;
  icon: ReactNode;
  title: string;
  description: string;
}) => (
  <div className="flex gap-3 border-b border-zinc-100 px-5 py-4 sm:px-6">
    <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#e8f5f1] text-[#0d8a76]">
      {icon}
    </span>
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-700">
        Step {step} of 5
      </p>
      <h2 className="mt-0.5 text-base font-semibold text-zinc-900" id={id}>
        {title}
      </h2>
      <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
        {description}
      </p>
    </div>
  </div>
);

const sectionClass =
  "rounded-2xl border border-zinc-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]";


/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const HospitalRegisterPage = () => {
  const [hospitalType, setHospitalType] = useState("");

  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [selectedFacilities, setSelectedFacilities] = useState<string[]>([]);

  const [logo, setLogo] = useState<{
    file: File;
    previewUrl: string;
  } | null>(null);
  const [logoError, setLogoError] = useState("");

  const [documents, setDocuments] = useState<Record<DocumentKey, File[]>>({
    license: [],
    registration: [],
    tradeLicense: [],
    supporting: [],
  });
  const [documentError, setDocumentError] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [validationMessage, setValidationMessage] = useState("");
  const [status, setStatus] = useState<StatusMessage | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const districtOptions = division
    ? Object.keys(bangladeshLocations[division] ?? {})
    : [];
  const upazilaOptions =
    division && district
      ? (bangladeshLocations[division]?.[district] ?? [])
      : [];

  const { data: session } = useSession();

  const userId = session?.user?.id;

  const clearFieldError = (fieldName: string) => {
    setErrors((current) => {
      if (!(fieldName in current)) return current;

      const next = { ...current };
      delete next[fieldName];

      return next;
    });
  };

  const handleFormChange = (event: ChangeEvent<HTMLFormElement>) => {
    // React types the target as the form, but change events bubble from fields.
    const target = event.target as unknown as HTMLInputElement;
    const fieldName = target?.name;

    setValidationMessage("");
    setStatus(null);

    if (!fieldName) return;

    clearFieldError(fieldName);
  };

  const handleDivisionChange = (value: string) => {
    setDivision(value);
    setDistrict("");
    setUpazila("");
  };

  const handleDistrictChange = (value: string) => {
    setDistrict(value);
    setUpazila("");
  };

  const toggleFacility = (facility: string) => {
    setStatus(null);
    setSelectedFacilities((current) =>
      current.includes(facility)
        ? current.filter((item) => item !== facility)
        : [...current, facility],
    );
  };

  const clearFacilities = () => {
    setStatus(null);
    setSelectedFacilities([]);
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setLogoError("Upload a JPG, PNG, or WebP image for the logo.");
      return;
    }

    if (file.size > MAX_LOGO_SIZE) {
      setLogoError("The logo must be 2 MB or smaller.");
      return;
    }

    if (logo) URL.revokeObjectURL(logo.previewUrl);

    setLogoError("");
    setStatus(null);
    setLogo({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleLogoRemove = () => {
    if (logo) URL.revokeObjectURL(logo.previewUrl);

    setLogo(null);
    setLogoError("");
    setStatus(null);
  };

  const handleDocumentChange = (
    key: DocumentKey,
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const field = documentFields.find((item) => item.key === key);
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (files.length === 0) return;

    for (const file of files) {
      if (!ALLOWED_DOCUMENT_TYPES.includes(file.type)) {
        setDocumentError(
          `${field?.label ?? "This document"} must be a JPG or PNG file.`,
        );
        return;
      }

      if (file.size > MAX_DOCUMENT_SIZE) {
        setDocumentError(
          `${field?.label ?? "This document"} must be 5 MB or smaller.`,
        );
        return;
      }
    }

    setDocumentError("");
    setStatus(null);
    clearFieldError(key);

    setDocuments((current) => {
      if (!field?.multiple) {
        return { ...current, [key]: [files[0]] };
      }

      const uniqueFiles = files.filter(
        (file) =>
          !current[key].some(
            (existing) =>
              existing.name === file.name &&
              existing.size === file.size &&
              existing.lastModified === file.lastModified,
          ),
      );

      return { ...current, [key]: [...current[key], ...uniqueFiles] };
    });
  };

  const handleDocumentRemove = (key: DocumentKey, index: number) => {
    setDocuments((current) => ({
      ...current,
      [key]: current[key].filter((_, itemIndex) => itemIndex !== index),
    }));
    setDocumentError("");
    setStatus(null);
  };

  const scrollToStatus = () => {
    window.setTimeout(() => {
      document
        .getElementById("form-status")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const nextErrors = validateForm(form);

    // Clear file-selection warnings so they cannot contradict the submit result.
    setDocumentError("");
    setLogoError("");
    setValidationMessage("");
    setStatus(null);

    if (documents.license.length === 0) {
      nextErrors.license = "Upload the hospital license.";
    }

    if (documents.registration.length === 0) {
      nextErrors.registration = "Upload the hospital registration certificate.";
    }

    setErrors(nextErrors);

    const firstErrorKey = validationOrder.find((key) => nextErrors[key]);

    if (firstErrorKey) {
      const errorCount = Object.keys(nextErrors).length;

      setValidationMessage(
        `${errorCount} ${
          errorCount === 1 ? "field needs" : "fields need"
        } attention. Review the highlighted details, then submit again.`,
      );

      window.setTimeout(() => {
        const target = document.getElementById(getErrorTargetId(firstErrorKey));

        target?.scrollIntoView({ behavior: "smooth", block: "center" });
        target?.focus({ preventScroll: true });
      }, 50);

      return;
    }

    if (!userId) {
      setStatus({
        type: "error",
        text: "Sign in to register a hospital so this application can be linked to your account.",
      });
      scrollToStatus();
      return;
    }

    if (!process.env.NEXT_PUBLIC_IMGBB_API_KEY) {
      setStatus({
        type: "error",
        text: "Image upload is not configured. Add NEXT_PUBLIC_IMGBB_API_KEY to your environment and try again.",
      });
      scrollToStatus();
      return;
    }

    const formData = new FormData(form);
    const getValue = (name: string) => String(formData.get(name) ?? "").trim();

    setIsSubmitting(true);
    setStatus({
      type: "info",
      text: "Uploading your documents to imgBB, then submitting the hospital registration...",
    });
    scrollToStatus();

    try {
      const licenseFile = documents.license[0];
      const registrationFile = documents.registration[0];

      if (!licenseFile || !registrationFile) {
        throw new Error(
          "Upload the hospital license and registration certificate.",
        );
      }

      const [
        logoUrl,
        hospitalLicenseUrl,
        registrationCertificateUrl,
        tradeLicenseUrl,
        supportingDocumentUrls,
      ] = await Promise.all([
        logo
          ? uploadImageToImgbb(logo.file, "Hospital logo")
          : Promise.resolve(""),
        uploadImageToImgbb(licenseFile, "Hospital license"),
        uploadImageToImgbb(
          registrationFile,
          "Hospital registration certificate",
        ),
        documents.tradeLicense[0]
          ? uploadImageToImgbb(documents.tradeLicense[0], "Trade license")
          : Promise.resolve(""),
        Promise.all(
          documents.supporting.map((file, index) =>
            uploadImageToImgbb(file, `Supporting document ${index + 1}`),
          ),
        ),
      ]);

      const hospitalData = {
        userId,
        hospitalName: getValue("hospitalName"),
        hospitalType: getValue("hospitalType"),
        hospitalRegistrationNumber: getValue("hospitalRegistrationNumber"),
        establishedYear: getValue("establishedYear")
          ? Number(getValue("establishedYear"))
          : null,
        officialEmail: getValue("officialEmail"),
        officialContactNumber: getValue("officialContactNumber"),
        websiteUrl: getValue("websiteUrl"),
        logoUrl,
        division: getValue("division"),
        district: getValue("district"),
        upazila: getValue("upazila"),
        fullAddress: getValue("fullAddress"),
        postalCode: getValue("postalCode"),
        googleMapsLocation: getValue("googleMapsLocation"),
        facilities: selectedFacilities,
        representativeFullName: getValue("representativeFullName"),
        representativeDesignation: getValue("representativeDesignation"),
        representativeEmail: getValue("representativeEmail"),
        representativeContactNumber: getValue("representativeContactNumber"),
        representativeNid: getValue("representativeNid"),
        documents: {
          hospitalLicenseUrl,
          registrationCertificateUrl,
          tradeLicenseUrl,
          supportingDocumentUrls,
        },
      };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/hospitals`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(hospitalData),
        },
      );

      const result = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            "The hospital registration could not be submitted. Please try again.",
        );
      }

      if (logo) URL.revokeObjectURL(logo.previewUrl);

      form.reset();

      setHospitalType("");
      setDivision("");
      setDistrict("");
      setUpazila("");
      setSelectedFacilities([]);
      setLogo(null);
      setLogoError("");
      setDocuments({
        license: [],
        registration: [],
        tradeLicense: [],
        supporting: [],
      });
      setDocumentError("");
      setErrors({});

      const successMessage =
        result?.message?.trim() ||
        "Hospital registration submitted successfully.";
      const punctuatedMessage = /[.!?]$/.test(successMessage)
        ? successMessage
        : `${successMessage}.`;

      setStatus({
        type: "success",
        text: `${punctuatedMessage} Your application is pending administrative verification.`,
      });
      scrollToStatus();
    } catch (error) {
      console.error("Hospital registration submission failed:", error);

      setStatus({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Something went wrong while submitting the hospital registration. Please try again.",
      });
      scrollToStatus();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf9] text-zinc-900">
      <section className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <Link
          className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
          href="/"
        >
          <ArrowLeftIcon className="size-4" />
          Back to home
        </Link>

        <div className="mt-5 flex items-start gap-3 sm:gap-4">
          <span className="hidden size-12 shrink-0 items-center justify-center rounded-2xl bg-[#e8f5f1] text-[#0d8a76] ring-1 ring-teal-100 sm:flex">
            <BuildingIcon className="size-6" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
              Hospital onboarding
            </p>
            <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-zinc-900 sm:text-3xl lg:text-[34px]">
              Register Your Hospital
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-500">
              Join NHIMS to manage your doctors, appointments, and healthcare
              services from one verified national platform.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl border border-teal-100 bg-[#e8f5f1] p-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
            <ShieldCheckIcon className="size-4" />
          </span>
          <div>
            <p className="text-[13px] font-medium text-teal-900">
              Administrative verification required
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-teal-800">
              Every hospital application is reviewed by the NHIMS team.
              Dashboard access is enabled only after your license and
              registration documents are verified.
            </p>
          </div>
        </div>


        <nav
          aria-label="Jump to a form section"
          className="mt-5 overflow-x-auto pb-1"
        >
          <ol className="flex w-max items-center gap-2 sm:w-auto sm:flex-wrap">
            {sectionLinks.map((section, index) => (
              <li key={section.id}>
                <a
                  className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-teal-200 hover:text-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                  href={`#${section.id}`}
                >
                  <span className="text-[10px] font-semibold text-teal-700">
                    {index + 1}
                  </span>
                  {section.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <form
          className="mt-5 space-y-5"
          noValidate
          onChange={handleFormChange}
          onSubmit={handleSubmit}
        >
          {validationMessage ? (
            <div
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3"
              role="alert"
            >
              <AlertIcon className="mt-0.5 size-4 shrink-0 text-red-600" />
              <p className="text-xs font-medium leading-relaxed text-red-700">
                {validationMessage}
              </p>
            </div>
          ) : null}

          {/* 1. Basic information */}
          <section
            aria-labelledby="basic-information-heading"
            className={`${sectionClass} scroll-mt-24`}
            id="basic-information"
          >
            <SectionHeader
              description="Tell us about your hospital and how patients can reach it."
              icon={<BuildingIcon className="size-4" />}
              id="basic-information-heading"
              step={1}
              title="Hospital basic information"
            />

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <TextField
                autoComplete="organization"
                className="sm:col-span-2"
                error={errors.hospitalName}
                hint="Use the name exactly as it appears on your registration certificate."
                id="hospitalName"
                label="Hospital name"
                placeholder="Dhaka Medical College Hospital"
                required
              />

              <SelectField
                error={errors.hospitalType}
                id="hospitalType"
                label="Hospital type"
                onChange={setHospitalType}
                options={hospitalTypes}
                placeholder="Select hospital type"
                required
                value={hospitalType}
              />

              <TextField
                error={errors.hospitalRegistrationNumber}
                hint="As printed on the hospital registration certificate."
                id="hospitalRegistrationNumber"
                label="Hospital registration number"
                placeholder="e.g. HOSP-2024-00123"
                required
              />

              <TextField
                error={errors.establishedYear}
                id="establishedYear"
                inputMode="numeric"
                label="Established year"
                max="2100"
                min="1800"
                placeholder="1995"
                type="number"
              />

              <TextField
                autoComplete="email"
                error={errors.officialEmail}
                hint="Used for verification and official NHIMS notices."
                id="officialEmail"
                label="Official email address"
                placeholder="info@hospital.org"
                required
                type="email"
              />

              <TextField
                autoComplete="tel"
                error={errors.officialContactNumber}
                hint="Include the country code, e.g. +880."
                id="officialContactNumber"
                label="Official contact number"
                placeholder="+880 1XXX-XXXXXX"
                required
                type="tel"
              />

              <TextField
                autoComplete="url"
                error={errors.websiteUrl}
                id="websiteUrl"
                label="Website URL"
                placeholder="https://hospital.org"
                type="url"
              />

              <div className="space-y-1.5 sm:col-span-2">
                <div className="flex items-baseline gap-1.5">
                  <label
                    className="block text-[13px] font-medium text-zinc-700"
                    htmlFor="hospitalLogo"
                  >
                    Hospital logo
                  </label>
                  <span className="text-[11px] font-normal text-zinc-400">
                    Optional
                  </span>
                </div>

                <div
                  className={`rounded-xl border border-dashed p-4 ${
                    logoError
                      ? "border-red-300 bg-red-50/40"
                      : "border-zinc-300 bg-zinc-50/60"
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      {logo ? (
                        <Image
                          alt="Hospital logo preview"
                          className="size-14 shrink-0 rounded-lg border border-zinc-200 bg-white object-contain"
                          height={56}
                          src={logo.previewUrl}
                          unoptimized
                          width={56}
                        />
                      ) : (
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm">
                          <ImageIcon className="size-5" />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-800">
                          {logo ? logo.file.name : "No logo selected"}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {logo
                            ? `${formatFileSize(logo.file.size)} · ${
                                logo.file.type === "image/png"
                                  ? "PNG"
                                  : logo.file.type === "image/webp"
                                    ? "WebP"
                                    : "JPG"
                              }`
                            : "PNG, JPG, or WebP · Max 2 MB"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {logo ? (
                        <button
                          className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                          onClick={handleLogoRemove}
                          type="button"
                        >
                          Remove
                        </button>
                      ) : null}

                      <input
                        accept="image/png,image/jpeg,image/webp"
                        aria-describedby={
                          logoError ? "hospitalLogo-error" : undefined
                        }
                        aria-invalid={logoError ? true : undefined}
                        className="peer sr-only"
                        id="hospitalLogo"
                        name="hospitalLogo"
                        onChange={handleLogoChange}
                        type="file"
                      />
                      <label
                        className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600/40"
                        htmlFor="hospitalLogo"
                      >
                        <UploadIcon className="size-3.5" />
                        {logo ? "Replace logo" : "Choose logo"}
                      </label>
                    </div>
                  </div>

                  {logoError ? (
                    <p
                      className="mt-2 flex items-start gap-1 text-xs font-medium text-red-600"
                      id="hospitalLogo-error"
                      role="alert"
                    >
                      <AlertIcon className="mt-px size-3.5 shrink-0" />
                      {logoError}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          </section>

          {/* 2. Address */}
          <section
            aria-labelledby="address-heading"
            className={`${sectionClass} scroll-mt-24`}
            id="address"
          >
            <SectionHeader
              description="Use the official address that appears on your hospital license."
              icon={<MapPinIcon className="size-4" />}
              id="address-heading"
              step={2}
              title="Hospital address information"
            />

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
              <SelectField
                id="division"
                label="Division"
                onChange={handleDivisionChange}
                options={divisions}
                placeholder="Select division"
                value={division}
              />

              <SelectField
                disabled={!division}
                id="district"
                label="District"
                onChange={handleDistrictChange}
                options={districtOptions}
                placeholder={
                  division ? "Select district" : "Select a division first"
                }
                value={district}
              />

              <SelectField
                disabled={!district}
                id="upazila"
                label="Upazila"
                onChange={setUpazila}
                options={upazilaOptions}
                placeholder={
                  district ? "Select upazila" : "Select a district first"
                }
                value={upazila}
              />

              <Field
                className="sm:col-span-2 lg:col-span-3"
                error={errors.fullAddress}
                hint="Include house, road, area, and a nearby landmark."
                id="fullAddress"
                label="Full hospital address"
                required
              >
                <textarea
                  aria-describedby={
                    errors.fullAddress
                      ? "fullAddress-error"
                      : "fullAddress-hint"
                  }
                  aria-invalid={errors.fullAddress ? true : undefined}
                  autoComplete="street-address"
                  className={
                    errors.fullAddress ? textareaErrorClass : textareaClass
                  }
                  id="fullAddress"
                  name="fullAddress"
                  placeholder="House, road, area, and nearby landmark"
                  required
                  rows={3}
                />
              </Field>

              <TextField
                autoComplete="postal-code"
                error={errors.postalCode}
                hint="4 digits"
                id="postalCode"
                inputMode="numeric"
                label="Postal code"
                placeholder="1205"
                type="text"
              />

              <TextField
                className="sm:col-span-2"
                error={errors.googleMapsLocation}
                id="googleMapsLocation"
                label="Google Maps location"
                placeholder="https://maps.google.com/..."
                type="url"
              />
            </div>
          </section>

          {/* 3. Facilities */}
          <section
            aria-labelledby="facilities-heading"
            className={`${sectionClass} scroll-mt-24`}
            id="facilities"
          >
            <SectionHeader
              description="Select every service your hospital provides today."
              icon={<PulseIcon className="size-4" />}
              id="facilities-heading"
              step={3}
              title="Hospital facilities"
            />

            <div className="p-5 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p
                  aria-live="polite"
                  className="text-xs text-zinc-500"
                  id="facilities-count"
                >
                  <span className="font-semibold text-zinc-700">
                    {selectedFacilities.length}
                  </span>{" "}
                  of {facilities.length} facilities selected
                </p>

                {selectedFacilities.length > 0 ? (
                  <button
                    className="shrink-0 text-xs font-medium text-teal-700 transition-colors hover:text-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                    onClick={clearFacilities}
                    type="button"
                  >
                    Clear all
                  </button>
                ) : null}
              </div>

              <div
                aria-describedby="facilities-count"
                aria-labelledby="facilities-heading"
                className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
                role="group"
              >
                {facilities.map((facility) => {
                  const checked = selectedFacilities.includes(facility);

                  return (
                    <label
                      className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition-colors ${
                        checked
                          ? "border-teal-300 bg-[#eef8f5] text-teal-900"
                          : "border-zinc-200 bg-white text-zinc-700 hover:border-teal-200 hover:bg-zinc-50"
                      }`}
                      key={facility}
                    >
                      <input
                        checked={checked}
                        className="peer sr-only"
                        name="facilities"
                        onChange={() => toggleFacility(facility)}
                        type="checkbox"
                        value={facility}
                      />
                      <span
                        className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600/40 peer-focus-visible:ring-offset-1 ${
                          checked
                            ? "border-[#0d8a76] bg-[#0d8a76] text-white"
                            : "border-zinc-300 bg-white text-transparent"
                        }`}
                      >
                        <CheckIcon className="size-3" />
                      </span>
                      <span className="leading-snug">{facility}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4. Representative */}
          <section
            aria-labelledby="representative-heading"
            className={`${sectionClass} scroll-mt-24`}
            id="representative"
          >
            <SectionHeader
              description="This person will be linked to the hospital admin account after verification."
              icon={<UserIcon className="size-4" />}
              id="representative-heading"
              step={4}
              title="Hospital representative information"
            />

            <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
              <TextField
                autoComplete="name"
                error={errors.representativeFullName}
                hint="As printed on the representative's NID."
                id="representativeFullName"
                label="Representative full name"
                placeholder="Md. Rahim Uddin"
                required
              />

              <TextField
                error={errors.representativeDesignation}
                id="representativeDesignation"
                label="Designation"
                placeholder="Hospital Director"
                required
              />

              <TextField
                autoComplete="email"
                error={errors.representativeEmail}
                hint="This email will receive NHIMS verification updates."
                id="representativeEmail"
                label="Official email"
                placeholder="director@hospital.org"
                required
                type="email"
              />

              <TextField
                autoComplete="tel"
                error={errors.representativeContactNumber}
                id="representativeContactNumber"
                label="Contact number"
                placeholder="+880 1XXX-XXXXXX"
                required
                type="tel"
              />

              <TextField
                className="sm:col-span-2"
                error={errors.representativeNid}
                hint="10, 13, or 17 digits."
                id="representativeNid"
                inputMode="numeric"
                label="NID number"
                placeholder="Enter the representative's NID number"
              />
            </div>
          </section>

          {/* 5. Legal documents */}
          <section
            aria-labelledby="legal-documents-heading"
            className={`${sectionClass} scroll-mt-24`}
            id="legal-documents"
          >
            <SectionHeader
              description="Upload clear JPG or PNG images, up to 5 MB each."
              icon={<FileIcon className="size-4" />}
              id="legal-documents-heading"
              step={5}
              title="Legal documents"
            />

            <div className="space-y-3 p-5 sm:p-6">
              {documentFields.map((field) => {
                const files = documents[field.key];
                const fieldError = errors[field.key];

                return (
                  <div
                    className={`rounded-xl border p-4 ${
                      fieldError
                        ? "border-red-300 bg-red-50/40"
                        : "border-dashed border-zinc-300 bg-zinc-50/60"
                    }`}
                    key={field.key}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-teal-700 shadow-sm ring-1 ring-zinc-200/60">
                          <FileIcon className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-1">
                            <p className="text-sm font-medium text-zinc-800">
                              {field.label}
                              {field.required ? (
                                <span
                                  aria-hidden="true"
                                  className="ml-0.5 text-red-500"
                                >
                                  *
                                </span>
                              ) : null}
                            </p>
                            {!field.required ? (
                              <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                                Optional
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                            {field.description}
                          </p>
                          <p className="mt-1 text-[11px] text-zinc-400">
                            JPG or PNG · up to 5 MB
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2 sm:pt-1">
                        <input
                          accept=".jpg,.jpeg,.png,image/jpeg,image/jpg,image/png"
                          aria-describedby={
                            fieldError
                              ? `document-${field.key}-error`
                              : undefined
                          }
                          aria-invalid={fieldError ? true : undefined}
                          className="peer sr-only"
                          id={`document-${field.key}`}
                          multiple={field.multiple}
                          name={`document-${field.key}`}
                          onChange={(event) =>
                            handleDocumentChange(field.key, event)
                          }
                          type="file"
                        />
                        <label
                          className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-600/40"
                          htmlFor={`document-${field.key}`}
                        >
                          <UploadIcon className="size-3.5" />
                          {getDocumentActionLabel(field, files.length)}
                        </label>
                      </div>
                    </div>

                    {files.length > 0 ? (
                      <ul className="mt-3 space-y-2">
                        {files.map((file, index) => (
                          <li
                            className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2"
                            key={`${file.name}-${file.lastModified}-${index}`}
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <FileIcon className="size-3.5 shrink-0 text-teal-700" />
                              <span
                                className="truncate text-xs text-zinc-700"
                                title={file.name}
                              >
                                {file.name}
                              </span>
                              <span className="shrink-0 text-[11px] text-zinc-400">
                                {formatFileSize(file.size)}
                              </span>
                            </span>

                            <button
                              aria-label={`Remove ${file.name}`}
                              className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/30"
                              onClick={() =>
                                handleDocumentRemove(field.key, index)
                              }
                              type="button"
                            >
                              <XIcon className="size-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    {fieldError ? (
                      <p
                        className="mt-2 flex items-start gap-1 text-xs font-medium leading-relaxed text-red-600"
                        id={`document-${field.key}-error`}
                      >
                        <AlertIcon className="mt-px size-3.5 shrink-0" />
                        {fieldError}
                      </p>
                    ) : null}
                  </div>
                );
              })}

              {documentError ? (
                <p
                  className="flex items-start gap-1 text-xs font-medium leading-relaxed text-red-600"
                  role="alert"
                >
                  <AlertIcon className="mt-px size-3.5 shrink-0" />
                  {documentError}
                </p>
              ) : null}
            </div>
          </section>

          {/* Actions */}
          <div
            className={`${sectionClass} scroll-mt-24`}
            id="submit-registration"
          >
            <div className="p-5 sm:p-6">
              {status ? (
                <div
                  className={`mb-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 ${
                    status.type === "error"
                      ? "border-red-200 bg-red-50"
                      : "border-teal-200 bg-[#e8f5f1]"
                  }`}
                  id="form-status"
                  role={status.type === "error" ? "alert" : "status"}
                >
                  {status.type === "success" ? (
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-teal-700" />
                  ) : status.type === "error" ? (
                    <AlertIcon className="mt-0.5 size-4 shrink-0 text-red-600" />
                  ) : (
                    <InfoIcon className="mt-0.5 size-4 shrink-0 text-teal-700" />
                  )}
                  <p
                    className={`text-xs font-medium leading-relaxed ${
                      status.type === "error" ? "text-red-700" : "text-teal-900"
                    }`}
                  >
                    {status.text}
                  </p>
                </div>
              ) : null}

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500">
                  <span aria-hidden="true" className="text-red-500">
                    *
                  </span>{" "}
                  Required field
                </p>

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  <Link
                    className="inline-flex h-11 items-center justify-center rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30"
                    href="/"
                  >
                    Cancel
                  </Link>
                  <button
                    aria-busy={isSubmitting}
                    className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0d8a76] px-5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#0a7362] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#0d8a76]/60 disabled:hover:bg-[#0d8a76]/60"
                    disabled={isSubmitting}
                    type="submit"
                  >
                    {isSubmitting
                      ? "Submitting registration..."
                      : "Submit Hospital Registration"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
};

export default HospitalRegisterPage;
