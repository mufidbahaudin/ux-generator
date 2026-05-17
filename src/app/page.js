// src/app/page.js
"use client";
import { useState, useEffect, useRef } from "react";

// Add custom animation styles
const gradientAnimationStyles = `
  @keyframes gradient {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
`;
import sdk from "@stackblitz/sdk";
import DOMPurify from "dompurify";
import Navbar from "./components/organisms/Navbar";
import HistorySidebar from "./components/organisms/HistorySidebar";
import ModalInfo from "./components/molecules/ModalInfo";
import DiffView from "./components/organisms/DiffView";
import Badge from "./components/atoms/Badge";
import AtomicBadge from "./components/atoms/AtomicBadge";
import { checkAccessibility } from "../utils/a11yChecker";


import { getAtomicType, getAtomicDetails } from "../utils/atomicDetector";
import { ATOMIC_SCHEMA, validateAtomicSchema } from "../utils/schemaValidator";

// minimal 3 kata untuk prompt
// Quick Prompts - Atomic Design Demo
// Atomic Design: valid component types per level


const QUICK_PROMPTS = [
  "Atom: Tombol 'Submit' variant primary dengan icon send", 
  "Molecule: Search bar dengan dropdown filter kategori", 
  "Organism: Pricing Table 3 kolom dengan highlight featured", 
  "Template: Layout Dashboard Admin dengan Sidebar dan Header (Dummy Content)", 
  "Page: Landing Page Coffee Shop lengkap dengan Hero, Menu, dan Testimoni" 
];

export default function Home() {
  const [inputMode, setInputMode] = useState("template"); // 'template' | 'free' | 'structured'
  const [templateData, setTemplateData] = useState({
    componentType: "Form",
    context: "",
    elements: [""],
    limit: "",
    features: "",
    userRole: "User Umum",
    stateCondition: "Success"
  });

  // Structured Mode State — 100% form-controlled, no free text
  // componentType must always be valid for the selected atomicLevel
  const [structuredData, setStructuredData] = useState({
    atomicLevel: "Molecule",
    componentType: ATOMIC_SCHEMA["Molecule"][0].value, // auto-valid: "Form"
    colorScheme: "blue",
    size: "md",
    uiState: "default",
    hasIcon: false,
    hasAnimation: false,
    hasShadow: false,
    hasBorder: true,
    isRounded: true,
    dataMode: "real",
    targetUser: "User Umum",
    density: "normal",
    itemCountValue: "3",
    customItemCount: 4,
    layoutOrientation: "Responsive (All)",
    responsiveTarget: "Responsive (All)",
    commentDensity: "Minimal",
    accessibility: "Tidak",
    complexity: "Simple",
    industryTheme: "Umum / General"
  });

  const [structuredSpecifics, setStructuredSpecifics] = useState({
    itemCount: 3,    // For Lists, Tabs, Menus, Navbars, etc.
    rowCount: 3,     // For Tables
    colCount: 3,     // For Tables and Grids
    inputCount: 4,   // For Forms
  });

  const [input, setInput] = useState("");
  const [showPromptPreview, setShowPromptPreview] = useState(false);
  const [code, setCode] = useState("");
  const [historyCode, setHistoryCode] = useState(""); // For Diff View
  const [showDiff, setShowDiff] = useState(false);



  const [previewCode, setPreviewCode] = useState(""); // For 'react' format (HTML version)
  const [selectedImage, setSelectedImage] = useState(null); // For Image-to-Code
  const [useMockData, setUseMockData] = useState(true); // Default to true
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [previewBg, setPreviewBg] = useState("light");
  const [previewWidth, setPreviewWidth] = useState("100%"); // State for width
  const [format, setFormat] = useState("tailwind"); // tailwind, bootstrap, react
  const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash-lite"); // Default for single mode

  // Automation State
  const [a11yResult, setA11yResult] = useState({ score: 100, issues: [] });
  const [isAiGenerated, setIsAiGenerated] = useState(false); // New State for AI Indicator
  const [originalAiCode, setOriginalAiCode] = useState(""); // To track original AI output for comparison
  const [cssCode, setCssCode] = useState(""); // State for optional CSS from react format
  const [feedback, setFeedback] = useState({ warna: null, tampilan: null, ketepatan: null, kesesuaian: null }); // 1-5 scale rating



  const handleAutoFix = async () => {
    if (a11yResult.issues.length === 0) return;

    const fixPrompt = `
      CRITICAL ACCESSIBILITY FIXES REQUIRED:
      The following WCAG issues were detected. Please REWRITE the code to fix them strictly:
      ${a11yResult.issues.map((issue, i) => `${i+1}. ${issue.message}`).join('\n')}
      
      Requirements:
      1. Fix ALL listed issues.
      2. Keep the original design as close as possible.
      3. Return ONLY the full fixed HTML.
    `;

    setRefinementInput(fixPrompt);
 
    
    // Triggering refinement with explicit prompt
    await handleRefine(fixPrompt); 
  };



  // Theme State
  const [selectedColor, setSelectedColor] = useState("blue");
  const [selectedStyle, setSelectedStyle] = useState("minimalist");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false); // Dark Mode State

  // History State
  const [history, setHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeHistoryId, setActiveHistoryId] = useState(null); // Track active history item by timestamp

  // Info Modals State
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showStyleInfo, setShowStyleInfo] = useState(false);
  const [showAtomicInfo, setShowAtomicInfo] = useState(false);
  const [generationSeconds, setGenerationSeconds] = useState(0);

  // Refinement State
  const [refinementInput, setRefinementInput] = useState("");
  const [isRefining, setIsRefining] = useState(false);
  const [showA11yDetails, setShowA11yDetails] = useState(false);

  // Abort Controller
  const abortControllerRef = useRef(null);
  const previewRef = useRef(null); // Ref for Live Preview Container

  const handleStop = () => {
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
    }
    setLoading(false);
    setIsRefining(false);
  };

  // Timer for generation
  useEffect(() => {
    let interval;
    if (loading || isRefining) {
      setGenerationSeconds(0);
      interval = setInterval(() => {
        setGenerationSeconds(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [loading, isRefining]);
 
  // Load history and dark mode preference
  useEffect(() => {
    const savedHistory = localStorage.getItem("ux_gen_history");
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    
    // Check local storage or system preference for dark mode
    const savedDarkMode = localStorage.getItem("ux_gen_dark_mode");
    if (savedDarkMode) {
      setIsDarkMode(savedDarkMode === 'true');
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDarkMode(true);
    }
  }, []);

  // Run A11y Check when code changes
  useEffect(() => {
    if (code) {
        // Use previewCode if available (for React), else code
        // We probably want to check the HTML output
        const codeToCheck = previewCode || code;
        const result = checkAccessibility(codeToCheck);
        setA11yResult(result);
    }
  }, [code, previewCode]);

  // Visual Highlighting for A11y Issues
  useEffect(() => {
    if (!previewRef.current || !a11yResult.issues.length) return;
    
    // Helper to apply visual styles
    const highlightElement = (selector, index, type) => {
        try {
            const elements = previewRef.current.querySelectorAll(selector);
            const el = elements[index];
            if (el) {
                el.style.outline = type === 'error' ? '2px dashed #ef4444' : '2px dashed #f59e0b';
                el.style.backgroundColor = type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(245, 158, 11, 0.1)';
                el.setAttribute('title', `Accessibility Issue: ${type.toUpperCase()}`);
            }
        } catch (e) {
            console.warn("Highlight error:", e);
        }
    };
    
    a11yResult.issues.forEach(issue => {
        if (issue.selector && issue.index !== undefined) {
             highlightElement(issue.selector, issue.index, issue.type);
        }
    });
  }, [a11yResult]);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem("ux_gen_dark_mode", String(newMode));
  };

  const addToHistory = (newItem) => {
    const updatedHistory = [newItem, ...history];
    setHistory(updatedHistory);
    localStorage.setItem("ux_gen_history", JSON.stringify(updatedHistory));
  };

  const handleNewChat = () => {
    // Reset specific states to initial values
    setInputMode("template");
    setTemplateData({ componentType: "Form", context: "", elements: [""], limit: "", features: "", userRole: "User Umum", stateCondition: "Success" });
    setInput("");
    setCode("");
    setPreviewCode("");
    setSelectedImage(null);
    setRefinementInput("");
    setIsRefining(false);
    setLoading(false);
    setError("");
    setA11yResult({ score: 100, issues: [] });
    setOriginalAiCode(""); // Reset original code
    setFeedback({ warna: null, tampilan: null, ketepatan: null, kesesuaian: null }); // Reset feedback
    setActiveHistoryId(null);
    // We intentionally Keep Theme/Style/Format preferences
  };
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("ux_gen_history");
  };

  const deleteFromHistory = (index, e) => {
    e.stopPropagation(); // Prevent triggering onSelect
    const updatedHistory = [...history];
    updatedHistory.splice(index, 1);
    setHistory(updatedHistory);
    localStorage.setItem("ux_gen_history", JSON.stringify(updatedHistory));
  };

  const restoreHistory = (item) => {
    setInputMode("free");
    setInput(item.prompt);
    setCode(item.code);
    setPreviewCode(item.preview || "");
    setFormat(item.format);
    // Restore theme if available, otherwise default
    setSelectedColor(item.color || "blue");
    setSelectedStyle(item.style || "minimalist");
    
    // Restore AI State
    setIsAiGenerated(!!item.isAiGenerated);
    setOriginalAiCode(item.originalAiCode || (item.isAiGenerated ? item.code : ""));
    setHistoryCode(item.code); // Prepare for Diff View

    setPreviewBg("light");
    setPreviewWidth("100%");
    
    // Restore Feedback and active ID
    setFeedback(item.feedback || { warna: null, tampilan: null, ketepatan: null, kesesuaian: null });
    setActiveHistoryId(item.timestamp);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCodeUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
         const content = event.target.result;
         setCode(content);
         setPreviewCode(""); // Reset preview code if any
         setIsAiGenerated(false); // It's manual/imported
         setOriginalAiCode(""); // Reset comparison
         
         // Try to detect format based on extension if possible, but default is fine
      };
      reader.readAsText(file);
    }
  };

  const handleCopySVG = () => {
     // Prepare SVG Wrapper
     const svgContent = `
<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
  <foreignObject width="100%" height="100%">
    <div xmlns="http://www.w3.org/1999/xhtml">
      <script src="https://cdn.tailwindcss.com"></script>
      ${code}
    </div>
  </foreignObject>
</svg>`;
     
     navigator.clipboard.writeText(svgContent).then(() => {
         alert("Copied as SVG! You can paste this into Figma.");
     }).catch(err => {
         console.error("Failed to copy SVG:", err);
         alert("Failed to copy SVG.");
     });
  };

  const handleDownload = () => {
    const element = document.createElement("a");
    const file = new Blob([code], {
      type: "text/plain"
    });
    element.href = URL.createObjectURL(file);
    // Nama file dinamis
    const extension = format === 'react' ? 'jsx' : 'html';
    element.download = `component-${Date.now()}.${extension}`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const openInStackBlitz = () => {
    if (format === 'react') {
      // React Project
      const project = {
        title: 'UXPattern Generated Component',
        template: 'create-react-app',
        description: `Generated from prompt: ${input}`,

        files: {
          'src/App.js': `
import React from 'react';
import GeneratedComponent from './GeneratedComponent';

export default function App() {
  return (
    <div className="p-8 flex justify-center items-center min-h-screen bg-gray-50">
      <GeneratedComponent />
    </div>
  );
}
          `,
          'src/GeneratedComponent.jsx': code, // Use JSX extension
          'src/index.js': `
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
          `,
          'public/index.html': `
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>React App</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body>
    <noscript>You need to enable JavaScript to run this app.</noscript>
    <div id="root"></div>
  </body>
</html>
          `,
        },
        dependencies: {
          react: 'latest',
          'react-dom': 'latest',
          'lucide-react': 'latest',
        },
      };
      sdk.openProject(project, { openFile: 'src/GeneratedComponent.jsx' });
    } else {
      // HTML/Vanilla Project
      const project = {
        title: 'UXPattern Generated Component',
        template: 'html',
        description: `Generated from prompt: ${input}`,
        files: {
          'index.html': `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Component Preview</title>
    <script src="https://cdn.tailwindcss.com"></script>

</head>
<body class="bg-gray-50 p-8 flex justify-center items-center min-h-screen">
    ${code}
</body>
</html>
          `,
        }
      };
      sdk.openProject(project, { openFile: 'index.html' });
    }
  };

  const handleRefine = async (manualPrompt = null) => {
    // Determine prompt to use (manual override for AutoFix or state input for Chat)
    const promptToUse = typeof manualPrompt === 'string' ? manualPrompt : refinementInput;
    if (!promptToUse) return;
    
    // Abort previous request if any
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    // Create new controller
    abortControllerRef.current = new AbortController();

    setIsRefining(true);
    setError("");
    
    // Save current code for Diff View
    setHistoryCode(code);
    setShowDiff(false);

    try {
      const codeToRefine = format === 'react'
          ? JSON.stringify({ code: code, preview: previewCode }) 
          : code;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: promptToUse, 
          format,
          isRefinement: true,
          previousCode: codeToRefine,
          color: selectedColor,
          style: selectedStyle,
          responsiveTarget: inputMode === "structured" ? structuredData.responsiveTarget : undefined,
          commentDensity: inputMode === "structured" ? structuredData.commentDensity : undefined,
          accessibility: inputMode === "structured" ? structuredData.accessibility : undefined,
          complexity: inputMode === "structured" ? structuredData.complexity : undefined
        }),
        signal: abortControllerRef.current.signal
      });
      
      if (!res.ok) {
         const data = await res.json();
         throw new Error(data.error || "Gagal memproses refinement");
      }

      // STREAMING RESPONSE FOR REFINEMENT
      if (!res.body) throw new Error("No response body");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedCode = "";
      
      setCode(""); // Clear to show streaming progress

      while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          if (value) {
              const chunk = decoder.decode(value, { stream: true });
              accumulatedCode += chunk;
              setCode(prev => prev + chunk);
          }
      }

      // Final processing
      let finalCode = accumulatedCode;
      
      if (format === 'react') {
          try {
             const match = finalCode.match(/\{[\s\S]*\}/);
             if (match) {
                 const json = JSON.parse(match[0]);
                 setCode(json.code || json.html || finalCode);
                 if (json.preview) setPreviewCode(json.preview);
             }
          } catch (e) {
              console.warn("Refinement JSON parse failed", e);
          }
      } else {
          finalCode = finalCode.replace(/^```[a-z]*\s*|\s*```$/gi, "").trim();
          setCode(finalCode);
      }
      
      
      setIsAiGenerated(true); // Mark as AI Generated
      setOriginalAiCode(finalCode); // Update reference for comparison
      setRefinementInput("");

    } catch (error) {
      if (error.name === 'AbortError') {
         console.log('Refinement stopped by user');
         return;
      }
      console.error("Refinement Error:", error);
      setError(error.message || "Gagal melakukan refinement");
    } finally {
      setIsRefining(false);
      abortControllerRef.current = null;
    }
  };

  const getCombinedPrompt = () => {
    let promptToUse = input;
    if (inputMode === "template") {
      const pContext = templateData.context || "Aplikasi Umum";
      const pElements = (Array.isArray(templateData.elements) ? templateData.elements.filter(e => e.trim() !== "").join(', ') : templateData.elements) || "Sediakan data dummy yang relevan";
      promptToUse = `Komponen UI: ${templateData.componentType}\nKonteks/Kegunaan: ${pContext}\n`;
      promptToUse += `Kebutuhan Data/Kolom: ${pElements}\n`;
      if (templateData.limit) promptToUse += `Batas Maksimal Elemen/Item: ${templateData.limit}\n`;
      if (templateData.features) promptToUse += `Fitur Tambahan: ${templateData.features}\n`;
      if (templateData.userRole) promptToUse += `Target Pengguna: ${templateData.userRole}\n`;
      if (templateData.stateCondition) promptToUse += `Kondisi State UI: ${templateData.stateCondition} State (tampilkan desain sesuai kondisi ini)\n`;
    } else if (inputMode === "structured") {
      const sd = structuredData;
      const sizeMap = { sm: "kecil / compact", md: "sedang / normal", lg: "besar / spacious" };
      const densityMap = { compact: "padat (dense)", normal: "normal", spacious: "longgar (spacious)" };
      const stateMap = { default: "Normal / Default", hover: "Hover State", active: "Active / Pressed", disabled: "Disabled", loading: "Loading / Skeleton", error: "Error State", empty: "Empty State" };
      const userMap = { "User Umum": "User Umum (clean & friendly)", Admin: "Admin (dense & data-heavy)" };

      promptToUse = `[STRUCTURED MODE — INPUT DETERMINISTIK]\n`;
      promptToUse += `Atomic Level: ${sd.atomicLevel}\n`;
      promptToUse += `Tipe Komponen: ${sd.componentType}\n`;
      promptToUse += `Ukuran: ${sizeMap[sd.size] || sd.size}\n`;
      promptToUse += `Kondisi State: ${stateMap[sd.uiState] || sd.uiState}\n`;
      promptToUse += `Target Pengguna: ${userMap[sd.targetUser] || sd.targetUser}\n`;
      promptToUse += `Tema/Industri: ${sd.industryTheme}\n`;
      promptToUse += `Kepadatan Layout: ${densityMap[sd.density] || sd.density}\n`;
      promptToUse += `Modifier Visual: `;
      const modifiers = [];
      if (sd.hasIcon) modifiers.push("Sertakan icon");
      if (sd.hasAnimation) modifiers.push("Tambahkan animasi hover");
      if (sd.hasShadow) modifiers.push("Gunakan shadow/drop-shadow");
      if (sd.hasBorder) modifiers.push("Gunakan border");
      if (sd.isRounded) modifiers.push("Gunakan border-radius rounded");
      promptToUse += modifiers.length > 0 ? modifiers.join(", ") : "Tidak ada";
      promptToUse += `\nMode Data: ${sd.dataMode === "real" ? "Data realistis Indonesia" : "Lorem Ipsum placeholder"}\n`;
      promptToUse += `Warna Utama: ${sd.colorScheme}\n`;

      const activeItemCount = sd.itemCountValue === 'custom' ? sd.customItemCount : sd.itemCountValue;
      
      // Append specifics based on componentType
      if (sd.componentType === "Form") {
        promptToUse += `Jumlah Input Field: ${activeItemCount}\n`;
      } else if (sd.componentType === "Table Data") {
        promptToUse += `Dimensi Tabel: Maksimal ${activeItemCount} Baris\n`;
      } else {
        promptToUse += `Jumlah Elemen/Item Utama: ${activeItemCount}\n`;
      }
      
      promptToUse += `Orientasi Layout: ${sd.layoutOrientation}\n`;
      promptToUse += `Target Responsif: ${sd.responsiveTarget}\n`;
      promptToUse += `Kepadatan Komentar: ${sd.commentDensity}\n`;
      promptToUse += `Standar Aksesibilitas: ${sd.accessibility}\n`;
      promptToUse += `Kompleksitas Komponen: ${sd.complexity}\n`;
    }
    return promptToUse;
  };



  const handleGenerate = async () => {
    if (inputMode === "free" && !input) return;
    const promptToUse = getCombinedPrompt();
    // Pass structured colorScheme to override selectedColor when in structured mode
    const effectiveColor = inputMode === "structured" ? structuredData.colorScheme : selectedColor;
    const effectiveMockData = inputMode === "structured" ? (structuredData.dataMode === "real") : useMockData;
    
    // Abort previous request if any
    if (abortControllerRef.current) {
        abortControllerRef.current.abort();
    }
    // Create new controller
    abortControllerRef.current = new AbortController();

    setLoading(true);
    setCode(""); 
    setPreviewCode("");
    setError("");
    setRefinementInput(""); // Reset refinement input on new generate
    setHistoryCode(""); 
    setIsAiGenerated(false); // Reset before generation
    setOriginalAiCode(""); 
    setFeedback({ warna: null, tampilan: null, ketepatan: null, kesesuaian: null }); // Reset feedback
    setActiveHistoryId(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            prompt: promptToUse, 
            format,
            image: selectedImage,
            useMockData: effectiveMockData,
            color: effectiveColor, 
            style: selectedStyle,
            model: selectedModel,
            responsiveTarget: inputMode === "structured" ? structuredData.responsiveTarget : undefined,
            commentDensity: inputMode === "structured" ? structuredData.commentDensity : undefined,
            accessibility: inputMode === "structured" ? structuredData.accessibility : undefined,
            complexity: inputMode === "structured" ? structuredData.complexity : undefined
        }),
        signal: abortControllerRef.current.signal
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Gagal membuat kode");
      }

      // STREAMING HANDLING
      if (!res.body) throw new Error("No response body");
      
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let accumulatedCode = "";

      while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          if (value) {
              const chunk = decoder.decode(value, { stream: true });
              accumulatedCode += chunk;
              
              // Update code state incrementally for real-time effect
              setCode(prev => prev + chunk);
          }
      }
      
      // Final processing
      let finalCode = accumulatedCode;
      
      // CHECK FOR GUARDRAIL ERROR
      if (finalCode.includes("<!-- ERROR: NON_UI_PROMPT -->")) {
         throw new Error("Maaf, saya hanya untuk membuat Komponen UI. Silakan minta buatkan tombol, form, card, navbar, dll.");
      }
      
      if (format === 'react') {
          // Try to parse JSON from the accumulated text
          try {
             const match = finalCode.match(/\{[\s\S]*\}/);
             if (match) {
                 const json = JSON.parse(match[0]);
                 setCode(json.code || json.html || finalCode);
                 if (json.preview) setPreviewCode(json.preview);
                 if (json.css) setCssCode(json.css);

                 const ts = new Date().toISOString();
                 setActiveHistoryId(ts);
                 // Add to history
                 addToHistory({
                    prompt: promptToUse,
                    code: json.code || json.html,
                    css: json.css,
                    preview: json.preview,
                    format: format,
                    color: selectedColor,
                    style: selectedStyle,
                    isAiGenerated: true,
                    originalAiCode: json.code || json.html,
                    timestamp: ts,
                    feedback: { warna: null, tampilan: null, ketepatan: null, kesesuaian: null }
                 });
                 return; // Exit here as history is handled
             }
          } catch (e) {
              console.warn("Could not auto-parse JSON from stream. Leaving raw.", e);
          }
      } else {
          // Cleanup markdown for HTML formats
          finalCode = finalCode.replace(/^```[a-z]*\s*|\s*```$/gi, "").trim();
          setCode(finalCode);
          
           const ts = new Date().toISOString();
           setActiveHistoryId(ts);
           // Add to history for non-JSON formats
           addToHistory({
            prompt: promptToUse,
            code: finalCode,
            css: "",
            preview: "",
            format: format,
            color: selectedColor,
            style: selectedStyle,
            isAiGenerated: true,
            originalAiCode: finalCode,
            timestamp: ts,
            feedback: { warna: null, tampilan: null, ketepatan: null, kesesuaian: null }
           });
      }
      
      
      setIsAiGenerated(true); // Mark as clearly AI Generated
      setOriginalAiCode(finalCode);

    } catch (error) {
      if (error.name === 'AbortError') {
         console.log('Fetch aborted');
         return;
      }
      console.error(error);
      setError(error.message || "Terjadi kesalahan saat generate");
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Prepare preview HTML
  let previewHtml = previewCode || code; // Use previewCode if available (React), else code
  
  if (format === 'react' && previewCode) {
    // React preview mode (using HTML version)
    previewHtml = previewCode;
  }

  const sanitizedCode = typeof window !== 'undefined' ? DOMPurify.sanitize(previewHtml, { 
    ADD_TAGS: ['link', 'style'],
    ADD_ATTR: ['href', 'rel', 'target', 'class', 'style', 'id', 'type'] 
  }) : previewHtml;

  return (
    <div className={`min-h-screen font-sans flex flex-col transition-colors duration-300 ${isDarkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900'}`}>
      <style>{gradientAnimationStyles}</style>
      <Navbar 
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
        onNewChat={handleNewChat}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />
      
      <div className="flex flex-1 relative">
        <HistorySidebar 
          history={history}
          onSelect={restoreHistory}
          isDarkMode={isDarkMode}

          onClear={clearHistory}
          onDelete={deleteFromHistory}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 p-4 lg:p-8 overflow-y-auto h-[calc(100vh-65px)]">
          <div className="max-w-6xl mx-auto">
            <div className="mb-6">
              <h1 className={`text-2xl md:text-3xl font-bold mb-2 flex items-center gap-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                RANCANG BANGUN SISTEM GENERATOR KOMPONEN UI 
                <button 
                  onClick={() => setShowHelpModal(true)}
                  className={`transition-colors ${isDarkMode ? 'text-gray-400 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'}`}
                  title="Panduan Penggunaan"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
                  </svg>
                </button>
              </h1>
              <h2 className={`text-lg md:text-xl font-medium flex items-center gap-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                BERBASIS <span className="font-bold">ATOMIC DESIGN</span>
                <button 
                  onClick={() => setShowAtomicInfo(true)}
                  className={`transition-colors flex items-center justify-center rounded-full w-5 h-5 text-xs font-bold border ${isDarkMode ? 'border-blue-400 text-blue-400 hover:bg-blue-400 hover:text-gray-900' : 'border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white'}`}
                  title="Apa itu Atomic Design?"
                >
                  ?
                </button>
              </h2>
            </div>
            <p className={`mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Apa komponen UI yang anda inginkan?
            </p>

            {/* --- INPUT AREA --- */}
            <div className={`p-6 rounded-xl shadow-sm border mb-8 transition-colors ${
                isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}>
              
              {/* Tabs for Input Mode */}
              <div className="flex gap-2 border-b mb-6 pb-2 border-gray-200 dark:border-gray-700">
                  <button 
                      onClick={() => setInputMode("template")}
                      className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-b-2 ${
                          inputMode === "template" 
                              ? (isDarkMode ? 'text-blue-400 border-blue-400' : 'text-blue-600 border-blue-600') 
                              : (isDarkMode ? 'text-gray-400 border-transparent hover:text-gray-200' : 'text-gray-500 border-transparent hover:text-gray-700')
                      }`}
                  >
                      🗂️ Template Builder
                  </button>
                  <button 
                      onClick={() => setInputMode("free")}
                      className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-b-2 ${
                          inputMode === "free" 
                              ? (isDarkMode ? 'text-blue-400 border-blue-400' : 'text-blue-600 border-blue-600') 
                              : (isDarkMode ? 'text-gray-400 border-transparent hover:text-gray-200' : 'text-gray-500 border-transparent hover:text-gray-700')
                      }`}
                  >
                      📝 Standard Prompt
                  </button>
                  <button 
                      onClick={() => setInputMode("structured")}
                      className={`px-4 py-2 font-medium text-sm rounded-t-lg transition-colors border-b-2 ${
                          inputMode === "structured" 
                              ? (isDarkMode ? 'text-purple-400 border-purple-400' : 'text-purple-600 border-purple-600') 
                              : (isDarkMode ? 'text-gray-400 border-transparent hover:text-gray-200' : 'text-gray-500 border-transparent hover:text-gray-700')
                      }`}
                  >
                      🧩 Structured Form
                  </button>
              </div>

              <div className="flex flex-col gap-4">
                {inputMode === "structured" ? (
                  /* ===== STRUCTURED FORM MODE ===== */
                  <div className={`rounded-xl border p-5 space-y-5 ${ isDarkMode ? 'bg-gray-900/50 border-gray-700' : 'bg-purple-50/50 border-purple-100' }`}>
                    {/* Header badge */}
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${ isDarkMode ? 'bg-purple-900/60 text-purple-300 border border-purple-700' : 'bg-purple-100 text-purple-700 border border-purple-200' }`}>
                        🧩 Structured — Input 100% Form
                      </span>
                      <span className={`text-xs ${ isDarkMode ? 'text-gray-500' : 'text-gray-400' }`}>Tidak ada teks bebas · Deterministik · Reproducible</span>
                    </div>

                    {/* Row 1: Atomic Level + Component Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Atomic Level <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Tingkatan hierarki desain dari elemen terkecil hingga halaman utuh">?</span></label>
                        <select
                          value={structuredData.atomicLevel}
                          onChange={(e) => {
                            const newLevel = e.target.value;
                            const firstValid = ATOMIC_SCHEMA[newLevel]?.[0]?.value || "";
                            setStructuredData({...structuredData, atomicLevel: newLevel, componentType: firstValid});
                          }}
                          className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}
                        >
                          <option value="Atom">⚛️ Atom — Elemen terkecil</option>
                          <option value="Molecule">🔬 Molecule — Gabungan atom</option>
                          <option value="Organism">🧬 Organism — Section kompleks</option>
                          <option value="Template">📐 Template — Kerangka halaman</option>
                          <option value="Page">📄 Page — Halaman lengkap</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between mb-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Tipe Komponen <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Spesifik jenis komponen UI yang akan dibuat">?</span></label>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ isDarkMode ? 'bg-purple-900/50 text-purple-300' : 'bg-purple-50 text-purple-600' }`}>
                            {ATOMIC_SCHEMA[structuredData.atomicLevel]?.length || 0} pilihan valid
                          </span>
                        </div>
                        <select
                          value={structuredData.componentType}
                          onChange={(e) => setStructuredData({...structuredData, componentType: e.target.value})}
                          className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}
                        >
                          {(ATOMIC_SCHEMA[structuredData.atomicLevel] || []).map(opt => (
                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                          ))}
                        </select>
                        <p className={`text-xs mt-1 ${ isDarkMode ? 'text-gray-600' : 'text-gray-400' }`}>
                          ✅ Hanya komponen valid untuk level <strong>{structuredData.atomicLevel}</strong>
                        </p>
                      </div>
                    </div>

                    {/* Row 2: Size + UI State + Target User */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Ukuran <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Menentukan dimensi dan proporsi skala komponen">?</span></label>
                        <div className="flex gap-2">
                          {['sm','md','lg'].map(s => (
                            <button key={s} title={s === 'sm' ? 'Small: Ukuran kecil, cocok untuk ruang sempit' : s === 'md' ? 'Medium: Ukuran standar/default' : 'Large: Elemen besar & mencolok'} onClick={() => setStructuredData({...structuredData, size: s})} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${ structuredData.size === s ? (isDarkMode ? 'bg-purple-700 border-purple-500 text-white' : 'bg-purple-600 border-purple-600 text-white') : (isDarkMode ? 'bg-gray-800 border-gray-600 text-gray-300 hover:border-purple-500' : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400') }`}>
                              {s === 'sm' ? 'SM (Kecil)' : s === 'md' ? 'MD (Normal)' : 'LG (Besar)'}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>UI State <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Kondisi interaktif elemen antarmuka saat ini (misal Hover, Aktif, dsb)">?</span></label>
                        <select title="Pilih status visual komponen saat ini" value={structuredData.uiState} onChange={(e) => setStructuredData({...structuredData, uiState: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                          <option value="default">Default / Normal (Standar)</option>
                          <option value="hover">Hover State (Saat kursor di atasnya)</option>
                          <option value="active">Active / Pressed (Saat ditekan)</option>
                          <option value="disabled">Disabled (Tidak aktif)</option>
                          <option value="loading">Loading / Skeleton (Proses memuat)</option>
                          <option value="error">Error State (Kondisi gagal)</option>
                          <option value="empty">Empty State (Data kosong)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Target Pengguna <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Menyesuaikan nuansa tampilan (Admin = kaku/fungsional, Umum = ramah/friendly)">?</span></label>
                        <select value={structuredData.targetUser} onChange={(e) => setStructuredData({...structuredData, targetUser: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                          <option value="User Umum">User Umum</option>
                          <option value="Admin">Admin</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 3: Density + Data Mode + Industry Theme */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Kepadatan Layout <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Seberapa rapat atau longgar spasi (padding/margin) antar elemen">?</span></label>
                        <div className="flex gap-2">
                          {[{v:'compact',l:'Compact',t:'Jarak antar elemen rapat'},{v:'normal',l:'Normal',t:'Jarak standar yang seimbang'},{v:'spacious',l:'Spacious',t:'Jarak antar elemen lebar/lega'}].map(d => (
                            <button key={d.v} title={d.t} onClick={() => setStructuredData({...structuredData, density: d.v})} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${ structuredData.density === d.v ? (isDarkMode ? 'bg-purple-700 border-purple-500 text-white' : 'bg-purple-600 border-purple-600 text-white') : (isDarkMode ? 'bg-gray-800 border-gray-600 text-gray-300 hover:border-purple-500' : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400') }`}>
                              {d.l}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Mode Data <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Menggunakan data fiktif berbahasa Indonesia atau teks Lorem Ipsum biasa">?</span></label>
                        <div className="flex gap-2">
                          {[{v:'real',l:'🇮🇩 Data Nyata'},{v:'lorem',l:'📄 Lorem Ipsum'}].map(d => (
                            <button key={d.v} onClick={() => setStructuredData({...structuredData, dataMode: d.v})} className={`flex-1 py-2 rounded-lg text-xs font-bold border transition-all ${ structuredData.dataMode === d.v ? (isDarkMode ? 'bg-purple-700 border-purple-500 text-white' : 'bg-purple-600 border-purple-600 text-white') : (isDarkMode ? 'bg-gray-800 border-gray-600 text-gray-300 hover:border-purple-500' : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400') }`}>
                              {d.l}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-1">
                        <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Tema / Industri <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Konteks spesifik industri untuk menyesuaikan gaya copywriting dan placeholder">?</span></label>
                        <select value={structuredData.industryTheme} onChange={(e) => setStructuredData({...structuredData, industryTheme: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                          <option value="Umum / General">Umum / General</option>
                          <option value="Education / E-Learning">Education / E-Learning</option>
                          <option value="Gaming / Esports">Gaming / Esports</option>
                          <option value="E-Commerce / Shopping">E-Commerce / Shopping</option>
                          <option value="Finance / Banking">Finance / Banking</option>
                          <option value="Healthcare / Medical">Healthcare / Medical</option>
                          <option value="Portfolio / Creative">Portfolio / Creative</option>
                          <option value="News / Media">News / Media</option>
                        </select>
                      </div>
                    </div>

                    {/* Row 4: Color Scheme */}
                    <div className="space-y-2">
                      <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Warna Utama <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Warna dominan/aksen yang akan digunakan pada komponen">?</span></label>
                      <div className="flex gap-2 flex-wrap">
                        {[
                          {name:'blue', cls:'bg-blue-500'},{name:'indigo',cls:'bg-indigo-500'},{name:'purple',cls:'bg-purple-500'},
                          {name:'pink',cls:'bg-pink-500'},{name:'rose',cls:'bg-rose-500'},{name:'red',cls:'bg-red-500'},
                          {name:'orange',cls:'bg-orange-500'},{name:'amber',cls:'bg-amber-500'},{name:'green',cls:'bg-emerald-500'},
                          {name:'teal',cls:'bg-teal-500'},{name:'cyan',cls:'bg-cyan-500'},{name:'neutral',cls:'bg-gray-800'}
                        ].map(c => (
                          <button key={c.name} onClick={() => setStructuredData({...structuredData, colorScheme: c.name})} className={`w-8 h-8 rounded-full ${c.cls} transition-all transform hover:scale-110 flex items-center justify-center ${ structuredData.colorScheme === c.name ? 'ring-2 ring-offset-2 ring-purple-400 scale-110' : '' }`} title={c.name}>
                            {structuredData.colorScheme === c.name && (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Row 5: Visual Modifiers (Checkboxes) */}
                    <div className="space-y-2">
                      <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Modifier Visual <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Atribut tambahan untuk memperindah komponen (Bayangan, Sudut membulat, Animasi Hover)">?</span></label>
                      <div className="flex flex-wrap gap-3">
                        {[
                          {key:'hasIcon', label:'🔲 Icon'},
                          {key:'hasAnimation', label:'✨ Animasi'},
                          {key:'hasShadow', label:'🌑 Shadow'},
                          {key:'hasBorder', label:'📦 Border'},
                          {key:'isRounded', label:'🔘 Rounded'},
                        ].map(mod => (
                          <button key={mod.key} onClick={() => setStructuredData({...structuredData, [mod.key]: !structuredData[mod.key]})} className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${ structuredData[mod.key] ? (isDarkMode ? 'bg-purple-700 border-purple-500 text-white' : 'bg-purple-100 border-purple-400 text-purple-700') : (isDarkMode ? 'bg-gray-800 border-gray-600 text-gray-400 hover:border-gray-400' : 'bg-gray-50 border-gray-200 text-gray-500 hover:border-gray-400') }`}>
                            {mod.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Row 6: Advanced Structure Configuration (Item Count, Layout, Responsive) */}
                    <div className={`space-y-4 pt-4 border-t ${isDarkMode ? 'border-gray-700' : 'border-purple-200'}`}>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Jumlah Item <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Batas maksimal elemen repetitif (misal: jumlah list, baris tabel, kartu grid)">?</span></label>
                          <div className="flex flex-wrap gap-2">
                            {['3', '5', '8', '10', 'custom'].map(val => (
                              <button key={val} onClick={() => setStructuredData({...structuredData, itemCountValue: val})} className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${ structuredData.itemCountValue === val ? (isDarkMode ? 'bg-purple-700 border-purple-500 text-white' : 'bg-purple-600 border-purple-600 text-white') : (isDarkMode ? 'bg-gray-800 border-gray-600 text-gray-300 hover:border-purple-500' : 'bg-white border-gray-300 text-gray-600 hover:border-purple-400') }`}>
                                {val === 'custom' ? 'Custom' : val}
                              </button>
                            ))}
                          </div>
                          {structuredData.itemCountValue === 'custom' && (
                            <input type="number" min="1" max="50" value={structuredData.customItemCount} onChange={(e) => setStructuredData({...structuredData, customItemCount: e.target.value})} className={`mt-2 w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`} placeholder="Jumlah item..." />
                          )}
                        </div>

                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Orientasi Layout <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Menentukan susunan arah elemen (vertikal, horizontal, atau grid kolom)">?</span></label>
                          <select value={structuredData.layoutOrientation} onChange={(e) => setStructuredData({...structuredData, layoutOrientation: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                            <option value="Responsive (All)">Responsive (Default)</option>
                            <option value="Vertikal">Vertikal (List)</option>
                            <option value="Horizontal">Horizontal (Row)</option>
                            <option value="Grid 2 col">Grid 2 Kolom</option>
                            <option value="Grid 3 col">Grid 3 Kolom</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Target Responsif <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Memfokuskan desain untuk perangkat tertentu (Mobile/Desktop) atau fleksibel untuk semua layar">?</span></label>
                          <select value={structuredData.responsiveTarget} onChange={(e) => setStructuredData({...structuredData, responsiveTarget: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                            <option value="Responsive (All)">Responsive (Semua Perangkat)</option>
                            <option value="Mobile Only">Mobile Only (Tanpa Desktop)</option>
                            <option value="Desktop Only">Desktop Only (Fixed Width)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Row 7: Advanced Engineering Configuration (Comments, a11y, Complexity) */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Kepadatan Komentar <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Mengatur seberapa banyak penjelasan (comment) yang disisipkan dalam kode">?</span></label>
                          <select value={structuredData.commentDensity} onChange={(e) => setStructuredData({...structuredData, commentDensity: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                            <option value="Tanpa Komentar">Tanpa Komentar (Clean)</option>
                            <option value="Minimal">Minimal (Default)</option>
                            <option value="Dokumentasi Lengkap">Dokumentasi Lengkap (Edu)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex justify-between items-center ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>
                            <span className="flex items-center gap-1.5">Aksesibilitas (a11y) <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Standar kemudahan akses bagi difabel (contohnya dukungan Screen Reader melalui atribut ARIA)">?</span></span>
                            {structuredData.accessibility === 'WCAG AA' && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">Strict</span>}
                          </label>
                          <select value={structuredData.accessibility} onChange={(e) => setStructuredData({...structuredData, accessibility: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                            <option value="Tidak">Tidak Prioritas</option>
                            <option value="ARIA Basic">ARIA Basic (Role & aria-label)</option>
                            <option value="WCAG AA">WCAG AA (Standar Ketat)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${ isDarkMode ? 'text-gray-400' : 'text-gray-500' }`}>Kompleksitas DOM <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Tingkat kedalaman (nesting) struktur HTML yang dihasilkan">?</span></label>
                          <select value={structuredData.complexity} onChange={(e) => setStructuredData({...structuredData, complexity: e.target.value})} className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none transition-colors ${ isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900' }`}>
                            <option value="Simple">Simple (Sedikit Wrapper)</option>
                            <option value="Intermediate">Intermediate (Normal)</option>
                            <option value="Complex">Complex (Deep Nesting)</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Prompt Preview Box */}
                    <div className={`rounded-lg p-3 text-xs font-mono border ${ isDarkMode ? 'bg-gray-950 border-gray-700 text-purple-300' : 'bg-white border-purple-100 text-purple-700' }`}>
                      <p className={`text-xs font-bold mb-1 ${ isDarkMode ? 'text-gray-500' : 'text-gray-400' }`}>📋 Preview Prompt (auto-generated):</p>
                      <pre className="whitespace-pre-wrap break-words leading-relaxed">{getCombinedPrompt()}</pre>
                    </div>
                  </div>
                ) : inputMode === "template" ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-100 dark:border-gray-700">
                      <div className="col-span-1 md:col-span-2 space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Tipe Komponen <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Pilih kategori umum dari komponen antarmuka yang dibutuhkan">?</span></label>
                          <select 
                              value={templateData.componentType}
                              onChange={(e) => setTemplateData({...templateData, componentType: e.target.value})}
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                              }`}
                          >
                              <option value="Form">Form (Input Data)</option>
                              <option value="Table">Tabel Data</option>
                              <option value="Card">Card Item</option>
                              <option value="Navbar">Navbar / Header</option>
                              <option value="Footer">Footer</option>
                              <option value="Sidebar/Drawer">Sidebar / Drawer</option>
                              <option value="Grid/Bento/Gallery">Grid / Album Foto / Bento</option>
                              <option value="Hero Section">Hero Section</option>
                              <option value="Pricing Table">Pricing Table</option>
                              <option value="Dashboard Layout">Dashboard Layout</option>
                              <option value="Landing Page Section">Landing Page Section</option>
                              <option value="Modal/Dialog">Modal / Dialog</option>
                              <option value="List Group">List / Daftar Item</option>
                              <option value="Tabs/Accordion">Tabs / Accordion / FAQ</option>
                              <option value="Stats/Metrics">Stats / Metric Cards</option>
                              <option value="Testimonial">Testimonial / Review Section</option>
                              <option value="Pagination/Breadcrumb">Pagination / Breadcrumb</option>
                          </select>
                      </div>

                      <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Kondisi State <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Simulasi kondisi tampilan data: Normal, Kosong, Loading, atau Error">?</span></label>
                          <select 
                              value={templateData.stateCondition}
                              onChange={(e) => setTemplateData({...templateData, stateCondition: e.target.value})}
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                              }`}
                          >
                              <option value="Success">Success (Normal Data)</option>
                              <option value="Empty">Empty (Kosong/Belum ada data)</option>
                              <option value="Loading">Loading (Skeleton UI)</option>
                              <option value="Error">Error (Pesan Gagal)</option>
                          </select>
                      </div>

                      <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Target Pengguna <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Membedakan tata letak untuk Admin (padat informasi) atau User Umum (lebih luas/nyaman)">?</span></label>
                          <select 
                              value={templateData.userRole}
                              onChange={(e) => setTemplateData({...templateData, userRole: e.target.value})}
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                              }`}
                          >
                              <option value="User Umum">User Umum (Clean & Friendly)</option>
                              <option value="Admin">Admin (Dense & Data-heavy)</option>
                          </select>
                      </div>
                      
                      <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Konteks / Kegunaan <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Deskripsi singkat untuk apa komponen ini digunakan (misal: 'Login Karyawan')">?</span></label>
                          <input 
                              type="text" 
                              value={templateData.context}
                              onChange={(e) => setTemplateData({...templateData, context: e.target.value})}
                              placeholder="Misal: Pendaftaran Mahasiswa Baru"
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                              }`}
                          />
                      </div>
                      
                      <div className="space-y-2">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Kebutuhan Kolom / Data <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Masukkan daftar data spesifik yang harus ada di dalam komponen (misal: Judul, Harga, Tombol Beli)">?</span></label>
                          {(Array.isArray(templateData.elements) ? templateData.elements : [templateData.elements]).map((element, index, arr) => (
                              <div key={index} className="flex gap-2 items-center">
                                  <span className={`text-sm font-bold w-6 text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>[{index + 1}]</span>
                                  <input 
                                      type="text" 
                                      value={element}
                                      onChange={(e) => {
                                          const newElements = [...arr];
                                          newElements[index] = e.target.value;
                                          setTemplateData({...templateData, elements: newElements});
                                      }}
                                      placeholder="Misal: NIM, Nama, dll..."
                                      className={`flex-1 p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                          isDarkMode ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                                      }`}
                                  />
                                  <div className="flex gap-1">
                                      {arr.length > 1 && (
                                          <button 
                                              onClick={() => {
                                                  const newElements = arr.filter((_, i) => i !== index);
                                                  setTemplateData({...templateData, elements: newElements});
                                              }}
                                              className={`p-2.5 rounded-lg border transition-colors ${isDarkMode ? 'bg-gray-800 border-gray-600 text-red-400 hover:bg-gray-700' : 'bg-white border-gray-300 text-red-500 hover:bg-red-50'}`}
                                              title="Kurang"
                                          >
                                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M4 10a.75.75 0 01.75-.75h10.5a.75.75 0 010 1.5H4.75A.75.75 0 014 10z" /></svg>
                                          </button>
                                      )}
                                      {index === arr.length - 1 && (
                                          <button 
                                              onClick={() => {
                                                  setTemplateData({...templateData, elements: [...arr, ""]});
                                              }}
                                              className={`p-2.5 rounded-lg border transition-colors flex items-center justify-center ${isDarkMode ? 'bg-gray-800 border-gray-600 text-blue-400 hover:bg-gray-700' : 'bg-white border-gray-300 text-blue-500 hover:bg-blue-50'}`}
                                              title="Tambah"
                                          >
                                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10 4a.75.75 0 01.75.75v4.5h4.5a.75.75 0 010 1.5h-4.5v4.5a.75.75 0 01-1.5 0v-4.5h-4.5a.75.75 0 010-1.5h4.5v-4.5A.75.75 0 0110 4z" /></svg>
                                          </button>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                      
                      <div className="space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Batas Jumlah / Limit <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Batas angka dari elemen (misalnya: maksimal 5 baris data tabel)">?</span></label>
                          <input 
                              type="text" 
                              value={templateData.limit}
                              onChange={(e) => setTemplateData({...templateData, limit: e.target.value})}
                              placeholder="Misal: Maksimal 4 input, atau 5 baris data"
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                              }`}
                          />
                      </div>

                      <div className="col-span-1 md:col-span-2 space-y-1">
                          <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1.5 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Fitur & Gaya Khusus (Opsional) <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border border-current opacity-70 text-[9px] cursor-help font-normal" title="Tambahkan gaya visual khusus dengan kata-kata Anda sendiri (misal: 'Gunakan efek glassmorphism')">?</span></label>
                          <input 
                              type="text" 
                              value={templateData.features}
                              onChange={(e) => setTemplateData({...templateData, features: e.target.value})}
                              placeholder="Misal: Ada icon di tiap input, tombol warna gradient"
                              className={`w-full p-2.5 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                  isDarkMode ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                              }`}
                          />
                      </div>
                  </div>
                ) : (
                  <div>
                      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Deskripsikan Komponen UI secara detail:
                      </label>
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Contoh: Buatkan Form Login dengan efek glassmorphism, warna merah"
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                            isDarkMode 
                            ? 'bg-gray-900 border-gray-700 text-white placeholder-gray-500' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'
                        }`}
                        onKeyDown={(e) => e.key === "Enter" && ((inputMode === "template" && (!templateData.context && !templateData.elements)) || (inputMode === "free" && !input) ? null : handleGenerate())}
                      />
                  </div>
                )}

                {/* --- MODEL & ACTION --- */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4 mt-4 bg-gray-50/50 p-4 rounded-xl border border-gray-100 dark:bg-gray-800/50 dark:border-gray-700">
                   <div className="flex items-center gap-3 w-full md:w-auto">
                       <label className={`text-sm font-semibold whitespace-nowrap ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                           Pilih Model AI:
                       </label>
                       <select
                           value={selectedModel}
                           onChange={(e) => setSelectedModel(e.target.value)}
                           className={`w-full md:w-auto p-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                               isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                           }`}
                       >
                           <option value="gemini-2.5-flash-lite">Gemini 2.5 Flash Lite</option>
                           <option value="gemini-flash-latest">Gemini Flash Latest</option>
                           <option value="gemini-2.0-flash">Gemini 2.0 Flash</option>
                       </select>
                   </div>
                   
                   <div className="flex gap-2 flex-col md:flex-row w-full md:w-auto">
                       {inputMode === "template" && (
                         <button
                            onClick={() => setShowPromptPreview(true)}
                            className={`px-4 py-2 rounded-lg text-sm font-bold border transition-colors flex items-center justify-center gap-2 ${
                                isDarkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                            }`}
                         >
                            👁️ Lihat Prompt
                         </button>
                       )}
                       <button
                        onClick={loading ? handleStop : handleGenerate}
                        disabled={(inputMode === "free" && !input) && !loading}
                        className={`
                        relative overflow-hidden group px-8 py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2 text-white shadow-lg w-full md:w-auto
                        ${loading 
                            ? 'bg-red-500 hover:bg-red-600 shadow-red-500/30' 
                            : 'shadow-blue-500/30 hover:shadow-blue-500/50 hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-[length:200%_200%] animate-[gradient_3s_ease_infinite] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:animate-none'
                        }
                    `}
                  >
                    {loading ? (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 animate-pulse">
                            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm9-3.75a.75.75 0 01.75.75v6a.75.75 0 01-1.5 0v-6a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
                        </svg>
                        Batalkan ({generationSeconds}s)
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 animate-pulse">
                          <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5zM16.5 12a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0zM18.75 10.5h.008v.008h-.008V10.5z" clipRule="evenodd" />
                          <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.75 10.5h.008v.008h-.008V10.5z" /> 
                         </svg>
                         <span>Generate UI Komponen</span>
                      </>
                    )}
                  </button>
                  </div>
                </div>

                {/* Image Upload Preview */}
                <div className="flex items-center gap-2">
                    <label className={`
                        cursor-pointer flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors
                        ${isDarkMode 
                            ? 'text-gray-300 hover:text-blue-400 bg-gray-900 border-gray-700' 
                            : 'text-gray-600 hover:text-blue-600 bg-gray-50 border-gray-200'}
                    `}>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                        {selectedImage ? "Change Image" : "Upload Image to Clone"}
                        <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                    </label>

                    {/* Import Code Button */}
                    <div className="flex items-center gap-2">
                        <label className={`
                            cursor-pointer flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors
                            ${isDarkMode 
                                ? 'text-gray-300 hover:text-green-400 bg-gray-900 border-gray-700' 
                                : 'text-gray-600 hover:text-green-600 bg-gray-50 border-gray-200'}
                        `}>
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                            </svg>
                            Import Code
                            <input type="file" accept=".html,.js,.jsx,.txt,.css" className="hidden" onChange={handleCodeUpload} />
                        </label>
                    </div>
                    
                    {selectedImage && (
                        <div className="relative group">
                            <img src={selectedImage} alt="Preview" className="h-10 w-10 object-cover rounded-md border border-gray-300" />
                            <button 
                                onClick={() => setSelectedImage(null)}
                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                title="Remove image"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-3 h-3">
                                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                                </svg>
                            </button>
                        </div>
                    )}
                </div>

                {/* Quick Prompts Chips */}
                <p className={`text-sm font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Quick Prompts</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {QUICK_PROMPTS.map((text) => (
                    <button
                      key={text}
                      onClick={() => {
                        setInput(text);
                        setInputMode("free");
                      }}
                      className={`
                        text-xs px-3 py-1 rounded-full transition-colors border cursor-pointer
                        ${isDarkMode 
                            ? 'bg-gray-700 hover:bg-gray-600 text-gray-300 border-gray-600' 
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-600 border-gray-200'}
                      `}
                    >
                      {text}
                    </button>
                  ))}
                </div>
                
                {/* --- CUSTOMIZATION TOGGLE --- */}
                <div className={`mt-4 border-t pt-4 ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                  <button 
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className={`flex items-center justify-between w-full text-left text-sm transition-colors group
                        ${isDarkMode ? 'text-gray-400 hover:text-gray-200' : 'text-gray-600 hover:text-gray-900'}
                    `}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`p-1.5 rounded-md transition-colors ${isDarkMode ? 'bg-gray-700 group-hover:bg-gray-600' : 'bg-gray-100 group-hover:bg-gray-200'}`}>
                        🛠️
                      </span>
                      <span className="font-medium">Customize Style & Data</span>
                    </div>
                    
                    {/* Summary Badge */}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="hidden sm:inline-block">
                         🎨 {selectedStyle} • {selectedColor} • {format}
                      </Badge>
                      <svg 
                        className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''} ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} 
                        xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                      >
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </button>

                  {/* Collapsible Content */}
                  {showAdvanced && (
                    <div className="mt-4 space-y-6 animate-in slide-in-from-top-2 fade-in duration-200">
                      
                      {/* Color Palette */}
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Color Theme</label>
                        <div className="flex gap-2 flex-wrap">
                          {[
                            { name: 'blue', class: 'bg-blue-500' },
                            { name: 'indigo', class: 'bg-indigo-500' },
                            { name: 'purple', class: 'bg-purple-500' },
                            { name: 'fuchsia', class: 'bg-fuchsia-500' },
                            { name: 'pink', class: 'bg-pink-500' },
                            { name: 'rose', class: 'bg-rose-500' },
                            { name: 'red', class: 'bg-red-500' },
                            { name: 'orange', class: 'bg-orange-500' },
                            { name: 'amber', class: 'bg-amber-500' },
                            { name: 'yellow', class: 'bg-yellow-500' },
                            { name: 'green', class: 'bg-emerald-500' },
                            { name: 'teal', class: 'bg-teal-500' },
                            { name: 'cyan', class: 'bg-cyan-500' },
                            { name: 'neutral', class: 'bg-gray-800' },
                            { name: 'slate', class: 'bg-slate-500' }
                          ].map((c) => (
                            <button
                              key={c.name}
                              onClick={() => setSelectedColor(c.name)}
                              className={`w-8 h-8 rounded-full ${c.class} transition-all transform hover:scale-110 flex items-center justify-center cursor-pointer${
                                selectedColor === c.name ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
                              }`}
                              title={c.name.charAt(0).toUpperCase() + c.name.slice(1)}
                            >
                              {selectedColor === c.name && (
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-white">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Design Style */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Design Style</label>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setShowStyleInfo(true); }}
                                    className={`transition-colors ${isDarkMode ? 'text-gray-500 hover:text-blue-400' : 'text-gray-400 hover:text-blue-600'}`}
                                    title="Apa itu Design Style?"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                                    </svg>
                                </button>
                            </div>
                            <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                            </span>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Design Style</label>
                            <div className={`w-full p-3 rounded-lg text-sm border flex items-center gap-2 ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-400' : 'bg-gray-100 border-gray-200 text-gray-500'}`}>
                                <span>🍃</span>
                                <span>Minimalist (Default for Prototype)</span>
                            </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Format Selector */}
                        <div className="space-y-2">
                          <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Code Format</label>
                          <div className="flex gap-2">
                            {['tailwind', 'react'].map((f) => (
                              <button
                                key={f}
                                onClick={() => setFormat(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors capitalize ${
                                  format === f 
                                    ? 'bg-blue-50 border-blue-200 text-blue-700' 
                                    : (isDarkMode
                                        ? 'bg-gray-900 border-gray-600 text-gray-400 hover:bg-gray-800'
                                        : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-600')
                                }`}
                              >
                                {f === 'react' ? 'React' : f}
                              </button>
                            ))}
                          </div>
                        </div>

                         {/* Data Settings */}
                         <div className="space-y-2">
                            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Data Settings</label>
                            <select
                                value={useMockData ? "indonesia" : "lorem"}
                                onChange={(e) => setUseMockData(e.target.value === "indonesia")}
                                className={`w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-colors ${
                                    isDarkMode ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                                }`}
                            >
                                <option value="indonesia">Data Indonesia (Realistis) 🇮🇩</option>
                                <option value="lorem">Lorem Ipsum (Placeholder) 📝</option>
                            </select>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                  {error}
                </div>
              )}
            </div>

            {/* --- RESULT AREA --- */}
            {code && (<>
              <div className="flex flex-col gap-12">

                {/* Source Code View */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h2 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                        {showDiff ? "Code Comparison (Diff View)" : "Generated Code:"}
                    </h2>
                    
                    {/* Toggle Diff View */}
                    <div className="flex gap-2">
                        {/* Compare with AI Button (Only if manually edited) */}
                        {!isAiGenerated && originalAiCode && code !== originalAiCode && (
                            <button
                                onClick={() => {
                                    setHistoryCode(originalAiCode);
                                    setShowDiff(true);
                                }}
                                className={`text-xs px-3 py-1 rounded border transition-colors flex items-center gap-2
                                    ${isDarkMode 
                                        ? 'bg-indigo-900/30 text-indigo-300 border-indigo-700 hover:bg-indigo-900/50' 
                                        : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                                    }
                                `}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                                Compare vs AI
                            </button>
                        )}

                        {(historyCode || (originalAiCode && showDiff)) && (
                            <button
                                onClick={() => setShowDiff(!showDiff)}
                                className={`text-xs px-3 py-1 rounded border transition-colors flex items-center gap-2
                                    ${showDiff 
                                        ? 'bg-blue-100 text-blue-700 border-blue-200' 
                                        : (isDarkMode ? 'bg-gray-800 text-gray-300 border-gray-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50')
                                    }
                                `}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M9 21H4v-5"/></svg>
                                {showDiff ? "Hide Changes" : "Show Changes"}
                            </button>
                        )}
                    </div>
                  </div>
                  
                  <div className="relative">
                    {showDiff && historyCode ? (
                        <DiffView oldCode={historyCode} newCode={code} />
                    ) : (
                        <textarea
                          value={code}
                          onChange={(e) => {
                            const val = e.target.value;
                            setCode(val);
                            setIsAiGenerated(false); // User touched it, manual edit!
                          }}
                          placeholder="Code will appear here. you can edit it manually."
                          className={`w-full h-[400px] p-4 rounded-xl font-mono text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500
                            ${isDarkMode ? 'bg-gray-900 text-green-400' : 'bg-gray-900 text-green-400'}
                          `} 
                        />
                    )}
                    
                    {!showDiff && (
                        <>
                            <button 
                              onClick={() => navigator.clipboard.writeText(code)}
                              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1 rounded transition-colors"
                            >
                              Copy Code
                            </button>
                            <div className="flex gap-2 absolute top-4 right-24">
                              <button 
                                onClick={openInStackBlitz}
                                className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1 rounded transition-colors flex items-center gap-1"
                              >
                                ⚡ StackBlitz
                              </button>
                              <button 
                                onClick={handleDownload}
                                className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1 rounded transition-colors"
                              >
                                Download
                              </button>
                            </div>
                        </>
                    )}
                  </div>
                </div>

                {/* --- REFINEMENT INPUT --- */}
                <div className={`border p-4 rounded-xl ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-blue-50 border-blue-100'}`}>
                  <h3 className={`text-sm font-semibold mb-2 flex items-center gap-2 ${isDarkMode ? 'text-blue-400' : 'text-blue-800'}`}>
                    ✨ Refine Result (Chat with Code)
                  </h3>
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={refinementInput}
                      onChange={(e) => setRefinementInput(e.target.value)}
                      placeholder="Contoh: Ubah warna tombol jadi merah, perbesar font judul..."
                      className={`flex-1 p-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none
                        ${isDarkMode ? 'bg-gray-900 border-gray-600 text-white placeholder-gray-500' : 'border-blue-200 bg-white'}
                      `}
                      onKeyDown={(e) => e.key === "Enter" && handleRefine()}
                      disabled={isRefining}
                    />
                    <button
                      onClick={isRefining ? handleStop : handleRefine}
                      disabled={!refinementInput && !isRefining}
                      className={`
                        px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap
                        ${isRefining 
                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                            : 'bg-blue-600 hover:bg-blue-700 text-white disabled:bg-blue-300'
                        }
                      `}
                    >
                      {isRefining ? "Stop" : "Apply Changes"}
                    </button>
                  </div>
                </div>
                
                {/* Live Preview (Render HTML) */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                        <h2 className={`font-semibold ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Live Preview:</h2>
                        
                        {/* Accessibility Score Badge */}
                        {/* --- SYSTEM HUD (Atomic & A11y Status) --- */}
                    {code && (
                      <div className={`mb-4 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100 shadow-sm'}`}>
                         <div className={`px-4 py-2 text-xs font-mono font-bold uppercase tracking-wider border-b flex justify-between items-center ${isDarkMode ? 'bg-gray-900 border-gray-700 text-gray-400' : 'bg-blue-50/50 border-blue-100 text-blue-800'}`}>
                             <span>System Status_</span>
                             <span>GEN_ID: {Date.now().toString().slice(-6)}</span>
                         </div>
                         <div className="p-3 flex flex-wrap gap-4 items-center">
                             
                             {/* 1. Atomic Classification Badge */}
                             <div className="flex items-center gap-3">
                                <span className={`text-xs font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>TYPE:</span>
                                <AtomicBadge 
                                    type={getAtomicDetails(code)?.type} 
                                    isDarkMode={isDarkMode} 
                                    reason={getAtomicDetails(code)?.reason}
                                />
                             </div>

                             <div className={`h-8 w-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>

                             {/* 1.5. Source Badge (AI vs Manual) */}
                             <div className={`flex items-center gap-2 px-3 py-1 rounded-md border text-xs font-bold shadow-sm ${
                                isAiGenerated 
                                ? 'bg-indigo-100 text-indigo-700 border-indigo-200 animate-pulse' 
                                : 'bg-gray-100 text-gray-500 border-gray-200'
                             }`}>
                                <span>{isAiGenerated ? '✨ AI_GENERATED' : '✍️ MANUAL_EDIT'}</span>
                             </div>

                             <div className={`h-8 w-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>

                             {/* 2. Accessibility Score (Interactive) */}
                             <div className="relative z-10 font-sans group">
                                <button 
                                   onClick={() => setShowA11yDetails(!showA11yDetails)}
                                   className={`
                                   flex items-center gap-3 px-3 py-1 rounded-md text-sm font-medium transition-all hover:bg-gray-100/50
                                `}>
                                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold shadow-sm transition-all ${
                                       a11yResult.score === 100 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 
                                       a11yResult.score >= 70 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                                       'bg-red-100 text-red-700 border-red-200'
                                    }`}>
                                       <span>Code Score - {a11yResult.score}</span>
                                    </div>
                                </button>

                                {/* Detailed Audit Popup (Copied & adapted logic) */}
                                {showA11yDetails && (
                                   <div className={`
                                       absolute top-full mt-3 left-0 w-80 sm:w-96 rounded-xl shadow-2xl border overflow-hidden z-50
                                       ${isDarkMode ? 'bg-gray-800 border-gray-700 text-gray-200' : 'bg-white border-gray-200 text-gray-800'}
                                       animate-in fade-in slide-in-from-top-2 duration-200 ring-1 ring-black/5
                                   `}>
                                       <div className={`p-4 border-b flex justify-between items-center ${isDarkMode ? 'border-gray-700 bg-gray-900/50' : 'border-gray-50 bg-gray-50'}`}>
                                           <div>
                                               <h4 className="font-bold text-sm">Validasi Aksesibilitas (WCAG)</h4>
                                               <p className="text-xs text-gray-500 mt-0.5">Automated check for common issues.</p>
                                           </div>
                                           <button onClick={() => setShowA11yDetails(false)} className="text-gray-400 hover:text-gray-500 p-1 hover:bg-gray-200/50 rounded-full transition-colors">
                                               <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="w-4 h-4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                                           </button>
                                       </div>
                                       
                                       <div className="max-h-72 overflow-y-auto p-2">
                                            {a11yResult.issues.length > 0 && (
                                                <button
                                                    onClick={handleAutoFix}
                                                    disabled={isRefining}
                                                    className="w-full mb-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all animate-pulse"
                                                >
                                                    {isRefining ? (
                                                        <>
                                                            <span className="animate-spin">⏳</span>
                                                            <span>Fixing issues...</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span>✨ Auto-Fix Issues (Agentic)</span>
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                           {a11yResult.issues.length === 0 ? (
                                               <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                                                   <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                                                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                                           <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                                       </svg>
                                                   </div>
                                                   <h5 className="font-semibold text-emerald-600">Great Job!</h5>
                                                   <p className="text-xs text-gray-500 mt-1">Tidak ditemukan masalah aksesibilitas dasar pada komponen ini.</p>
                                               </div>
                                           ) : (
                                               <ul className="space-y-2">
                                                   {a11yResult.issues.map((issue, idx) => (
                                                       <li key={idx} className={`text-xs flex gap-2 items-start p-2 rounded border transition-colors ${
                                                           isDarkMode 
                                                           ? 'bg-gray-700/30 border-gray-700/50 text-gray-300' 
                                                           : 'bg-white border-gray-100 text-gray-700'
                                                       }`}>
                                                           <span className={`font-bold mt-0.5 ${issue.type === 'error' ? 'text-red-500' : 'text-orange-500'}`}>
                                                             !
                                                           </span>
                                                           <span className="leading-relaxed">
                                                             <span className="font-mono mr-1">{idx + 1}.</span> 
                                                             {issue.message}
                                                           </span>
                                                       </li>
                                                   ))}
                                               </ul>
                                           )}
                                       </div>
                                   </div>
                                )}
                             </div>

                             <div className={`h-8 w-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>

                             {/* 3. Metrics (Mock for now, can be real) */}
                             <div className="flex flex-col text-[10px] font-mono opacity-70">
                                <span>MODEL: GEMINI-PRO</span>
                                <span>STATUS: READY</span>
                             </div>

                             <div className={`h-8 w-px ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>

                             {/* 4. Feedback Mechanism (Multiple Criteria) */}
                             <div className="flex flex-col gap-2">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Rating Output:</span>
                                <div className="flex gap-4">
                                    {[
                                      { id: 'tampilan', label: 'Tampilan UI' },
                                      { id: 'warna', label: 'Warna/Tema' },
                                      { id: 'ketepatan', label: 'Ketepatan Atomic Design'},
                                      { id: 'kesesuaian', label: 'Akurasi Prompt' }
                                    ].map(item => (
                                        <div key={item.id} className="flex flex-col gap-1 items-center">
                                            <span className={`text-[10px] whitespace-nowrap ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>{item.label}</span>
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map(val => (
                                                    <button 
                                                        key={val}
                                                        onClick={() => {
                                                            const newFeedback = {...feedback, [item.id]: feedback[item.id] === val ? null : val};
                                                            setFeedback(newFeedback);
                                                            // Update in history
                                                            if (activeHistoryId) {
                                                                const updatedHistory = history.map(h => 
                                                                    h.timestamp === activeHistoryId ? { ...h, feedback: newFeedback } : h
                                                                );
                                                                setHistory(updatedHistory);
                                                                localStorage.setItem("ux_gen_history", JSON.stringify(updatedHistory));
                                                            }
                                                        }}
                                                        className={`w-6 h-6 flex items-center justify-center rounded text-xs font-bold transition-colors border ${
                                                            feedback[item.id] === val
                                                            ? (
                                                                val === 1 ? (isDarkMode ? 'bg-red-900/50 text-red-300 border-red-700' : 'bg-red-100 text-red-700 border-red-300') :
                                                                val === 2 ? (isDarkMode ? 'bg-orange-900/50 text-orange-300 border-orange-700' : 'bg-orange-100 text-orange-700 border-orange-300') :
                                                                val === 3 ? (isDarkMode ? 'bg-amber-900/50 text-amber-300 border-amber-700' : 'bg-amber-100 text-amber-700 border-amber-300') :
                                                                val === 4 ? (isDarkMode ? 'bg-lime-900/50 text-lime-300 border-lime-700' : 'bg-lime-100 text-lime-700 border-lime-300') :
                                                                (isDarkMode ? 'bg-green-900/50 text-green-300 border-green-700' : 'bg-green-100 text-green-700 border-green-300')
                                                            )
                                                            : (isDarkMode ? 'bg-gray-800 text-gray-500 border-gray-600 hover:bg-gray-700' : 'bg-gray-50 text-gray-400 border-gray-200 hover:bg-gray-100')
                                                        }`}
                                                        title={`Nilai ${val} dari 5`}
                                                    >
                                                        {val}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                             </div>

                         </div>
                      </div>
                    )}
                    </div>
                    
                    <div className="flex items-center gap-4">
                        {/* Theme Toggle */}
                        <div className="flex gap-2 text-sm bg-gray-100 p-1 rounded-lg">
                           <button 
                            onClick={() => setPreviewBg('light')}
                            className={`px-3 py-1 rounded-md transition-all ${previewBg === 'light' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                           >
                            Light
                           </button>
                           <button 
                            onClick={() => setPreviewBg('dark')}
                            className={`px-3 py-1 rounded-md transition-all ${previewBg === 'dark' ? 'bg-gray-800 shadow-sm text-white' : 'text-gray-500 hover:text-gray-700'}`}
                           >
                            Dark
                           </button>
                        </div>

                        {/* View Mode Controls */}
                        <div className="flex items-center gap-2 text-sm bg-gray-100 p-1 rounded-lg">
                           {/* Slider for custom width */}
                           <div className="flex items-center gap-2 px-2 border-r border-gray-300 mr-2">
                              <span className="text-xs text-gray-500">Width:</span>
                              <input 
                                type="range" 
                                min="320" 
                                max="1200" 
                                value={previewWidth === '100%' ? 1200 : parseInt(previewWidth)} 
                                onChange={(e) => setPreviewWidth(`${e.target.value}px`)}
                                className="w-24 h-1 bg-gray-300 rounded-lg appearance-none cursor-pointer"
                              />
                              <span className="text-xs text-gray-500 w-12 text-right">
                                {previewWidth === '100%' ? 'Full' : previewWidth}
                              </span>
                           </div>

                           <button 
                            onClick={() => setPreviewWidth('100%')}
                            className={`px-3 py-1 rounded-md transition-all ${previewWidth === '100%' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            title="Desktop View (Full)"
                           >
                            🖥️
                           </button>
                           <button 
                            onClick={() => setPreviewWidth('768px')}
                            className={`px-3 py-1 rounded-md transition-all ${previewWidth === '768px' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            title="Tablet View (768px)"
                           >
                            📱
                           </button>
                           <button 
                            onClick={() => setPreviewWidth('375px')}
                            className={`px-3 py-1 rounded-md transition-all ${previewWidth === '375px' ? 'bg-white shadow-sm text-gray-800' : 'text-gray-500 hover:text-gray-700'}`}
                            title="Mobile View (375px)"
                           >
                            📲
                           </button>
                        </div>
                    </div>
                  </div>
                  {/* Preview Content */}
                  <div className={`border border-gray-200 rounded-xl overflow-hidden shadow-sm min-h-[400px] p-4 flex items-start justify-center transition-colors duration-300 ${previewBg === 'dark' ? 'bg-gray-900' : 'bg-white bg-dots'}`}>
                    <div 
                        className="transition-all duration-300 bg-white shadow-lg mx-auto relative"
                        style={{ width: previewWidth, minHeight: '400px' }}
                    >
                      {loading ? (
                        <div className="w-full h-full p-6 space-y-4 animate-pulse">
                          <div className="h-8 bg-gray-200 rounded w-3/4 mb-6"></div>
                          <div className="h-32 bg-gray-100 rounded-lg mb-4"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                            <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 mt-6">
                             <div className="h-24 bg-gray-100 rounded-lg"></div>
                             <div className="h-24 bg-gray-100 rounded-lg"></div>
                          </div>
                          <div className="flex justify-end mt-8">
                             <div className="h-10 bg-blue-100 rounded w-32"></div>
                          </div>
                          
                          {/* Floating Loading Text */}
                          <div className="absolute inset-0 flex items-center justify-center">
                             <div className="bg-white/90 backdrop-blur-sm px-6 py-3 rounded-full shadow-lg border border-gray-100 flex items-center gap-3">
                                <svg className="animate-spin h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span className="font-medium text-gray-600 animate-pulse">Generating UI...</span>
                             </div>
                          </div>
                        </div>
                      ) : (
                        <div ref={previewRef} dangerouslySetInnerHTML={{ __html: sanitizedCode }} />
                      )}
                    </div>
                  </div>
                </div>

              </div>
            </>)}

          </div>
        </main>
      </div>

      {/* --- INFO MODALS --- */}
      
      {/* 1. Help Modal (?) */}
      <ModalInfo
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
        title="Cara Penggunaannya"
      >
        <ol className="list-decimal list-inside space-y-3 text-sm">
            <li><strong>Pilih Mode Input:</strong>
              <ul className="list-disc list-inside ml-6 mt-1 space-y-1 text-gray-600 dark:text-gray-300">
                <li><strong>Structured Form:</strong> Mode deterministik dengan konfigurasi Atomic Design yang ketat (100% parameter form).</li>
                <li><strong>Template Builder:</strong> Pengisian semi-terstruktur via form untuk hasil yang lebih terarah (disarankan untuk Page/Organism).</li>
                <li><strong>Free Text:</strong> Mode input bebas (Standard Prompt) untuk deskripsi komponen spesifik.</li>
              </ul>
            </li>
            <li><strong>Pilih Tingkat Kompleksitas:</strong> Tentukan level komponen berdasarkan <i>Atomic Design</i> (Atom, Molecule, Organism, Template, Page) untuk hasil yang lebih akurat.</li>
            <li><strong>Upload Gambar (Opsional):</strong> Upload sketsa atau referensi UI jika ingin model meniru layout visual (Vision Capabilities).</li>
            <li><strong>Kustomisasi 🛠️:</strong> Atur Warna, Format Code (Tailwind/React), Modifier Visual, dan Penggunaan Data Dummy bahasa Indonesia.</li>
            <li><strong>Evaluasi Output:</strong> Gunakan fitur <strong>Refine Result</strong> untuk merevisi kode, atau berikan rating/feedback pada hasil generate.</li>
            <li><strong>Export & Edit:</strong> Hasil kode bisa diedit secara manual, disalin, didownload, atau dibuka langsung di StackBlitz.</li>
        </ol>
      </ModalInfo>

      {/* 2. Style Info Modal (!) */}
      <ModalInfo
        isOpen={showStyleInfo}
        onClose={() => setShowStyleInfo(false)}
        title="Panduan Design Style"
      >
        <div className="space-y-4">
            <div>
                <h4 className="font-bold flex items-center gap-2">🍃 Minimalist</h4>
                <p>Fokus mutlak pada konten. Menghilangkan elemen dekoratif seperti bayangan (shadows) yang berlebihan. Menggunakan garis border tipis dan tipografi yang bersih. Memberikan kesan clean, profesional, dan ringan. Cocok untuk fase prototyping.</p>
            </div>
        </div>
      </ModalInfo>

      {/* 3. Atomic Design Info Modal */}
      <ModalInfo
        isOpen={showAtomicInfo}
        onClose={() => setShowAtomicInfo(false)}
        title="Apa itu Atomic Design?"
      >
        <div className="space-y-4">
            <p><strong>Atomic Design</strong> adalah metodologi yang diciptakan oleh Brad Frost untuk membangun sistem desain antarmuka secara hierarkis, mulai dari elemen terkecil hingga membentuk halaman penuh. Ada 5 tingkatan utama:</p>
            <ul className="space-y-3">
                <li className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <strong className="text-purple-500">1. Atoms (Atom)</strong><br/>
                    Blok bangunan paling dasar. Contoh: Tombol tunggal (Button), Label, Input Text, Icon.
                </li>
                <li className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <strong className="text-blue-500">2. Molecules (Molekul)</strong><br/>
                    Gabungan beberapa atom yang membentuk satu fungsi sederhana. Contoh: Form Pencarian (Input + Button), Grup Tombol, Badge dengan Icon.
                </li>
                <li className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <strong className="text-green-500">3. Organisms (Organisme)</strong><br/>
                    Gabungan molekul dan atom yang membentuk bagian UI mandiri dan kompleks. Contoh: Navbar, Sidebar, Footer, Daftar Produk (Product Grid).
                </li>
                <li className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <strong className="text-orange-500">4. Templates (Templat)</strong><br/>
                    Kerangka halaman yang mengatur posisi letak organisme. Belum berisi data nyata (menggunakan placeholder/Lorem Ipsum).
                </li>
                <li className={`p-3 rounded-lg border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <strong className="text-red-500">5. Pages (Halaman)</strong><br/>
                    Instansi spesifik dari Template yang sudah diisi dengan data, gambar, dan konteks dunia nyata.
                </li>
            </ul>
        </div>
      </ModalInfo>



      {/* 4. Preview Prompt Modal */}
      <ModalInfo
        isOpen={showPromptPreview}
        onClose={() => setShowPromptPreview(false)}
        title="🔍 Preview Final Prompt"
      >
        <div className="space-y-4">
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Ini adalah prompt akhir (Super Prompt) yang akan dikirimkan ke model AI di balik layar.
            </p>
            <div className={`p-4 rounded-lg font-mono text-sm whitespace-pre-wrap border ${isDarkMode ? 'bg-gray-900 border-gray-700 text-green-400' : 'bg-gray-50 border-gray-200 text-green-700'}`}>
                {getCombinedPrompt()}
            </div>
            <div className="flex justify-end gap-2 mt-4">
                <button 
                  onClick={() => {
                      navigator.clipboard.writeText(getCombinedPrompt());
                      alert("Prompt berhasil disalin!");
                  }}
                  className={`px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
                      isDarkMode ? 'border-gray-600 text-gray-300 hover:bg-gray-700' : 'border-gray-300 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  📋 Copy
                </button>
                <button 
                  onClick={() => {
                      setShowPromptPreview(false);
                        handleGenerate();
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow-sm flex items-center gap-2"
                  disabled={loading}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813a3.75 3.75 0 002.576-2.576l.813-2.846A.75.75 0 019 4.5z" clipRule="evenodd" />
                  </svg>
                  Generate Langsung
                </button>
            </div>
        </div>
      </ModalInfo>
    </div>
  );
}