
export type WorkProject = {
  slug: string;
  title: string;
  category: string;
  cover: string | null;
  file: string | null;
  tone: string;
  shape?: "square" | "wide" | "tall";
  gallery?: string[];
};

export const workProjects: WorkProject[] = [
  {
    slug: "brand-identity-01",
    title: "Identity Study",
    category: "Brand Identity",
    cover: null,
    file: null,
    tone: "teal",
    shape: "square",
  },
  {
    slug: "editorial-01",
    title: "Editorial Forms",
    category: "Editorial Design",
    cover: null,
    file: null,
    tone: "sand",
    shape: "tall",
  },
  {
    slug: "social-01",
    title: "Digital Stories",
    category: "Social Media",
    cover: null,
    file: null,
    tone: "pink",
    shape: "square",
  },
  {
    slug: "packaging-01",
    title: "Form & Function",
    category: "Packaging",
    cover: null,
    file: null,
    tone: "blue",
    shape: "wide",
  },
  {
    slug: "campaign-01",
    title: "The Campaign",
    category: "Advertising",
    cover: null,
    file: null,
    tone: "olive",
  },
  {
    slug: "poster-01",
    title: "Visual Impact",
    category: "Poster Design",
    cover: null,
    file: null,
    tone: "orange",
    shape: "tall",
  },
  {
    slug: "logo-01",
    title: "Symbol & Shape",
    category: "Logo Design",
    cover: null,
    file: null,
    tone: "cream",
  },
  {
    slug: "retouch-01",
    title: "Beyond Reality",
    category: "Photo Manipulation",
    cover: null,
    file: null,
    tone: "purple",
    shape: "wide",
  },
  {
    slug: "social-02",
    title: "The Visual Feed",
    category: "Social Media",
    cover: null,
    file: null,
    tone: "mint",
  },
  {
    slug: "product-01",
    title: "Product Focus",
    category: "Product Retouching",
    cover: null,
    file: null,
    tone: "red",
    shape: "tall",
  },
  {
    slug: "brand-02",
    title: "Modern Heritage",
    category: "Brand Identity",
    cover: null,
    file: null,
    tone: "blue",
  },
  {
    slug: "editorial-02",
    title: "The Printed Page",
    category: "Print Design",
    cover: null,
    file: null,
    tone: "sand",
    shape: "wide",
  },
  {
    slug: "campaign-02",
    title: "Color Theory",
    category: "Campaign Design",
    cover: null,
    file: null,
    tone: "pink",
  },
  {
    slug: "quick-guide",
    title: "Quick Guide",
    category: "Editorial & Print Design",
    cover: "/work/quick-guide-cover.png",
    file: "/work/GATH-Short.pdf",
    tone: "orange",
    shape: "tall",
    gallery: [
      "/work/quick-guide-pages/quick-guide-page-01.webp",
      "/work/quick-guide-pages/quick-guide-page-02.webp",
      "/work/quick-guide-pages/quick-guide-page-03.webp",
      "/work/quick-guide-pages/quick-guide-page-04.webp",
      "/work/quick-guide-pages/quick-guide-page-05.webp",
      "/work/quick-guide-pages/quick-guide-page-06.webp",
    ],
  },
  {
    slug: "logo-02",
    title: "Monogram",
    category: "Identity System",
    cover: null,
    file: null,
    tone: "teal",
  },
  {
    slug: "digital-01",
    title: "Digital Presence",
    category: "Digital Design",
    cover: null,
    file: null,
    tone: "purple",
    shape: "wide",
  },
  {
    slug: "social-03",
    title: "The Collection",
    category: "Social Media",
    cover: null,
    file: null,
    tone: "orange",
  },
  {
    slug: "poster-02",
    title: "Type Experiments",
    category: "Typography",
    cover: null,
    file: null,
    tone: "cream",
    shape: "tall",
  },
  {
    slug: "brand-03",
    title: "New Perspective",
    category: "Branding",
    cover: null,
    file: null,
    tone: "mint",
  },
  {
    slug: "product-02",
    title: "Still Life",
    category: "Product Design",
    cover: null,
    file: null,
    tone: "red",
    shape: "wide",
  },
  {
    slug: "social-04",
    title: "Creative Direction",
    category: "Art Direction",
    cover: null,
    file: null,
    tone: "blue",
  },
  {
    slug: "editorial-03",
    title: "The Archive",
    category: "Editorial",
    cover: null,
    file: null,
    tone: "sand",
  },
  {
    slug: "campaign-03",
    title: "New Season",
    category: "Advertising",
    cover: null,
    file: null,
    tone: "pink",
    shape: "tall",
  },
  {
    slug: "visual-01",
    title: "Designed to Connect",
    category: "Visual Design",
    cover: null,
    file: null,
    tone: "teal",
    shape: "wide",
  },
];

export function getWorkProject(slug: string) {
  return workProjects.find(
    (project) => project.slug === slug
  );
}

export function getProjectUrl(project: WorkProject) {
  return `/work/showcase?slug=${encodeURIComponent(
    project.slug
  )}`;
}
