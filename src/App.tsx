import { useState, useEffect, useRef, FormEvent } from "react";
import { 
  User, 
  Calendar, 
  MessageSquare, 
  Heart, 
  ShoppingBag, 
  MapPin, 
  Check, 
  AlertCircle, 
  CheckCircle, 
  ChevronDown, 
  ChevronUp, 
  Trash2,
  Lock,
  Mail,
  Dribbble,
  Map as MapIcon,
  HelpCircle,
  Loader2,
  Bomb,
  Coins,
  Handshake
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Get Google Maps Platform secret key
const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY";

// Coordinates for Jeddah, KSA as a natural Arabic location default center
const DIRECT_DEFAULT_CENTER = { lat: 21.5433, lng: 39.1728 };

// Standard Saudi Cities and Districts list
const CITIES_DISTRICTS: Record<string, string[]> = {
  "جدة": [
    "الشاطئ", "الخالدية", "النعيم", "الروضة", "الفيصلية", "السلامة", "الزهراء", "الحمراء", "الأندلس", "المروة", "الصفا", "السامر", "مشرفة", "النسيم", "السليمانية", "الوزيرية", "السنابل", "الحمدانية", "أبحر الجنوبية", "أبحر الشمالية", "البساتين", "المرجان", "النزهة", "البوادي", "الشرفية", "الرويس", "الكندرة", "العمارية", "البلد", "البغدادية الشرقية", "البغدادية الغربية", "الروابي", "الفيحاء", "الثغر", "حي الجامعة", "المنتزهات", "أم السلم", "الحرازات", "الربوة", "الريان", "الرحمانية", "طيبة", "الهدى", "الأجواد", "المنار", "الياقوت", "الصواري", "اللؤلؤ", "الزمرد", "الفردوس", "مريخ", "التيسير", "أبرق الرغامة", "الخمرة", "القرينية", "الفضيلية", "السروات", "الوفاء", "رياض جدة", "حي آخر"
  ],
  "الرياض": [
    "الياسمين", "الملقا", "الصحافة", "النرجس", "العقيق", "الغدير", "الروضة", "الريان", "السلي", "الملز", "العليا", "السليمانية", "النخيل", "حطين", "طويق", "المنار", "النسيم", "الشفا", "السويدي", "حي آخر"
  ],
  "مكة المكرمة": [
    "العوالي", "بطحاء قريش", "الشوقية", "العزيزية", "النسيم", "النزهة", "الزاهر", "الشرايع", "الهجرة", "حي آخر"
  ],
  "المدينة المنورة": [
    "العزيزية", "الفيصلية", "العريض", "الحزام", "الهجرة", "سيد الشهداء", "القبلتين", "شوران", "النهلة", "حي آخر"
  ],
  "الدمام": [
    "الفيصلية", "الشاطئ", "النزهة", "المباركية", "الجلوية", "الزهور", "الريان", "المنار", "حي آخر"
  ],
  "الخبر": [
    "الحزام الذهبي", "الحزام الأخضر", "الراكة", "العقربية", "البايونية", "الجسر", "الخزامى", "حي آخر"
  ],
  "الطائف": [
    "شهار", "الجال", "الفيصلية", "القيم", "الحوية", "السامر", "الوشحاء", "حي آخر"
  ],
  "خميس مشيط": [
    "الراكي", "العزيزية", "النهضة", "المنتزه", "حسام", "الشفاء", "حي آخر"
  ],
  "أبها": [
    "الموظفين", "المروج", "المنهل", "الربوة", "السد", "البديع", "حي آخر"
  ],
  "أخرى": [
    "حي آخر"
  ]
};

function CapsuleIcon({ className = "", isSelected = false }: { className?: string; isSelected?: boolean }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} transition-all duration-300 transform ${isSelected ? "scale-110 drop-shadow-[0_4px_8px_rgba(239,68,68,0.3)]" : "drop-shadow-[0_1px_2px_rgba(0,0,0,0.05)]"}`} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Tilted container at ~35 degrees */}
      <g transform="rotate(-35 50 50)">
        {/* Soft shadow */}
        <rect x="34" y="14" width="32" height="72" rx="16" fill="black" opacity="0.1" />
        
        {/* White bottom half */}
        <path d="M34 50 V68 C34 76.84 41.16 84 50 84 C58.84 84 66 76.84 66 68 V50 H34" fill="#FFFFFF" />
        {/* White half glossy gradient overlay */}
        <path d="M34 50 V68 C34 76.84 41.16 84 50 84 C58.84 84 66 76.84 66 68 V50 H34" fill="url(#whiteGlow)" opacity="0.9" />
        
        {/* Red top half */}
        <path d="M34 32 C34 23.16 41.16 16 50 16 C58.84 16 66 23.16 66 32 V50 H34 V32" fill="#DC2626" />
        {/* Red half glossy gradient overlay */}
        <path d="M34 32 C34 23.16 41.16 16 50 16 C58.84 16 66 23.16 66 32 V50 H34 V32" fill="url(#redGlow)" />

        {/* Glossy long highlight reflection across the center of the capsule */}
        <rect x="38" y="20" width="4" height="60" rx="2" fill="white" opacity="0.3" />
        
        {/* The elegant cursive "Signature" script text on the capsule */}
        {/* Part of "Signature" winding across the red half */}
        <path 
          d="M 40,28 C 42,28.5 44,27 46,28 C 48,29 48,31 50,30.5 C 52,30 53,28 55,29 C 57,30 58,32 60,31.5" 
          stroke="#111" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          opacity="0.25" 
        />
        <path 
          d="M 40,36 C 42,37 45,35 47,37.5 C 49,40 51,39 53,38 C 55,37 57,39 59,38" 
          stroke="#000" 
          strokeWidth="1.2" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          opacity="0.3" 
        />

        {/* Part of "Signature" winding across the white half */}
        <path 
          d="M 40,56 C 42,57 44,55 46,57.5 C 48,60 50,59 52,58 C 54,57 56,59 58,58" 
          stroke="#475569" 
          strokeWidth="1.3" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          opacity="0.45" 
        />
        <path 
          d="M 39,66 C 41,66.5 43,65 45,66 C 47,67 47,69 49,68.5 C 51,68 52,66 54,67 C 56,68 57,70 59,69.5" 
          stroke="#334155" 
          strokeWidth="1.5" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          opacity="0.5" 
        />

        {/* Subtle center ring/groove divider */}
        <line x1="34" y1="50" x2="66" y2="50" stroke="#000000" strokeWidth="1" opacity="0.15" />
      </g>
      <defs>
        <linearGradient id="redGlow" x1="50" y1="16" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#EF4444" />
          <stop offset="0.6" stopColor="#DC2626" />
          <stop offset="1" stopColor="#991B1B" />
        </linearGradient>
        <linearGradient id="whiteGlow" x1="50" y1="50" x2="50" y2="84" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" />
          <stop offset="0.7" stopColor="#F1F5F9" />
          <stop offset="1" stopColor="#CBD5E1" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function CashBagIcon({ className = "", isSelected = false }: { className?: string; isSelected?: boolean }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} transition-all duration-300 transform ${isSelected ? "scale-115 drop-shadow-[0_6px_16px_rgba(59,130,246,0.35)]" : "drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]"}`} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* 500 SAR Blue Saudi Banknote Gradient */}
        <linearGradient id="sar500Banknote" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0B132A" />
          <stop offset="35%" stopColor="#1E3A8A" />
          <stop offset="70%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#93C5FD" />
        </linearGradient>

        {/* 100 SAR Red/Brown Saudi Banknote Gradient */}
        <linearGradient id="sar100Banknote" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3B111A" />
          <stop offset="30%" stopColor="#7F1D1D" />
          <stop offset="75%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#FECACA" />
        </linearGradient>

        {/* Soft plastic glossy reflection highlight */}
        <linearGradient id="bagReflection" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="15%" stopColor="#FFFFFF" stopOpacity="0.3" />
          <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.0" />
          <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.5" />
        </linearGradient>

        {/* 100 SAR shemagh pattern (Red checker) */}
        <pattern id="shemaghPattern" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="none" />
          <line x1="0" y1="0" x2="2" y2="2" stroke="#DC2626" strokeWidth="0.35" />
          <line x1="2" y1="0" x2="0" y2="2" stroke="#B91C1C" strokeWidth="0.35" />
        </pattern>
      </defs>

      {/* Global group tilted at -28 degrees, matching the photo's orientation exactly */}
      <g transform="rotate(-28 50 50)">
        
        {/* ==================== BAG 1: 100 SAR (RED) (Bottom Left, Underneath) ==================== */}
        <g transform="translate(14, 24)">
          {/* Outer Bag Shadow */}
          <rect x="0" y="0" width="46" height="46" rx="4" fill="#000" opacity="0.18" filter="blur(1px)" />

          {/* Transparent Plastic Bag body with double edge weld */}
          <rect x="0" y="0" width="46" height="46" rx="3" fill="#FFFFFF" fillOpacity="0.08" stroke="#FFFFFF" strokeWidth="1.2" strokeOpacity="0.5" />
          <rect x="1" y="1" width="44" height="44" rx="2" stroke="#E2E8F0" strokeWidth="0.4" strokeOpacity="0.3" />

          {/* White Plastic Sealing Channel near the top (Zip Lock) */}
          <rect x="0" y="0" width="46" height="6" rx="1" fill="#FFFFFF" fillOpacity="0.2" />
          <line x1="0" y1="4.5" x2="46" y2="4.5" stroke="#FFFFFF" strokeWidth="0.75" strokeOpacity="0.8" />
          <line x1="0" y1="3" x2="46" y2="3" stroke="#CBD5E1" strokeWidth="0.5" strokeOpacity="0.6" />
          {/* Subtle zipper slider (white tab on one side) */}
          <rect x="3" y="1.5" width="4" height="2.5" rx="0.5" fill="#FFFFFF" opacity="0.95" />

          {/* 100 SAR Banknote Inside (Slightly tilted inside the bag) */}
          <g transform="translate(3, 8) rotate(1.5)">
            {/* The banknote paper base */}
            <rect x="0" y="0" width="40" height="24" rx="1.5" fill="url(#sar100Banknote)" stroke="#5C161E" strokeWidth="0.5" />
            
            {/* Intricate Arabic banknote borders */}
            <rect x="1" y="1" width="38" height="22" rx="1" fill="none" stroke="#FEE2E2" strokeWidth="0.3" strokeOpacity="0.4" strokeDasharray="2, 1" />

            {/* Saudi Arabian National Emblem - Palm & Swords on the left */}
            <g transform="translate(6, 12) scale(0.6)">
              {/* Palm Tree */}
              <path d="M 0,-6 C 0,-9 -4,-9 -5,-11 C -1,-11 -1,-7 0,-6" fill="#FEF08A" opacity="0.8" />
              <path d="M 0,-6 C 0,-9 4,-9 5,-11 C 1,-11 1,-7 0,-6" fill="#FEF08A" opacity="0.8" />
              <path d="M 0,-3 C 0,-6 -6,-6 -8,-7 C -3,-7 -2,-4 0,-3" fill="#FEF08A" opacity="0.8" />
              <path d="M 0,-3 C 0,-6 6,-6 8,-7 C 3,-7 3,-4 0,-3" fill="#FEF08A" opacity="0.8" />
              {/* Trunk */}
              <rect x="-0.6" y="-6" width="1.2" height="8" rx="0.3" fill="#FEF08A" opacity="0.8" />
              {/* Crossed Swords */}
              <path d="M -5,4 L 5,0 M -3,5 L 3,-1" stroke="#FEF08A" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
              <path d="M 5,4 L -5,0 M 3,5 L -3,-1" stroke="#FEF08A" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
            </g>

            {/* King Salman's Portrait Medallion in the middle-right */}
            <g transform="translate(28, 12)">
              {/* Background vignette circle */}
              <ellipse cx="0" cy="0" rx="6" ry="7" fill="#FECACA" fillOpacity="0.15" stroke="#FFFFFF" strokeWidth="0.3" strokeOpacity="0.4" />
              
              {/* Cursively drawn portrait structure representation */}
              {/* King's Red Checkered Shemagh (Ghutra) shape */}
              <path d="M -4,-4 C -2,-7 2,-7 4,-4 C 5,-2 4,3 3,5 C 2,6 -2,6 -3,5 C -4,3 -5,-2 -4,-4 Z" fill="url(#shemaghPattern)" />
              {/* Under-cap white border */}
              <path d="M -3,-4 C -1,-5 1,-5 3,-4" stroke="#FFFFFF" strokeWidth="0.8" fill="none" />
              {/* Black Agal (Double cord at the top of the head) */}
              <path d="M -3.5,-4.5 C -1,-5.5 1,-5.5 3.5,-4.5" stroke="#000000" strokeWidth="0.75" fill="none" />
              <path d="M -3,-3.8 C -1,-4.5 1,-4.5 3,-3.8" stroke="#111111" strokeWidth="0.5" fill="none" />
              
              {/* Face silhouette & black beard details */}
              <ellipse cx="0" cy="0.5" rx="2.2" ry="2.8" fill="#FCA5A5" />
              {/* Eyes, nose outline */}
              <path d="M -1,-0.5 L -0.5,0.5 H 0" stroke="#7F1D1D" strokeWidth="0.3" fill="none" />
              {/* Beard/Mustache */}
              <path d="M -2,0.8 C -1.5,2.5 1.5,2.5 2,0.8 C 1.5,0.2 0.5,0.3 -2,0.8" fill="#1E293B" opacity="0.85" />
              {/* Black Robe/Bisht shoulders */}
              <path d="M -5,5.5 C -3,3.5 3,3.5 5,5.5" stroke="#1F2937" strokeWidth="1.8" fill="none" />
              {/* Gold Embroidery (Zari) on Bisht neckline */}
              <path d="M -2,4 Q 0,3 2,4" stroke="#EAB308" strokeWidth="0.4" fill="none" />
            </g>

            {/* Shining holographic security strip */}
            <rect x="13" y="0" width="2.5" height="24" fill="#EAB308" fillOpacity="0.4" />
            <line x1="14.25" y1="0" x2="14.25" y2="24" stroke="#FEF08A" strokeWidth="0.6" strokeDasharray="1.5, 1" />

            {/* Cursive Arabic Text "مؤسسة النقد العربي السعودي" */}
            <path d="M 4,4 Q 10,2 16,4 T 22,3" stroke="#FEE2E2" strokeWidth="0.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.6" />
            
            {/* Currency values: "100" and "١۰۰" */}
            <text x="3" y="21" fill="#FEF08A" fontSize="4.5" fontWeight="bold" fontFamily="sans-serif" letterSpacing="-0.2" opacity="0.9">100</text>
            <text x="21" y="21" fill="#FEF08A" fontSize="3.5" fontWeight="black" fontFamily="sans-serif" opacity="0.85">١۰۰</text>
          </g>

          {/* Realistic bag light highlights & reflection overlay */}
          <rect x="0" y="0" width="46" height="46" fill="url(#bagReflection)" pointerEvents="none" style={{ mixBlendMode: "screen" }} />
          {/* Circular punch hole for bag hanger */}
          <circle cx="23" cy="2.5" r="1.2" fill="#000" opacity="0.15" />
          <circle cx="23" cy="2.5" r="1.1" fill="#F8FAFC" opacity="0.1" stroke="#FFFFFF" strokeWidth="0.2" />
        </g>

        {/* ==================== BAG 2: 500 SAR (BLUE) (Top Right, Overlapped) ==================== */}
        <g transform="translate(42, 10)">
          {/* Outer Bag Shadow */}
          <rect x="0" y="0" width="48" height="48" rx="4" fill="#000" opacity="0.22" filter="blur(1.5px)" />

          {/* Transparent Plastic Bag body with thicker double edge weld */}
          <rect x="0" y="0" width="48" height="48" rx="3" fill="#FFFFFF" fillOpacity="0.1" stroke="#FFFFFF" strokeWidth="1.4" strokeOpacity="0.6" />
          <rect x="1" y="1" width="46" height="46" rx="2" stroke="#E2E8F0" strokeWidth="0.5" strokeOpacity="0.4" />

          {/* White Plastic Sealing Channel near the top (Zip Lock) */}
          <rect x="0" y="0" width="48" height="6.5" rx="1" fill="#FFFFFF" fillOpacity="0.2" />
          <line x1="0" y1="4.8" x2="48" y2="4.8" stroke="#FFFFFF" strokeWidth="0.85" strokeOpacity="0.85" />
          <line x1="0" y1="3.2" x2="48" y2="3.2" stroke="#CBD5E1" strokeWidth="0.6" strokeOpacity="0.7" />
          {/* Blue zipper slider matching real seals */}
          <rect x="38" y="1.5" width="4" height="2.8" rx="0.5" fill="#3B82F6" opacity="0.95" />

          {/* 500 SAR Banknote Inside (Precisely tilted mirroring the image) */}
          <g transform="translate(3, 9) rotate(-1)">
            {/* The banknote paper base */}
            <rect x="1" y="0" width="40" height="25" rx="1.5" fill="url(#sar500Banknote)" stroke="#111B30" strokeWidth="0.5" />
            
            {/* Intricate Arabic geometric borders */}
            <rect x="2" y="1" width="38" height="23" rx="1" fill="none" stroke="#DBEAFE" strokeWidth="0.32" strokeOpacity="0.4" strokeDasharray="2, 1.5" />

            {/* Saudi Arabian National Emblem - Palm & Swords on the left */}
            <g transform="translate(7, 13) scale(0.65)">
              <path d="M 0,-6 C 0,-9 -4,-9 -5,-11 C -1,-11 -1,-7 0,-6" fill="#93C5FD" opacity="0.8" />
              <path d="M 0,-6 C 0,-9 4,-9 5,-11 C 1,-11 1,-7 0,-6" fill="#93C5FD" opacity="0.8" />
              <path d="M 0,-3 C 0,-6 -6,-6 -8,-7 C -3,-7 -2,-4 0,-3" fill="#93C5FD" opacity="0.8" />
              <path d="M 0,-3 C 0,-6 6,-6 8,-7 C 3,-7 3,-4 0,-3" fill="#93C5FD" opacity="0.8" />
              <rect x="-0.6" y="-6" width="1.2" height="8" rx="0.3" fill="#93C5FD" opacity="0.8" />
              <path d="M -5,4 L 5,0 M -3,5 L 3,-1" stroke="#93C5FD" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
              <path d="M 5,4 L -5,0 M 3,5 L -3,-1" stroke="#93C5FD" strokeWidth="0.7" strokeLinecap="round" opacity="0.8" />
            </g>

            {/* King Abdulaziz's Portrait Medallion in the middle-right */}
            <g transform="translate(29, 12)">
              {/* Background circular vignette stamp */}
              <ellipse cx="0" cy="0" rx="6.5" ry="7.5" fill="#BFDBFE" fillOpacity="0.15" stroke="#FFFFFF" strokeWidth="0.3" strokeOpacity="0.4" />
              
              {/* White Shemagh (Ghutra) structure representation */}
              <path d="M -4.5,-4.2 C -2.5,-7.2 2.5,-7.2 4.5,-4.2 C 5.5,-2.2 4.5,3.3 3.5,5.3 C 2.5,6.3 -2.5,6.3 -3.5,5.3 C -4.5,3.3 -5.5,-2.2 -4.5,-4.2 Z" fill="#FFFFFF" opacity="0.9" />
              {/* Subtle shading in folds of white ghutra */}
              <path d="M -3.5,-2 C -2,-4 2,-4 3.5,-2" stroke="#CBD5E1" strokeWidth="0.5" fill="none" />
              {/* Thick black agal cord */}
              <path d="M -3.8,-4.2 C -1,-5.2 1,-5.2 3.8,-4.2" stroke="#111111" strokeWidth="0.9" fill="none" />
              <path d="M -3.2,-3.4 C -1,-4.2 1,-4.2 3.2,-3.4" stroke="#000000" strokeWidth="0.6" fill="none" />
              
              {/* Royal face, dark beard & mustache exactly as in image */}
              <ellipse cx="0" cy="0.6" rx="2.3" ry="2.9" fill="#FEE2E2" />
              {/* Features detail */}
              <path d="M -0.8,-0.4 L -0.4,0.4 H 0.1" stroke="#1E3A8A" strokeWidth="0.3" fill="none" />
              {/* Dark full beard representing King Abdulaziz */}
              <path d="M -2,0.8 C -1.5,2.6 1.5,2.6 2,0.8 C 1.2,0.1 0.4,0.2 -2,0.8" fill="#0A0F1D" opacity="0.95" />
              
              {/* Deep charcoal gray/black Bisht shoulders */}
              <path d="M -5.5,5.8 C -3,3.8 3,3.8 5.5,5.8" stroke="#1F2937" strokeWidth="2.0" fill="none" />
              {/* Elegant Gold Embroidery (Zari embroidery) along Bisht borders */}
              <path d="M -2.5,4.2 Q 0,3.2 2.5,4.2" stroke="#F59E0B" strokeWidth="0.5" fill="none" />
            </g>

            {/* Shimmering vertical holographic security strip/thread */}
            <rect x="14" y="0" width="2.5" height="25" fill="#3B82F6" fillOpacity="0.3" />
            <line x1="15.25" y1="0" x2="15.25" y2="25" stroke="#93C5FD" strokeWidth="0.6" strokeDasharray="1.5, 1" />

            {/* Blue circular emblem water stamp in lower center */}
            <circle cx="20" cy="12.5" r="4" fill="#2563EB" fillOpacity="0.25" stroke="#60A5FA" strokeWidth="0.25" />
            <text x="18" y="14" fill="#93C5FD" fontSize="3" fontWeight="bold" fontFamily="sans-serif" opacity="0.7">٥۰۰</text>

            {/* Horizontal Arabic text line "مؤسسة النقد العربي السعودي" */}
            <path d="M 4,4 C 10,2.5 16,4.5 22,3.5" stroke="#93C5FD" strokeWidth="0.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.75" />
            
            {/* Denomination prints: "500" and "٥۰۰" */}
            <text x="3" y="22" fill="#93C5FD" fontSize="5" fontWeight="black" fontFamily="sans-serif" letterSpacing="-0.2" opacity="0.95">500</text>
            <text x="21" y="22" fill="#93C5FD" fontSize="4" fontWeight="black" fontFamily="sans-serif" opacity="0.85">٥۰۰</text>
          </g>

          {/* Realistic glossy sheet reflections */}
          <rect x="0" y="0" width="48" height="48" fill="url(#bagReflection)" pointerEvents="none" style={{ mixBlendMode: "screen" }} />
          {/* Circular punch hole for bag hanger */}
          <circle cx="24" cy="2.5" r="1.2" fill="#000" opacity="0.15" />
          <circle cx="24" cy="2.5" r="1.1" fill="#F8FAFC" opacity="0.1" stroke="#FFFFFF" strokeWidth="0.2" />
         </g>

       </g>
     </svg>
  );
}

function EggplantIcon({ className = "", isSelected = false }: { className?: string; isSelected?: boolean }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} transition-all duration-300 transform ${isSelected ? "scale-115 drop-shadow-[0_6px_16px_rgba(139,92,246,0.35)]" : "drop-shadow-[0_2px_4px_rgba(0,0,0,0.08)]"}`} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Deep, Rich 3D Purple Gradient for Eggplant Body */}
        <linearGradient id="eggBodyGrad" x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#A855F7" />
          <stop offset="30%" stopColor="#7C3AED" />
          <stop offset="65%" stopColor="#5B21B6" />
          <stop offset="100%" stopColor="#2E1065" />
        </linearGradient>

        {/* Soft Realistic Glossy Highlight Gradient */}
        <linearGradient id="eggGlossGrad" x1="30%" y1="30%" x2="70%" y2="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="25%" stopColor="#FFFFFF" stopOpacity="0.30" />
          <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.02" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* 3D Organic Smooth Calyx Green Gradient */}
        <linearGradient id="eggGreenGrad" x1="25%" y1="20%" x2="45%" y2="45%">
          <stop offset="0%" stopColor="#A3E635" />
          <stop offset="40%" stopColor="#65A30D" />
          <stop offset="80%" stopColor="#3F6212" />
          <stop offset="100%" stopColor="#1A2E05" />
        </linearGradient>

        {/* Highlight on green stem for 3D realism */}
        <linearGradient id="stemHighGrad" x1="25%" y1="18%" x2="33%" y2="28%">
          <stop offset="0%" stopColor="#D9F99D" />
          <stop offset="100%" stopColor="#65A30D" stopOpacity="0" />
        </linearGradient>

        {/* Drop shadow on the eggplant body itself under the leaf */}
        <filter id="calyxShadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="-0.5" dy="1.5" stdDeviation="0.8" floodColor="#1E0734" floodOpacity="0.6" />
        </filter>
      </defs>

      {/* Group holding the main elements so we can easily create a white outline / sticker effect */}
      <g>
        {/* --- STICKER OUTLINE (Creates the beautiful white paper-cut sticker border exactly as in photo) --- */}
        <g stroke="#FFFFFF" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" opacity="1">
          {/* Duplicate body / cap / stem shapes but colored solid white */}
          {/* Curved stout Stem */}
          <path d="M 33 28 C 31 22 28 20 28 20 C 30 19 32 21 34 26" fill="#FFFFFF" />
          {/* Eggplant Body */}
          <path d="M 33 30 C 46 32 59 41 71 54 C 82 66 74 76 60 72 C 44 68 33 51 28 39 C 25 32 29 28 33 30 Z" fill="#FFFFFF" />
          {/* Calyx (wrapping cap with 3 pointed segments) */}
          <path d="M 32.5 27 C 29.5 35 27.5 42 28.5 45 C 31 43 31.5 38 34.5 37 C 36.5 41 38.5 43 38 39 C 39.5 36 41.5 34 44 32 C 40.5 28 35.5 27 32.5 27 Z" fill="#FFFFFF" />
        </g>

        {/* --- RASTERIZED-LOOK VECTOR BODY --- */}
        
        {/* Curved Stem on Top Left */}
        <path d="M 33 28 C 31 22 28 20 28 20 C 30 19 32 21 34 26" fill="url(#eggGreenGrad)" />
        <path d="M 33 28 C 31 22 28 20 28 20 C 30 19 32 21 34 26" fill="url(#stemHighGrad)" opacity="0.4" />

        {/* Main Eggplant Body */}
        <path d="M 33 30 C 46 32 59 41 71 54 C 82 66 74 76 60 72 C 44 68 33 51 28 39 C 25 32 29 28 33 30 Z" fill="url(#eggBodyGrad)" />

        {/* Inner Soft Gradient Glow to lift the 3D form */}
        <path d="M 38 35 C 49 37 60 45 70 56 C 78 65 72 71 61 68 C 47 64 38 49 33 38 C 32 35 35 33 38 35 Z" fill="#7C3AED" opacity="0.3" style={{ mixBlendMode: "color-dodge" }} />

        {/* Elegant Glossy Highlight / Reflection Curve on top side, mimicking the image */}
        <path d="M 35 34 C 47 36 58 45 66 56 C 68 59 67 61 64 61 C 59 61 51 54 42 45 C 34 37 31 32 35 34 Z" fill="url(#eggGlossGrad)" />
        <path d="M 37 36 C 45 38 52 44 58 52 C 59 53.5 58 54.5 56 54 C 51 53 45 48 39 42 C 35 37 35.5 35 37 36 Z" fill="#FFFFFF" opacity="0.25" />

        {/* Green Calyx / Leafy Cap on top right, with slight 3D shadow cast on purple body */}
        <path d="M 32.5 27 C 29.5 35 27.5 42 28.5 45 C 31 43 31.5 38 34.5 37 C 36.5 41 38.5 43 38 39 C 39.5 36 41.5 34 44 32 C 40.5 28 35.5 27 32.5 27 Z" fill="url(#eggGreenGrad)" filter="url(#calyxShadow)" />
        
        {/* Highlights and veins on the leaf cap */}
        <path d="M 32.5 27 C 30.5 32 29 37 29.5 40 C 30.2 39 30.8 34 33.5 34" stroke="#D9F99D" strokeWidth="0.5" strokeLinecap="round" opacity="0.5" />
        <path d="M 34.5 29 C 34.5 31 35.5 35 36.5 36 C 37.2 35.5 37.5 33 36.5 31" stroke="#D9F99D" strokeWidth="0.5" strokeLinecap="round" opacity="0.4" />
        <path d="M 38 30 C 38.5 31 40 33 41.5 33 C 41 32 40 30.5 39 29.5" stroke="#D9F99D" strokeWidth="0.5" strokeLinecap="round" opacity="0.4" />
      </g>
    </svg>
  );
}

export default function App() {
  // Form States
  const [name, setName] = useState("");
  const [age, setAge] = useState<string>("");
  const [snapchat, setSnapchat] = useState("");
  const [orientation, setOrientation] = useState("");
  
  // Products multi-select states
  const [showProductsDropdown, setShowProductsDropdown] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  
  // Conditional Counts/Amounts
  const [bombCount, setBombCount] = useState<number>(1);
  const [cashAmount, setCashAmount] = useState<string>("");
  const [meetingDate, setMeetingDate] = useState("");
  const [meetingTime, setMeetingTime] = useState("");
  const [city, setCity] = useState("");
  const [district, setDistrict] = useState("");
  const [locationDetails, setLocationDetails] = useState("");
  
  // Dropdown States for City and District
  const [citySelect, setCitySelect] = useState("");
  const [districtSelect, setDistrictSelect] = useState("");
  const [customCity, setCustomCity] = useState("");
  const [customDistrict, setCustomDistrict] = useState("");

  // Sync city selects to final city value
  useEffect(() => {
    if (citySelect === "أخرى") {
      setCity(customCity);
    } else {
      setCity(citySelect);
    }
  }, [citySelect, customCity]);

  // Sync district selects to final district value
  useEffect(() => {
    if (districtSelect === "حي آخر") {
      setDistrict(customDistrict);
    } else {
      setDistrict(districtSelect);
    }
  }, [districtSelect, customDistrict]);
  
  // Warnings
  const [bombWarning, setBombWarning] = useState(false);
  const [cashWarning, setCashWarning] = useState(false);
  
  // Location selectors
  const [location, setLocation] = useState<{ lat: number; lng: number; address?: string } | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [manualLat, setManualLat] = useState("21.5433");
  const [manualLng, setManualLng] = useState("39.1728");

  // App submission statuses
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [submittedData, setSubmittedData] = useState<any>(null);
  const [showTelegramModal, setShowTelegramModal] = useState(false);
  const [telegramRedirectUrl, setTelegramRedirectUrl] = useState("https://t.me/rai_sr");

  // Close product dropdown on clicking outside
  const productsTriggerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (productsTriggerRef.current && !productsTriggerRef.current.contains(event.target as Node)) {
        setShowProductsDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Enforce limitations and toggle warning alerts when values modify
  const handleBombChange = (val: number) => {
    if (val > 3) {
      setBombWarning(true);
      setBombCount(3);
    } else {
      setBombWarning(false);
      setBombCount(Math.max(1, val));
    }
  };

  const handleCashChange = (valStr: string) => {
    const cleanStr = valStr.replace(/\D/g, "");
    const numericVal = parseInt(cleanStr, 10) || 0;
    if (numericVal > 50) {
      setCashWarning(true);
      setCashAmount("50");
    } else {
      setCashWarning(false);
      setCashAmount(cleanStr);
    }
  };

  const toggleProduct = (product: string) => {
    if (selectedProducts.includes(product)) {
      setSelectedProducts(selectedProducts.filter((p) => p !== product));
      if (product === "قنابل") setBombWarning(false);
      if (product === "مبلغ كاش") setCashWarning(false);
      if (product === "مقابله") {
        setMeetingDate("");
        setMeetingTime("");
      }
    } else {
      setSelectedProducts([...selectedProducts, product]);
    }
  };

  // Select location on actual Google Map
  const handleGoogleMapClick = (e: any) => {
    if (e.detail?.latLng) {
      const lat = e.detail.latLng.lat;
      const lng = e.detail.latLng.lng;
      setLocation({ lat, lng, address: `إحداثيات مختارة (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
    }
  };

  // Select simulated location coordinates
  const handleMockMapSelect = (lat: number, lng: number) => {
    setLocation({ lat, lng, address: `موقع افتراضي (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
  };

  const handleManualCoordsSubmit = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!isNaN(lat) && !isNaN(lng)) {
      setLocation({ lat, lng, address: `إحداثيات يدوية (${lat.toFixed(4)}, ${lng.toFixed(4)})` });
    }
  };

  // Submit form data
  const handleSubmitForm = async (e: FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (!name || !age || !snapchat || !orientation || !city || !district || !locationDetails || selectedProducts.length === 0) {
      setStatusMessage({
        type: "error",
        text: "الرجاء استكمال ملء جميع الحقول المطلوبة (بما في ذلك المدينة والحي وتفاصيل الموقع)."
      });
      return;
    }

    if (selectedProducts.includes("مقابله") && (!meetingDate || !meetingTime)) {
      setStatusMessage({
        type: "error",
        text: "الرجاء تحديد تاريخ ووقت المقابلة الفورية."
      });
      return;
    }

    const finalCashVal = parseFloat(cashAmount) || 0;
    if (selectedProducts.includes("مبلغ كاش") && finalCashVal > 50) {
      setCashWarning(true);
      setStatusMessage({
        type: "error",
        text: "عذراً، يرجى تعديل كاش الطلب بما يتناسب مع الحد الأقصى للمستوى الأول."
      });
      return;
    }

    // Form data summary compiled beautifully for Telegram
    let productsListText = "";
    if (selectedProducts.includes("قنابل")) {
      productsListText += `• 💊 قنابل (الكمية: ${bombCount} حبات)\n`;
    }
    if (selectedProducts.includes("مبلغ كاش")) {
      productsListText += `• 💵 مبلغ كاش (المبلغ: ${finalCashVal} ريال)\n`;
    }
    if (selectedProducts.includes("مقابله")) {
      productsListText += `• 🤝 مقابله فورية (تاريخ: ${meetingDate} | وقت: ${meetingTime})\n`;
    }

    // Format location links
    let mapUrlLine = "";
    if (location && location.lat && location.lng) {
      mapUrlLine = `🗺️ رابط إحداثيات الموقع على الخريطة:\nhttps://www.google.com/maps?q=${location.lat},${location.lng}\n`;
    }

    const tMessage = 
      `🔰 *تفاصيل استمارة طلب جديدة* 🔰\n\n` +
      `👤 *الاسم المستعار:* ${name}\n` +
      `🎂 *العمر:* ${age} سنة\n` +
      `👻 *سناب شات:* ${snapchat}\n` +
      `❤️ *الميول:* ${orientation}\n\n` +
      `📦 *المنتجات المطلوبة:*\n${productsListText}\n` +
      `📍 *موقع تسليم الطلب:*\n` +
      `- المدينة: ${city}\n` +
      `- الحي: ${district}\n` +
      `- تفاصيل الموقع: ${locationDetails}\n\n` +
      `${mapUrlLine ? `${mapUrlLine}\n` : ""}` +
      `✨ تم ملء وإرسال هذا الطلب بنجاح آمن!`;

    const finalTmeUrl = `https://t.me/rai_sr?text=${encodeURIComponent(tMessage)}`;
    setTelegramRedirectUrl(finalTmeUrl);

    setLoading(true);
    setStatusMessage(null);

    try {
      const response = await fetch("/api/submit-form", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          age,
          snapchat,
          orientation,
          selectedProducts,
          bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
          cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
          meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
          meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
          city,
          district,
          locationDetails,
          location
        })
      });

      let resJson: any = null;
      try {
        resJson = await response.json();
      } catch (parseErr) {
        // Safe to ignore or fail back
      }

      if (response.ok && resJson && resJson.success) {
        setSubmittedData({
          name,
          age,
          snapchat,
          orientation,
          selectedProducts,
          bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
          cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
          meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
          meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
          city,
          district,
          locationDetails,
          location,
          testUrl: resJson.info?.testUrl
        });
        setStatusMessage({
          type: "success",
          text: resJson.message
        });
        setShowTelegramModal(true);
        // Automatically redirect to Telegram using deep-link containing form data
        setTimeout(() => {
          window.location.href = finalTmeUrl;
        }, 1500);
      } else {
        // Fallback gracefully on non-ok response (e.g., 404 on static deployment Vercel or other issues)
        setSubmittedData({
          name,
          age,
          snapchat,
          orientation,
          selectedProducts,
          bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
          cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
          meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
          meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
          city,
          district,
          locationDetails,
          location,
          testUrl: null
        });
        setStatusMessage({
          type: "success",
          text: "تم تسجيل وتأكيد الطلب بنجاح!"
        });
        setShowTelegramModal(true);
        // Automatically redirect to Telegram using deep-link containing form data
        setTimeout(() => {
          window.location.href = finalTmeUrl;
        }, 1500);
      }
    } catch (err: any) {
      // Direct catch-all for any fetch errors (no internet, backend down, Vercel serverless limits, etc.)
      setSubmittedData({
        name,
        age,
        snapchat,
        orientation,
        selectedProducts,
        bombCount: selectedProducts.includes("قنابل") ? bombCount : 0,
        cashAmount: selectedProducts.includes("مبلغ كاش") ? finalCashVal : 0,
        meetingDate: selectedProducts.includes("مقابله") ? meetingDate : "",
        meetingTime: selectedProducts.includes("مقابله") ? meetingTime : "",
        city,
        district,
        locationDetails,
        location,
        testUrl: null
      });
      setStatusMessage({
        type: "success",
        text: "تم تسجيل وتأكيد الطلب بنجاح!"
      });
      setShowTelegramModal(true);
      // Automatically redirect to Telegram using deep-link containing form data
      setTimeout(() => {
        window.location.href = finalTmeUrl;
      }, 1500);
    } finally {
      setLoading(false);
    }
  };

  const handleResetForm = () => {
    setName("");
    setAge("");
    setSnapchat("");
    setOrientation("");
    setSelectedProducts([]);
    setBombCount(1);
    setCashAmount("");
    setMeetingDate("");
    setMeetingTime("");
    setCity("");
    setDistrict("");
    setLocationDetails("");
    setCitySelect("");
    setDistrictSelect("");
    setCustomCity("");
    setCustomDistrict("");
    setBombWarning(false);
    setCashWarning(false);
    setLocation(null);
    setShowMap(false);
    setSubmittedData(null);
    setStatusMessage(null);
    setShowTelegramModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 md:p-8 font-sans antialiased text-slate-800 relative" dir="rtl">
      
      {/* Premium Content Card */}
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-[0_10px_50px_rgba(0,0,0,0.03)] border border-slate-100 overflow-hidden flex flex-col relative my-text z-10 transition-all duration-300">
        
        {/* Form Header Section */}
        <div className="p-6 border-b border-slate-50 flex justify-between items-center relative z-10">
          <div>
            <h1 className="text-lg font-black text-slate-900 leading-none">نموذج طلب قنابل وشرمطه 💊🍆🔥.</h1>
          </div>

        </div>

        {/* Form Content Container */}
        <div className="space-y-5 relative z-10 p-6">
          
          {/* Status / Announcement Banner if any */}
          {statusMessage && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              className={`p-2.5 rounded-xl text-[10px] leading-relaxed border ${
                statusMessage.type === "error" 
                  ? "bg-red-50 border-red-100 text-red-700" 
                  : "bg-emerald-50 border-emerald-100 text-emerald-800"
              }`}
            >
              {statusMessage.text}
            </motion.div>
          )}

          {submittedData ? (
            /* Elegant minimalist completed overview matching the Clean Minimalism mood */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-3 py-2 text-right"
            >
              <div className="bg-emerald-50/50 rounded-2xl p-3 border border-emerald-100 flex items-center gap-2">
                <Check className="text-emerald-600 w-4 h-4" />
                <span className="text-[10px] font-bold text-emerald-800">تم تأكيد استلام طلبك بنجاح!</span>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100 space-y-1.5 text-[10px]">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">الاسم المستعار:</span>
                  <span className="text-slate-900 font-bold">{submittedData.name}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">العمر:</span>
                  <span className="text-slate-900 font-bold">{submittedData.age} سنة</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">سناب شات:</span>
                  <span className="text-slate-900 font-bold tracking-tight">{submittedData.snapchat}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">الميول:</span>
                  <span className="text-slate-900 font-bold text-indigo-600">{submittedData.orientation}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">المطلوب غرضاً:</span>
                  <span className="text-indigo-600 font-bold">
                    {submittedData.selectedProducts.map((p: string) => {
                      if (p === "قنابل") return `قنابل (${submittedData.bombCount} حبات)`;
                      if (p === "مبلغ كاش") return `كاش (${submittedData.cashAmount} ريال)`;
                      return p;
                    }).join("، ")}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">المدينة:</span>
                  <span className="text-slate-900 font-bold">{submittedData.city}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">الحي:</span>
                  <span className="text-slate-900 font-bold">{submittedData.district}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-400">تفاصيل الموقع:</span>
                  <span className="text-slate-900 font-bold text-left break-all max-w-[150px]">{submittedData.locationDetails}</span>
                </div>
              </div>

              {submittedData.testUrl && (
                <div className="bg-slate-50 border border-indigo-100/40 p-2.5 rounded-xl space-y-1.5">
                  <span className="text-[9px] font-bold text-indigo-700 block">📬 محاكاة صندوق البريد المستلم:</span>
                  <p className="text-[9px] text-slate-500 leading-normal">
                    تم إرسال نسخة من الطلب بنجاح إلى الايميل مجاناً. يمكنك معاينتها فوراً بالضغط أدناه:
                  </p>
                  <a
                    href={submittedData.testUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 w-full justify-center py-2 bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/50 text-indigo-700 rounded-xl text-[9px] font-bold transition-all"
                  >
                    <Mail size={11} />
                    معاينة رسالة الإشعار المستلمة
                  </a>
                </div>
              )}

              <button
                onClick={handleResetForm}
                className="w-full mt-2 py-3 bg-slate-900 hover:bg-slate-850 text-white rounded-2xl text-[10px] font-bold transition-all"
              >
                تلقي طلب جديد
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmitForm} className="space-y-4">
              
              {/* Basic Info input grid */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">الاسم المستعار</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="حفاظاً على الخصوصية"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] placeholder-slate-300 focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                  />
                </div>
                
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">العمر</label>
                  <input
                    type="text"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    value={age}
                    onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
                    placeholder="رقم فقط"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] text-center placeholder-slate-300 focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Social Snap & Orientation Select Option */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">يوزر سناب شات وهمي</label>
                  <input
                    type="text"
                    value={snapchat}
                    onChange={(e) => setSnapchat(e.target.value)}
                    placeholder="الرجاء كتابة اي يوزر سناب غير رسمي"
                    required
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] placeholder-slate-400 focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right"
                  />
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">الميول</label>
                  <div className="relative">
                    <select
                      value={orientation}
                      onChange={(e) => setOrientation(e.target.value)}
                      required
                      className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2.5 text-[10px] text-right appearance-none cursor-pointer focus:bg-white focus:border-indigo-500/20 outline-none transition-all"
                    >
                      <option value="" disabled>الرجاء الاختيار</option>
                      <option value="موجب">موجب</option>
                      <option value="سالب">سالب</option>
                      <option value="مبادل">مبادل</option>
                    </select>
                    <div className="absolute left-2.5 top-2.5 pointer-events-none text-slate-400">
                      <ChevronDown size={11} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Product selection: Three fields in a single row next to each other */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-bold text-slate-700 mr-1">المنتجات المطلوبة</label>
                
                <div className="grid grid-cols-3 gap-2">
                  {/* Card 1: قنابل */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("قنابل")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("قنابل")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <CapsuleIcon className="w-6 h-6" isSelected={selectedProducts.includes("قنابل")} />
                      <span className="leading-none text-[9px]">قنابل</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("قنابل") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("قنابل") && <Check size={7} />}
                      </div>
                    </button>
                    
                    {/* Quantity field under "قنابل" */}
                    <AnimatePresence>
                      {selectedProducts.includes("قنابل") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-red-50/40 p-1 rounded-lg border border-red-100/50 flex flex-col items-center gap-1 mt-1">
                            <span className="text-[8px] font-bold text-slate-500">الكمية</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleBombChange(bombCount - 1)}
                                className="w-4.5 h-4.5 bg-white rounded border border-red-200 text-red-500 font-bold text-[9px] flex items-center justify-center active:scale-95 transition"
                              >
                                -
                              </button>
                              <span className="text-[9px] font-bold font-mono px-1">{bombCount}</span>
                              <button
                                type="button"
                                onClick={() => handleBombChange(bombCount + 1)}
                                className="w-4.5 h-4.5 bg-white rounded border border-red-200 text-red-500 font-bold text-[9px] flex items-center justify-center active:scale-95 transition"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
 
                  {/* Card 2: كاش */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("مبلغ كاش")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("مبلغ كاش")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <CashBagIcon className="w-6 h-6" isSelected={selectedProducts.includes("مبلغ كاش")} />
                      <span className="leading-none text-[9px]">كاش</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("مبلغ كاش") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("مبلغ كاش") && <Check size={7} />}
                      </div>
                    </button>
 
                    {/* Amount field under "كاش" */}
                    <AnimatePresence>
                      {selectedProducts.includes("مبلغ كاش") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-red-50/40 p-1 rounded-lg border border-red-100/50 flex flex-col items-center gap-1 mt-1">
                            <span className="text-[8px] font-bold text-slate-500">المبلغ</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              placeholder="الرجاء تحديد المبلغ"
                              value={cashAmount}
                              onChange={(e) => handleCashChange(e.target.value)}
                              className="w-full bg-white border border-red-200 rounded p-1 text-[9px] text-center font-bold text-red-700 placeholder-slate-400 outline-none"
                            />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
 
                  {/* Card 3: مقابله */}
                  <div className="flex flex-col">
                    <button
                      type="button"
                      onClick={() => toggleProduct("مقابله")}
                      className={`py-1 px-1 rounded-lg text-[10px] font-bold text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-1 min-h-[52px] ${
                        selectedProducts.includes("مقابله")
                          ? "bg-indigo-50 border-indigo-500 text-indigo-700"
                          : "bg-slate-50 border-slate-100 hover:bg-slate-100/70 text-slate-600"
                      }`}
                    >
                      <EggplantIcon className="w-6 h-6" isSelected={selectedProducts.includes("مقابله")} />
                      <span className="leading-none text-[9px]">مقابلة</span>
                      <div className={`w-3 h-3 rounded border flex items-center justify-center shrink-0 ${
                        selectedProducts.includes("مقابله") ? "bg-indigo-600 border-indigo-600 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedProducts.includes("مقابله") && <Check size={7} />}
                      </div>
                    </button>
 
                    {/* Status / Date-Time Inputs under "مقابلة" */}
                    <AnimatePresence>
                      {selectedProducts.includes("مقابله") && (
                        <motion.div
                          initial={{ opacity: 0, y: -4, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -4, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-indigo-50/40 p-1.5 rounded-lg border border-indigo-100/50 flex flex-col items-stretch gap-1 mt-1 text-right">
                            <span className="text-[7px] font-bold text-indigo-500 text-center block">تحديد تاريخ ووقت المقابلة</span>
                            <div className="space-y-1">
                              <input
                                type="date"
                                value={meetingDate}
                                onChange={(e) => setMeetingDate(e.target.value)}
                                required
                                className="w-full bg-white border border-indigo-200 rounded p-0.5 text-[8.5px] text-center font-bold text-indigo-800 outline-none"
                              />
                              <input
                                type="time"
                                value={meetingTime}
                                onChange={(e) => setMeetingTime(e.target.value)}
                                required
                                className="w-full bg-white border border-indigo-200 rounded p-0.5 text-[8.5px] text-center font-bold text-indigo-800 outline-none"
                              />
                            </div>
                            <span className="text-[7.5px] font-bold text-indigo-700 text-center block mt-0.5">تسليم يدوي مؤكد ✅</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                {/* Red warning alert component if bombWarning or cashWarning is active */}
                <AnimatePresence>
                  {(bombWarning || cashWarning) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, scale: 0.95 }}
                      animate={{ opacity: 1, height: "auto", scale: 1 }}
                      exit={{ opacity: 0, height: 0, scale: 0.95 }}
                      className="mt-2.5 overflow-hidden"
                    >
                      <div className="bg-red-50/90 border border-red-200 rounded-xl p-3 flex flex-col gap-2 text-right shadow-[0_4px_12px_rgba(239,68,68,0.08)]">
                        {bombWarning && (
                          <div className="flex items-start gap-2.5 border-b border-red-100/50 pb-2 last:border-b-0 last:pb-0">
                            <div className="bg-red-100 text-red-600 rounded-lg p-1.5 shrink-0 flex items-center justify-center mt-0.5">
                              <AlertCircle size={14} className="animate-pulse" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-black text-red-900 leading-snug">
                                انت في المستوى الاول من المعرفه الحد الاقصى المسموح لك هو 3 حبات فقط
                              </p>
                              <p className="text-[8.5px] text-red-600/90 font-bold mt-0.5 leading-normal">
                                تم تعديل العدد تلقائياً للحد الأقصى المسموح به في هذا المستوى.
                              </p>
                            </div>
                          </div>
                        )}
                        {cashWarning && (
                          <div className="flex items-start gap-2.5 pt-1 last:pt-0">
                            <div className="bg-red-100 text-red-600 rounded-lg p-1.5 shrink-0 flex items-center justify-center mt-0.5">
                              <AlertCircle size={14} className="animate-pulse" />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-black text-red-900 leading-snug">
                                انت في المستوى الاول من المعرفه الحد الاقصى المسموح لك هو 50 ريال فقط
                              </p>
                              <p className="text-[8.5px] text-red-600/90 font-bold mt-0.5 leading-normal">
                                تم تعيين كاش الطلب تلقائياً للحد الأقصى المسموح به في هذا المستوى.
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Location Selector Styled Map Pin Area */}
              <div className="space-y-1.5">
                <label className="block text-[9px] font-bold text-slate-700 mb-1 mr-1">موقع وضع المنتجات التسليم</label>
                
                {/* City and District Dropdowns */}
                <div className="space-y-1.5 mt-0.5 mb-1">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-700 mb-0.5 mr-1">المدينة</label>
                      <div className="relative">
                        <select
                          id="city-select"
                          value={citySelect}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCitySelect(val);
                            setDistrictSelect("");
                            setCustomDistrict("");
                          }}
                          required
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2 pr-2 pl-6 text-[9.5px] focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right appearance-none"
                        >
                          <option value="">اختر المدينة...</option>
                          {Object.keys(CITIES_DISTRICTS).map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-slate-400">
                          <ChevronDown size={10} />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[8px] font-bold text-slate-700 mb-0.5 mr-1">الحي</label>
                      <div className="relative">
                        <select
                          id="district-select"
                          value={districtSelect}
                          onChange={(e) => setDistrictSelect(e.target.value)}
                          disabled={!citySelect}
                          required
                          className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2 pr-2 pl-6 text-[9.5px] focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right appearance-none disabled:opacity-55"
                        >
                          {!citySelect ? (
                            <option value="">اختر المدينة أولاً</option>
                          ) : (
                            <>
                              <option value="">اختر الحي...</option>
                              {(CITIES_DISTRICTS[citySelect] || []).map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </>
                          )}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2 text-slate-400">
                          <ChevronDown size={10} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Manual / Custom entries if "أخرى" or "حي آخر" is selected */}
                  <AnimatePresence>
                    {(citySelect === "أخرى" || districtSelect === "حي آخر") && (
                      <motion.div
                        initial={{ opacity: 0, y: -4, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: "auto" }}
                        exit={{ opacity: 0, y: -4, height: 0 }}
                        className="grid grid-cols-2 gap-2 overflow-hidden pt-1"
                      >
                        {citySelect === "أخرى" ? (
                          <div>
                            <label className="block text-[7.5px] font-bold text-indigo-600 mb-0.5 mr-1">اكتب اسم المدينة</label>
                            <input
                              id="custom-city-input"
                              type="text"
                              placeholder="مثال: مكة، الدمام..."
                              value={customCity}
                              onChange={(e) => setCustomCity(e.target.value)}
                              required
                              className="w-full bg-white border border-indigo-200 rounded-lg py-1.5 px-2 text-[9.5px] placeholder-slate-300 focus:border-indigo-500 outline-none transition-all text-right"
                            />
                          </div>
                        ) : (
                          <div />
                        )}

                        {districtSelect === "حي آخر" ? (
                          <div>
                            <label className="block text-[7.5px] font-bold text-indigo-600 mb-0.5 mr-1">اكتب اسم الحي</label>
                            <input
                              id="custom-district-input"
                              type="text"
                              placeholder="اسم الحي كتابة..."
                              value={customDistrict}
                              onChange={(e) => setCustomDistrict(e.target.value)}
                              required
                              className="w-full bg-white border border-indigo-200 rounded-lg py-1.5 px-2 text-[9.5px] placeholder-slate-300 focus:border-indigo-500 outline-none transition-all text-right"
                            />
                          </div>
                        ) : (
                          <div />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Location Details Field */}
                <div className="space-y-0.5">
                  <label className="block text-[8px] font-bold text-slate-700 mb-0.5 mr-1">تحديد تفاصيل الموقع</label>
                  <input
                    id="location-details-input"
                    type="text"
                    required
                    placeholder="اكتب اقرب معلم ، مثل بجوار مسجد او بجوار بقاله"
                    value={locationDetails}
                    onChange={(e) => setLocationDetails(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-lg py-1.5 px-2 text-[9.5px] placeholder-slate-300 focus:bg-white focus:border-indigo-500/20 outline-none transition-all text-right"
                  />
                </div>

              </div>

              {/* Delivery Time Alert */}
              <div className="text-center pt-2 space-y-1">
                <p className="text-[10px] font-bold text-red-600">
                  * سيتم توصيل المنتجات في مدة اقصاها 45 دقيقة
                </p>
                <p className="text-[8.5px] font-bold text-slate-500 leading-normal px-2">
                  عند توصيل المنتجات لاقرب موقع للموقع المسجل ، سيتم تزويدك بصوره توضيحيه عن مكان وضع المنتجات
                </p>
              </div>

            </form>
          )}

        </div>

        {/* Action Button Segment in Footer Layout */}
        {!submittedData && (
          <div className="p-5 pt-2 shrink-0 border-t border-slate-100/60 bg-white/70 backdrop-blur-md relative z-10">
            <button
              onClick={() => {
                const formEl = document.querySelector("form");
                if (formEl) formEl.requestSubmit();
              }}
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3.5 rounded-3xl text-[11px] font-black tracking-wide shadow-[0_12px_24px_rgba(79,70,229,0.15)] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 size={12} className="animate-spin text-white" />
                  <span>برجاء الانتظار...</span>
                </>
              ) : (
                <span>تأكيد وإرسال الطلب</span>
              )}
            </button>
          </div>
        )}

        {/* Telegram Redirect Popup Modal */}
        <AnimatePresence>
          {showTelegramModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-white w-full max-w-[300px] rounded-[28px] p-5 text-center shadow-2xl border border-slate-100 flex flex-col items-center gap-4"
              >
                {/* Accent Icon/Badge */}
                <div className="w-12 h-12 bg-[#229ED9]/10 rounded-full flex items-center justify-center text-[#229ED9]">
                  <MessageSquare size={24} className="fill-current stroke-none" />
                </div>

                <div className="space-y-1.5 w-full">
                  <h3 className="text-[11px] font-bold text-slate-950">تأكيد ومتابعة الطلب</h3>
                  <div className="bg-emerald-50 rounded-lg p-2 border border-emerald-100 my-1">
                    <p className="text-[8.5px] text-emerald-800 font-bold leading-normal text-right">
                      📝 تم إرفاق وتجهيز جميع بيانات طلبك تلقائياً في خانة الكتابة بالتليجرام!
                    </p>
                  </div>
                  <div className="bg-indigo-50 rounded-lg p-1.5 border border-indigo-100">
                    <p className="text-[8px] text-indigo-800 font-bold flex items-center justify-center gap-1 animate-pulse">
                      <span>⚡ جاري تحويلك تلقائياً للتلغرام خلال ثوانٍ...</span>
                    </p>
                  </div>
                  <p className="text-[8.5px] text-slate-500 leading-normal font-medium text-right mt-1.5">
                    يرجى فقط الضغط على زر <strong className="text-emerald-600 font-black">إرسال (Send) 📤</strong> فور انتقالك للتليجرام لإتمام وتفعيل طلبك فوراً!
                  </p>
                </div>

                <div className="w-full space-y-1.5 pt-1">
                  <a
                    href={telegramRedirectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 bg-[#229ED9] hover:bg-[#1f8ec4] text-white rounded-lg text-[9px] font-bold transition-all flex items-center justify-center gap-1 shadow-[0_4px_10px_rgba(34,158,217,0.3)]"
                  >
                    <span>الانتقال للمحادثة الفورية</span>
                    <span>🚀</span>
                  </a>
                  
                  <button
                    type="button"
                    onClick={() => setShowTelegramModal(false)}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[9px] font-bold transition-all"
                  >
                    إغلاق النافذة
                  </button>
                </div>

                <p className="text-[7px] text-slate-400 font-medium leading-none">
                  متاحون لخدمتكم على مدار الساعة
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
