// @ts-ignore - Vite handles image imports at runtime
// Common images for both products
import commonImage1 from "../assets/product/comanimage_for_all_producat/221029255_5265ea37-09d2-48b2-8499-dc7831de0978ss.png";
// @ts-ignore
import commonImage2 from "../assets/product/comanimage_for_all_producat/6.jpg";

// 200g product images
// @ts-ignore
import product200gMain from "../assets/product/200g/200gmain.png";
// @ts-ignore
import product200g2 from "../assets/product/200g/2.png";
// @ts-ignore
import product200g3 from "../assets/product/200g/3.png";
// @ts-ignore
import product200g4 from "../assets/product/200g/4.png";
// @ts-ignore
import product200g5 from "../assets/product/200g/5.png";

// 100g product images
// @ts-ignore
import product100g1 from "../assets/product/100g/1.png";
// @ts-ignore
import product100g2 from "../assets/product/100g/2.jpeg";
// @ts-ignore
import product100g3 from "../assets/product/100g/3.jpeg";
// @ts-ignore
import product100g4 from "../assets/product/100g/4.jpeg";
// @ts-ignore
import product100g5 from "../assets/product/100g/5.jpeg";
// @ts-ignore
import product100g6 from "../assets/product/100g/6.jpeg";
// @ts-ignore
import product100g7 from "../assets/product/100g/7.jpeg";

// @ts-ignore
import productCombo2Main from "../assets/product/combo/combo0f2.png";
// @ts-ignore
import productCombo3Main from "../assets/product/combo/comboof3.png";

export interface Product {
  id: string;
  name: string;
  // subtitle: string;
  description: string;
  fullDescription?: string;
  image: string;
  gallery?: string[];
  bgColor: string;
  amazonUrl: string;
  flipkartUrl: string;
  meeshoUrl?: string;
  highlight?: string;
  badge?: string;
  benefits?: string[];
  nutrition?: { label: string; value: string }[];
  ingredients?: string;
  weight?: string;
  storage?: string;
  tagline?: string;
  origin?: string;
}

export const products: Product[] = [
  {
    id: "roasted-makhana-200g",
    name: "Classic Makhana & Cheese Maniya Masala Makhana",
    description: "The purest form of snacking. Our Classic Makhana is slow-roasted to perfection and seasoned with just a pinch of Himalayan Pink Salt to bring out the natural nutty flavor.",
    fullDescription: "Delicious roasted makhana that's perfectly crunchy and full of flavor. A healthy snack option for any time of day. 100% Organic and handpicked premium quality. Made with care and tradition. Each batch is carefully selected, roasted to perfection, and packed with care to ensure you receive only the finest quality makhana.",
    image: product200gMain,
    gallery: [
      product200gMain,
      product200g2,
      product200g3,
      product200g4,
      product200g5,
      commonImage2,
    ],
    bgColor: "bg-[#e3cba8]/20",
    amazonUrl: "https://amzn.in/d/08kLacBV",
    flipkartUrl: "https://flipkart.com",
    meeshoUrl: "https://www.meesho.com/foxbowl-cheese-masala-makhana-lotus-pops-healthy-snacks-naturally-fat-free-quality-trust-jumbo-size-200gm/p/dzwnca?ms=2&source=Meri+Shop",
    highlight: "Premium Roasted Snacking",
    weight: "200g",
    ingredients: "100% Organic Makhana (Fox Nuts), Himalayan Pink Salt",
    storage: "Store in a cool, dry place. Keep away from direct sunlight. Once opened, consume within 30 days for best quality.",
    tagline: "हर दाने में माँ का प्यार",
    origin: "India",
    benefits: [
      "HYGIENIC - INCREASE HEALTH & STAMINA",
      "CHOLESTEROL FREE",
      "INCREASE IMMUNITY",
      "GLUTEN FREE",
      "RICH IN PROTEIN & FIBER",
      "LOW CALORIE SNACK"
    ],
    nutrition: [
      { label: "Protein", value: "14.2g per 100g" },
      { label: "Fiber", value: "8.8g per 100g" },
      { label: "Energy", value: "396 kcal per 100g" },
      { label: "Calcium", value: "58.2mg per 100g" },
      { label: "Iron", value: "1.4mg per 100g" },
      { label: "Magnesium", value: "210mg per 100g" }
    ]
  },
  {
    id: "roasted-makhana-100g",
    name: "Classic Makhana & Cheese Maniya Masala Makhana",
    description: "The purest form of snacking. Our Classic Makhana is slow-roasted to perfection and seasoned with just a pinch of Himalayan Pink Salt to bring out the natural nutty flavor.",
    fullDescription: "Delicious roasted makhana that's perfectly crunchy and full of flavor. A healthy snack option for any time of day. 100% Organic and handpicked premium quality. Made with care and tradition. Each batch is carefully selected, roasted to perfection, and packed with care to ensure you receive only the finest quality makhana.",
    image: product100g1,
    gallery: [
      product100g1,
      product100g2,
      product100g3,
      product100g4,
      product100g5,
      product100g6,
      product100g7,
    ],
    bgColor: "bg-[#e3cba8]/20",
    amazonUrl: "https://www.amazon.in/dp/B0GPX65PTT?ref=cm_sw_r_cso_cp_apan_dp_0MGJKT6X828B44Q543A8&ref_=cm_sw_r_cso_cp_apan_dp_0MGJKT6X828B44Q543A8&social_share=cm_sw_r_cso_cp_apan_dp_0MGJKT6X828B44Q543A8",
    flipkartUrl: "https://flipkart.com",
    meeshoUrl: "https://www.meesho.com/foxbowl-high-protein-rosted-makhana-100g-healthy-snack-roasted-crunchy-with-cheese-masala-pouch/p/cwvzdi?ms=2&source=Meri+Shop",
    highlight: "Healthy Organic Bites",
    weight: "100g",
    ingredients: "100% Organic Makhana (Fox Nuts), Himalayan Pink Salt",
    storage: "Store in a cool, dry place. Keep away from direct sunlight. Once opened, consume within 30 days for best quality.",
    tagline: "हर दाने में माँ का प्यार",
    origin: "India",
    benefits: [
      "HYGIENIC - INCREASE HEALTH & STAMINA",
      "CHOLESTEROL FREE",
      "INCREASE IMMUNITY",
      "GLUTEN FREE",
      "RICH IN PROTEIN & FIBER",
      "LOW CALORIE SNACK"
    ],
    nutrition: [
      { label: "Protein", value: "14.2g per 100g" },
      { label: "Fiber", value: "8.8g per 100g" },
      { label: "Energy", value: "396 kcal per 100g" },
      { label: "Calcium", value: "58.2mg per 100g" },
      { label: "Iron", value: "1.4mg per 100g" },
      { label: "Magnesium", value: "210mg per 100g" }
    ]
  },
  {
    id: "roasted-makhana-combo-2",
    name: "Classic Makhana Combo (Pack of 2)",
    description: "The purest form of snacking. Special Pack of 2 for double the crunch and health.",
    fullDescription: "Delicious roasted makhana that's perfectly crunchy and full of flavor. A healthy snack option for any time of day. 100% Organic and handpicked premium quality. Made with care and tradition.",
    image: productCombo2Main,
    gallery: [
      productCombo2Main,
      product100g1,
      product100g2,
      product100g3,
      product100g4,
      product100g5,
    ],
    bgColor: "bg-[#e3cba8]/20",
    amazonUrl: "https://amzn.in/d/0dXK7x4I",
    flipkartUrl: "https://flipkart.com",
    meeshoUrl: "https://www.meesho.com/foxbowl-cheese-makhana-100g-pack-2-crunchy-roasted-phool-makhana-healthy-weight-loss-snack-gluten-free-high-protein-fox-nuts/p/d5iy18?ms=2&source=Meri+Shop",
    highlight: "Double Delight Pack",
    badge: "Combo",
    weight: "2 x 100g",
    ingredients: "100% Organic Makhana (Fox Nuts), Himalayan Pink Salt",
    storage: "Store in a cool, dry place. Keep away from direct sunlight. Once opened, consume within 30 days for best quality.",
    tagline: "हर दाने में माँ का प्यार",
    origin: "India",
    benefits: [
      "HYGIENIC - INCREASE HEALTH & STAMINA",
      "CHOLESTEROL FREE",
      "INCREASE IMMUNITY",
      "GLUTEN FREE",
      "RICH IN PROTEIN & FIBER",
      "LOW CALORIE SNACK"
    ],
    nutrition: [
      { label: "Protein", value: "14.2g per 100g" },
      { label: "Fiber", value: "8.8g per 100g" },
      { label: "Energy", value: "396 kcal per 100g" },
      { label: "Calcium", value: "58.2mg per 100g" },
      { label: "Iron", value: "1.4mg per 100g" },
      { label: "Magnesium", value: "210mg per 100g" }
    ]
  },
  {
    id: "roasted-makhana-combo-3",
    name: "Classic Makhana Super Saver (Pack of 3)",
    description: "The purest form of snacking. Super Saver Pack of 3 for the whole family.",
    fullDescription: "Delicious roasted makhana that's perfectly crunchy and full of flavor. A healthy snack option for any time of day. 100% Organic and handpicked premium quality. Made with care and tradition.",
    image: productCombo3Main,
    gallery: [
      productCombo3Main,
      product100g1,
      product100g2,
      product100g3,
      product100g4,
      product100g5,
    ],
    bgColor: "bg-[#e3cba8]/20",
    amazonUrl: "https://amzn.in/d/05FFS38i",
    flipkartUrl: "https://flipkart.com",
    meeshoUrl: "https://www.meesho.com/cheese-makhana-pack-of-3-100g-each-with-masala-sachet-roasted-fox-nuts-healthy-snack-fresh-cheesy-flavour-weight-management-fasting-diet-daily-nutrition/p/d6ot1c?ms=2&source=Meri+Shop",
    highlight: "Super Saver Pack",
    badge: "Best Value",
    weight: "3 x 100g",
    ingredients: "100% Organic Makhana (Fox Nuts), Himalayan Pink Salt",
    storage: "Store in a cool, dry place. Keep away from direct sunlight. Once opened, consume within 30 days for best quality.",
    tagline: "हर दाने में माँ का प्यार",
    origin: "India",
    benefits: [
      "HYGIENIC - INCREASE HEALTH & STAMINA",
      "CHOLESTEROL FREE",
      "INCREASE IMMUNITY",
      "GLUTEN FREE",
      "RICH IN PROTEIN & FIBER",
      "LOW CALORIE SNACK"
    ],
    nutrition: [
      { label: "Protein", value: "14.2g per 100g" },
      { label: "Fiber", value: "8.8g per 100g" },
      { label: "Energy", value: "396 kcal per 100g" },
      { label: "Calcium", value: "58.2mg per 100g" },
      { label: "Iron", value: "1.4mg per 100g" },
      { label: "Magnesium", value: "210mg per 100g" }
    ]
  }
];
