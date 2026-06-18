export const ATOMIC_SCHEMA = {
  Atom: [
    { value: "Button",           label: "Button" },
    { value: "Input Field",      label: "Input Field" },
    { value: "Badge / Label",    label: "Badge / Label" },
    { value: "Avatar",           label: "Avatar" },
    { value: "Icon",             label: "Icon" },
    { value: "Image",            label: "Image" },           // ✨ baru
    { value: "Checkbox / Radio", label: "Checkbox / Radio" },
    { value: "Toggle / Switch",  label: "Toggle / Switch" },
    { value: "Spinner / Loader", label: "Spinner / Loader" },// ✨ baru
    { value: "Progress Bar",     label: "Progress Bar" },    // ✨ baru
    { value: "Divider",          label: "Divider / Separator" }, // ✨ baru
    { value: "Tooltip",          label: "Tooltip" },         // ✨ baru
    { value: "Link",             label: "Link / Anchor" },   // ✨ baru
  ],
  Molecule: [
    { value: "Form",             label: "Form" },
    { value: "Search Bar",       label: "Search Bar" },
    { value: "Card",             label: "Card" },
    { value: "Alert / Notification", label: "Alert / Notification" },
    { value: "Dropdown Menu",    label: "Dropdown Menu" },
    { value: "Breadcrumb",       label: "Breadcrumb" },
    { value: "Pagination",       label: "Pagination" },
    { value: "Tabs",             label: "Tabs" },
    { value: "Rating / Star",    label: "Rating / Star" },   // ✨ baru
    { value: "Tag / Chip Group", label: "Tag / Chip Group" },// ✨ baru
    { value: "Date Picker",      label: "Date Picker" },     // ✨ baru
    { value: "Toast / Snackbar", label: "Toast / Snackbar" },// ✨ baru
    { value: "Stepper",          label: "Stepper" },         // ✨ baru
    { value: "Avatar Group",     label: "Avatar Group" },    // ✨ baru
  ],
  Organism: [
    { value: "Navbar",           label: "Navbar / Header" },
    { value: "Sidebar",          label: "Sidebar" },
    { value: "Hero Section",     label: "Hero Section" },
    { value: "Pricing Table",    label: "Pricing Table" },
    { value: "Feature Section",  label: "Feature Section" },
    { value: "Testimonial",      label: "Testimonial" },
    { value: "Stats / Metrics",  label: "Stats / Metrics" },
    { value: "Footer",           label: "Footer" },
    { value: "Blog Post List",   label: "Blog Post List" },
    { value: "Gallery / Grid",   label: "Gallery / Grid" },
    { value: "Table Data",       label: "Table Data" },
    { value: "Modal / Dialog",   label: "Modal / Dialog" },  // 🔀 dipindah dari Molecule
    { value: "FAQ Section",      label: "FAQ Section" },     // ✨ baru
    { value: "Filter Panel",     label: "Filter Panel" },    // ✨ baru
    { value: "Timeline",         label: "Timeline" },        // ✨ baru
    { value: "Data Chart",       label: "Data Chart" },      // ✨ baru
    { value: "Comment Section",  label: "Comment Section" }, // ✨ baru
  ], 
  Template: [
    { value: "Dashboard Layout",       label: "Dashboard Layout" },
    { value: "Admin Panel Layout",     label: "Admin Panel Layout" },
    { value: "Blog Layout",            label: "Blog Layout" },
    { value: "E-Commerce Layout",      label: "E-Commerce Layout" },
    { value: "Authentication Layout",  label: "Authentication Layout" }, // ✨ baru
    { value: "Documentation Layout",   label: "Documentation Layout" },  // ✨ baru
    { value: "Marketing Layout",       label: "Marketing Layout" },      // ✨ baru
  ],
  Page: [
    { value: "Landing Page",    label: "Landing Page" },
    { value: "Profile Page",    label: "Profile Page" },
    { value: "Dashboard Page",  label: "Dashboard Page" },
    { value: "Portfolio",       label: "Portfolio" },
    { value: "Login Page",      label: "Login Page" },       // 🔀 dipindah dari Organism
    { value: "404 Error Page",  label: "404 Error Page" },   // ✨ baru
    { value: "Settings Page",   label: "Settings Page" },    // ✨ baru
    { value: "About Page",      label: "About Page" },       // ✨ baru
  ],
};

/**
 * Validates if a given component type is valid for the specified atomic level
 * according to the Atomic Design System schema.
 */
export const validateAtomicSchema = (level, componentType) => {
  const validComponents = ATOMIC_SCHEMA[level];
  if (!validComponents) {
    return { 
      isValid: false, 
      error: `Skema Invalid: Level '${level}' tidak dikenali dalam Atomic Design.` 
    };
  }

  const isValidComponent = validComponents.some(c => c.value === componentType);
  if (!isValidComponent) {
    return { 
      isValid: false, 
      error: `Skema Invalid: Komponen '${componentType}' BUKAN merupakan bagian dari level '${level}'.` 
    };
  }

  return { isValid: true, error: null };
};
