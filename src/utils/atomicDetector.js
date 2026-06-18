export const getAtomicDetails = (code) => {
  if (!code) return { type: null, reason: 'Kode kosong.' };

  // 1. Explicit AI tag
  const match = code.match(/<!--\s*Type:\s*(\w+)\s*-->/i);
  if (match?.[1]) {
    return { 
      type: match[1].toUpperCase(), 
      reason: `Ditemukan tag komentar AI eksplisit: <!-- Type: ${match[1]} -->` 
    };
  }

  const lowerCode = code.toLowerCase();

  // --- Content Analysis ---
  const hasLorem = lowerCode.includes('lorem ipsum') || lowerCode.includes('dolor sit amet');
  const hasPlaceholderImg = lowerCode.includes('placehold.co') || lowerCode.includes('via.placeholder') || lowerCode.includes('src=""') || lowerCode.includes('src="#"');
  const hasDummyData = hasLorem || hasPlaceholderImg;

  // --- Structural Analysis ---
  const hasHeader  = lowerCode.includes('<header');
  const hasNav     = lowerCode.includes('<nav');
  const hasMain    = lowerCode.includes('<main');
  const hasFooter  = lowerCode.includes('<footer');
  const hasAside   = lowerCode.includes('<aside');
  const hasGlobalLayoutWrapper = lowerCode.includes('min-h-screen') && 
                                 (lowerCode.includes('flex-col') || lowerCode.includes('grid'));
  const isCompleteHTMLDocument = lowerCode.includes('<html') || lowerCode.includes('<!doctype');
  const layoutElementsCount = [hasHeader, hasNav, hasMain, hasFooter, hasAside].filter(Boolean).length;
  // A Navbar usually has both <header> and <nav>. This shouldn't be counted as a full layout unless there's a <main> or 3+ elements.
  const isLayoutStructure = (layoutElementsCount >= 3) || 
                            (layoutElementsCount === 2 && !((hasHeader && hasNav) || (hasAside && hasNav) || (hasFooter && hasNav) || (hasFooter && !hasMain))) ||
                            hasGlobalLayoutWrapper || 
                            isCompleteHTMLDocument;

  // 2. PAGE / TEMPLATE
  if (isLayoutStructure) {
    if (hasDummyData) return { 
      type: "TEMPLATE", 
      reason: "Memiliki struktur layout luas (header/footer/main) dan menggunakan data dummy/placeholder." 
    };
    return { 
      type: "PAGE", 
      reason: "Memiliki struktur layout lengkap tanpa data dummy (merepresentasikan halaman utuh)." 
    };
  }

  // 3. LOGIN PAGE (sebelum Organism agar tidak salah ke isComplexForm)
  const isLoginPage = 
    (lowerCode.includes('login') || lowerCode.includes('sign in') || 
     lowerCode.includes('masuk') || lowerCode.includes('sign-in')) &&
    lowerCode.includes('<form') && lowerCode.includes('password') &&
    hasGlobalLayoutWrapper;

  if (isLoginPage) return {
    type: "PAGE",
    reason: "Halaman Login/Sign In lengkap dengan form autentikasi dan layout halaman penuh."
  };

  // 4. MODAL (sebelum Organism agar tidak terlewat)
  const isModal = lowerCode.includes('role="dialog"') || 
                  lowerCode.includes('aria-modal="true"') || 
                  (lowerCode.includes('fixed') && lowerCode.includes('inset-0'));

  if (isModal) return { 
    type: "ORGANISM", 
    reason: "Modal/Dialog dikategorikan sebagai Organism karena merupakan komponen kompleks yang berdiri sendiri dengan overlay dan konten terstruktur." 
  };

  // 5. BREADCRUMB → MOLECULE
  const isBreadcrumb = lowerCode.includes('aria-label="breadcrumb"') || 
                       (lowerCode.includes('<ol') && lowerCode.includes('<li') && lowerCode.includes('<nav'));
  if (isBreadcrumb) return { 
    type: "MOLECULE", 
    reason: "Breadcrumb dikategorikan sebagai Molecule karena merupakan gabungan dari link teks (Atom) dalam satu navigasi." 
  };

  // 6. ATOM — Single Image
  const isSingleImage = (lowerCode.match(/<img/g) || []).length === 1 && 
                        !lowerCode.includes('<p') && 
                        !lowerCode.includes('<h3') && !lowerCode.includes('<h4') &&
                        (lowerCode.match(/<div/g) || []).length <= 1;
  if (isSingleImage) return { 
    type: "ATOM", 
    reason: "Hanya terdiri dari satu elemen gambar (img) tunggal tanpa elemen pendukung." 
  };

  // 7. ATOM — Simple Loader (sebelum Molecule agar tidak salah)
  const isSimpleLoader = 
    (lowerCode.includes('animate-spin') || lowerCode.includes('loader')) && 
    (lowerCode.match(/<div/g) || []).length <= 2 &&
    !lowerCode.includes('<p') && !lowerCode.includes('<button') &&
    !lowerCode.includes('<h1') && !lowerCode.includes('<h2');
  if (isSimpleLoader) return { 
    type: "ATOM", 
    reason: "Hanya berupa satu elemen indikator loading (spinner) tunggal." 
  };

  // 8. ATOM — Divider, Tooltip, Progress Bar
  const isDivider = (lowerCode.match(/<hr/g) || []).length >= 1 && 
                    (lowerCode.match(/<div/g) || []).length <= 1;
  if (isDivider) return { type: "ATOM", reason: "Elemen pemisah (Divider/HR) tunggal." };

  const isTooltip = lowerCode.includes('role="tooltip"') && 
                    (lowerCode.match(/<div/g) || []).length <= 2;
  if (isTooltip) return { type: "ATOM", reason: "Elemen Tooltip tunggal." };

  const isProgressBarAtom = lowerCode.includes('role="progressbar"') && 
                             !lowerCode.includes('<p') && !lowerCode.includes('<label');
  if (isProgressBarAtom) return { type: "ATOM", reason: "Elemen Progress Bar tunggal tanpa label pendukung." };

  // 9. ORGANISM
  const isSidebar = hasAside || 
                    (lowerCode.includes('h-screen') && 
                     (lowerCode.includes('w-64') || lowerCode.includes('w-72') || lowerCode.includes('w-80')));
  const isSection = lowerCode.match(/<!--\s*(hero|features|pricing|testimonials|stats|faq|contact|footer|header)\s*-->/i);
  const isComplexForm = (lowerCode.includes('<form') || 
                         (lowerCode.match(/<input/g) || []).length >= 2) && 
                        (lowerCode.includes('<h1') || lowerCode.includes('<h2') || 
                         lowerCode.includes('<h3') || lowerCode.includes('<button'));
  const isTable = lowerCode.includes('<table');
  const isSingleComponent = 
    (lowerCode.match(/<(button|input|textarea|select|a)\b/g) || []).length === 1 &&
    !lowerCode.includes('<section') && !lowerCode.includes('<nav') &&
    !lowerCode.includes('<header') && !lowerCode.includes('<footer');

  if (!isSingleComponent && (
    hasNav || hasHeader || hasFooter || 
    lowerCode.includes('<section') || 
    lowerCode.match(/<div[^>]*grid-cols-\d/) ||
    isSidebar || isSection || isComplexForm || isTable
  )) {
    return { 
      type: "ORGANISM", 
      reason: "Terdiri dari kumpulan Molecule yang membentuk satu komponen fungsional besar (section, form kompleks, tabel, sidebar, atau grid)." 
    };
  }

  // 10. MOLECULE
  const hasImage   = lowerCode.includes('<img');
  const hasHeading = /<h[1-6]/.test(lowerCode);
  const hasIcon    = lowerCode.includes('<svg') || lowerCode.includes('<i ');
  const isCardStyle = lowerCode.match(/class="[^"]*card[^"]*"/) || 
                      (lowerCode.includes('rounded') && (lowerCode.includes('shadow') || lowerCode.includes('border')));
  const isRating   = (lowerCode.includes('rating') || lowerCode.includes('star')) && lowerCode.includes('<svg');
  const isToast    = (lowerCode.includes('toast') || lowerCode.includes('snackbar')) && 
                     lowerCode.includes('fixed') && !lowerCode.includes('inset-0');
  const isStepper  = lowerCode.includes('stepper') || 
                     (lowerCode.includes('step') && lowerCode.includes('<ol') && lowerCode.includes('<li'));

  const isMoleculeStructure = 
    lowerCode.includes('<form') ||
    (lowerCode.includes('<input') && lowerCode.includes('<label')) ||
    (lowerCode.includes('<select') && lowerCode.includes('<label')) ||
    (lowerCode.includes('<textarea') && lowerCode.includes('<label')) ||
    (lowerCode.includes('<input') && lowerCode.includes('<button')) ||
    (isCardStyle && (hasImage || hasHeading)) ||
    (hasImage && lowerCode.includes('<button') && hasHeading) ||
    (hasIcon && (lowerCode.includes('<p') || lowerCode.includes('<span')) && 
     (lowerCode.includes('bg-') || lowerCode.includes('border'))) ||
    isRating || isToast || isStepper;

  if (isMoleculeStructure) {
    return { 
      type: "MOLECULE", 
      reason: "Merupakan gabungan dari dua atau lebih Atom (input+label, icon+teks, gambar+judul, atau komponen fungsional sederhana)." 
    };
  }

  // 11. ATOM — Single element fallback
  const isComplex = hasImage || hasHeading || lowerCode.includes('<ul') || lowerCode.includes('<table');
  if (!isComplex) {
    if ((lowerCode.match(/<button/g) || []).length === 1 && !lowerCode.includes('<input'))
      return { type: "ATOM", reason: "Hanya berupa elemen dasar tunggal (satu buah button)." };
    if ((lowerCode.match(/<input/g) || []).length === 1 && !lowerCode.includes('<form'))
      return { type: "ATOM", reason: "Hanya berupa elemen dasar tunggal (satu buah input)." };
  }

  if (isCompleteHTMLDocument) 
    return { type: "PAGE", reason: "Merupakan halaman HTML utuh karena ditemukan tag <html> atau <!doctype>." };

  return { 
    type: "UNKNOWN", 
    reason: "Komponen tidak dapat dikenali secara spesifik dalam hierarki Atomic Design." 
  };
};

export const getAtomicType = (code) => {
  return getAtomicDetails(code)?.type ?? null;
};