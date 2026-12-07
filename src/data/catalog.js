// Sample catalog. Images are free-to-use photos from Unsplash (unsplash.com/license).
// With VITE_OFFLINE_IMAGES=true (the self-contained preview build) they are replaced by
// original vector illustrations from ./art.js, so the site works where remote images are blocked.
import { productArt, sceneArt } from './art.js'

const OFFLINE = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_OFFLINE_IMAGES) === 'true'
const ART = {} // photo id -> data URI
export const img = (id, w = 800) => (OFFLINE && ((w >= 1200 && ART[id + '@wide']) || ART[id])) || `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const CATEGORIES = [
  { id: 'fashion', name: 'Fashion', tagline: 'Wardrobe essentials', image: 'photo-1441984904996-e0b6ba687e04' },
  { id: 'footwear', name: 'Footwear', tagline: 'Run, walk, repeat', image: 'photo-1519415943484-9fa1873496d4' },
  { id: 'electronics', name: 'Electronics', tagline: 'Sound & smart tech', image: 'photo-1505740420928-5e560c06d30e' },
  { id: 'watches', name: 'Watches', tagline: 'Timeless craft', image: 'photo-1524805444758-089113d48a6d' },
  { id: 'bags', name: 'Bags', tagline: 'Carry in style', image: 'photo-1584917865442-de89df76afd3' },
  { id: 'beauty', name: 'Beauty', tagline: 'Skin & fragrance', image: 'photo-1629198688000-71f23e745b6e' },
  { id: 'home', name: 'Home & Living', tagline: 'Spaces you love', image: 'photo-1618220179428-22790b461013' },
  { id: 'eyewear', name: 'Eyewear', tagline: 'Frames for every face', image: 'photo-1511499767150-a48a237f0083' },
]

const C = {
  black: { name: 'Black', hex: '#111111' }, white: { name: 'White', hex: '#f5f5f5' }, silver: { name: 'Silver', hex: '#c0c4cc' },
  gold: { name: 'Gold', hex: '#d4a64a' }, brown: { name: 'Cognac', hex: '#8b4a26' }, tan: { name: 'Tan', hex: '#c69c6d' },
  navy: { name: 'Navy', hex: '#1f2a44' }, red: { name: 'Ruby', hex: '#a3162b' }, grey: { name: 'Grey', hex: '#8a8d93' },
  blue: { name: 'Blue', hex: '#2b5ca8' }, pink: { name: 'Blush', hex: '#f2b8c6' }, olive: { name: 'Olive', hex: '#5b6236' },
  beige: { name: 'Beige', hex: '#e7d8bf' }, green: { name: 'Sage', hex: '#9caf88' }, orange: { name: 'Amber', hex: '#d9822b' },
}
const APPAREL = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const SHOES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11']

const SPECS = {
  fashion: { Fabric: '100% Cotton', Fit: 'Regular', Care: 'Machine wash cold', Origin: 'India' },
  footwear: { Upper: 'Engineered mesh', Sole: 'Rubber', Closure: 'Lace-up', Warranty: '6 months' },
  electronics: { Connectivity: 'Bluetooth 5.3', Battery: 'Up to 40 hours', Charging: 'USB-C fast charge', Warranty: '1 year' },
  watches: { Movement: 'Japanese quartz', Case: '42 mm stainless steel', 'Water resistance': '50 m', Warranty: '2 years' },
  bags: { Material: 'Full-grain leather', Lining: 'Cotton twill', Hardware: 'Brushed metal', Warranty: '1 year' },
  beauty: { Volume: '30 ml', 'Skin type': 'All skin types', 'Cruelty free': 'Yes', 'Shelf life': '24 months' },
  home: { Material: 'Solid wood & ceramic', Assembly: 'Not required', Care: 'Wipe with dry cloth', Warranty: '1 year' },
  eyewear: { Lens: 'Polarised, UV400', Frame: 'Acetate', 'Lens width': '52 mm', Case: 'Included' },
}

// [id, name, brand, category, price, mrp, rating, reviews, images[], colors[], sizes|null, tags[], description, specOverrides?]
const RAW = [
  ['aura-anc-headphones', 'Aura ANC Wireless Headphones', 'Sonique', 'electronics', 7999, 14999, 4.7, 2381, ['photo-1505740420928-5e560c06d30e', 'photo-1583394838336-acd977736f90', 'photo-1618366712010-f4ae9c647dcb'], ['black', 'silver'], null, ['trending', 'bestseller', 'flash'], 'Hybrid active noise cancelling, 40-hour battery and plush memory-foam cushions tuned for all-day listening.'],
  ['studio-pro-headphones', 'Studio Pro Over-Ear Headphones', 'Sonique', 'electronics', 9499, 15999, 4.6, 1204, ['photo-1505740106531-4243f3831c78', 'photo-1520170350707-b2da59970118', 'photo-1628116709703-c1c9ad550d36'], ['black'], null, ['bestseller'], 'Studio-grade 50 mm drivers with spatial audio and multipoint pairing for work and play.'],
  ['blush-on-ear', 'Blush Wireless On-Ear Headphones', 'Sonique', 'electronics', 3499, 5999, 4.4, 864, ['photo-1613040809024-b4ef7ba99bc3'], ['pink', 'white'], null, ['new', 'trending'], 'Feather-light foldable headphones with punchy bass and a 30-hour battery in a soft pastel finish.'],
  ['retro-studio-monitors', 'Retro Wired Studio Monitors', 'Sonique', 'electronics', 4299, 6499, 4.5, 512, ['photo-1484704849700-f032a568e944', 'photo-1585298723682-7115561c51b7'], ['grey', 'brown'], null, [], 'Vintage-inspired wired headphones with leather headband and detachable braided cable.', { Connectivity: '3.5 mm wired', Battery: 'Not required' }],
  ['air-lite-headphones', 'Air Lite Wireless Headphones', 'Sonique', 'electronics', 5999, 8999, 4.3, 377, ['photo-1609081219090-a6d81d3085bf', 'photo-1641048930621-ab5d225ae5b0'], ['white', 'grey'], null, ['new'], 'Clean minimalist design, adaptive EQ and an ultra-light 220 g frame for travel.'],
  ['creator-essentials-kit', 'Creator Essentials Camera Kit', 'Velora Tech', 'electronics', 18999, 26999, 4.6, 198, ['photo-1776566347746-1bb7dcaa12d3', 'photo-1771764760606-e654772df7d2'], ['black'], null, ['new', 'recommended'], 'Everything to level up your content: lens set, mini tripod, wireless mic and travel case.', { Connectivity: 'USB-C, 3.5 mm', Battery: 'Mic up to 8 hours' }],
  ['nova-book-14', 'Nova Book 14 Ultra-slim Laptop', 'Velora Tech', 'electronics', 64999, 79999, 4.5, 642, ['photo-1595303526913-c7037797ebe7', 'photo-1758640920659-0bb864175983'], ['black', 'silver'], null, ['trending', 'recommended'], '14-inch 2.8K display, 16 GB RAM, 1 TB SSD and an all-day battery in a 1.2 kg aluminium body.', { Display: '14" 2.8K 120Hz', Memory: '16 GB / 1 TB SSD', Battery: 'Up to 18 hours', Weight: '1.2 kg' }],

  ['heritage-chronograph', 'Heritage Leather Chronograph', 'Aurum & Co', 'watches', 12999, 19999, 4.8, 1532, ['photo-1524805444758-089113d48a6d', 'photo-1524592094714-0f0654e20314'], ['brown', 'black'], null, ['bestseller', 'trending'], 'A classic chronograph with sunray dial and hand-stitched Italian leather strap.'],
  ['steel-classic', 'Steel Classic Analog Watch', 'Aurum & Co', 'watches', 8999, 13999, 4.6, 922, ['photo-1620625515032-6ed0c1790c75', 'photo-1523170335258-f5ed11844a49'], ['silver'], null, ['bestseller'], 'Clean white dial, sapphire-coated crystal and a brushed steel bracelet for everyday elegance.'],
  ['noir-chronograph', 'Noir Sport Chronograph', 'Aurum & Co', 'watches', 10999, 16999, 4.5, 610, ['photo-1622434641406-a158123450f9', 'photo-1609587312208-cea54be969e7'], ['black', 'silver'], null, ['flash', 'recommended'], 'Bold black dial with luminous hands, tachymeter bezel and 100 m water resistance.', { 'Water resistance': '100 m' }],
  ['gold-diver', 'Gold Dial Diver Automatic', 'Aurum & Co', 'watches', 24999, 34999, 4.9, 284, ['photo-1767009951316-c3d2b63179ef', 'photo-1772638904164-eed7c6b1e57e'], ['gold'], null, ['new', 'trending'], 'Automatic movement with 40-hour power reserve, unidirectional bezel and sunburst gold dial.', { Movement: 'Automatic, 21 jewels', 'Water resistance': '200 m' }],
  ['grand-chrono', 'Grand Chrono Edition', 'Aurum & Co', 'watches', 29999, 42999, 4.7, 156, ['photo-1773755060442-6d128b70dd20', 'photo-1766595898967-22c61e0be796'], ['silver', 'black'], null, ['new'], 'Our flagship: triple-register chronograph, exhibition caseback and a limited-run serial number.'],

  ['ruby-leather-tote', 'Ruby Structured Leather Tote', 'Maison Velora', 'bags', 6499, 10999, 4.7, 734, ['photo-1584917865442-de89df76afd3'], ['red', 'black'], null, ['bestseller', 'trending'], 'Structured top-handle tote in pebbled leather with detachable shoulder strap.'],
  ['noir-quilted-bag', 'Noir Quilted Shoulder Bag', 'Maison Velora', 'bags', 7999, 12999, 4.8, 1108, ['photo-1614179689702-355944cd0918'], ['black'], null, ['bestseller', 'flash'], 'Diamond-quilted lambskin finish, polished chain strap and a magnetic flap closure.'],
  ['grey-buckle-satchel', 'Grey Buckle Satchel', 'Maison Velora', 'bags', 5499, 8499, 4.4, 289, ['photo-1605733513597-a8f8341084e6'], ['grey', 'tan'], null, ['new'], 'A modern satchel with twin gold buckles, roomy interior and laptop sleeve up to 13".'],
  ['cognac-sling', 'Cognac Crossbody Sling', 'Maison Velora', 'bags', 2999, 4999, 4.5, 845, ['photo-1600857062241-98e5dba7f214', 'photo-1598532163257-ae3c6b2524b6'], ['brown', 'tan'], null, ['flash', 'recommended'], 'Hands-free crossbody in vegetable-tanned leather that ages beautifully.'],
  ['heritage-handbag', 'Heritage Top-Handle Bag', 'Maison Velora', 'bags', 8499, 13499, 4.6, 402, ['photo-1590874103328-eac38a683ce7', 'photo-1774702535771-eec0c74d6cb9'], ['brown'], null, ['recommended'], 'Timeless silhouette with gold-tone hardware and three interior compartments.'],
  ['nomad-leather-backpack', 'Nomad Leather Backpack', 'Northpeak', 'bags', 5999, 8999, 4.6, 517, ['photo-1622560480605-d83c853bc5c3', 'photo-1547949003-9792a18a2601'], ['brown', 'red'], null, ['trending'], 'Hand-finished leather backpack with padded 15" laptop pocket and brass fittings.'],
  ['urban-commuter-backpack', 'Urban Commuter Backpack', 'Northpeak', 'bags', 2499, 3999, 4.4, 1320, ['photo-1553062407-98eeb64c6a62', 'photo-1581605405669-fcdf81165afa'], ['black'], null, ['bestseller'], 'Water-resistant shell, anti-theft back pocket and USB charging port for daily commutes.', { Material: 'Recycled polyester' }],
  ['trail-25-backpack', 'Trail 25L Hiking Pack', 'Northpeak', 'bags', 3499, 5499, 4.5, 388, ['photo-1509762774605-f07235a08f1f', 'photo-1622260614153-03223fb72052'], ['grey', 'olive'], null, ['new'], 'Ventilated back panel, hydration sleeve and rain cover for weekend trails.', { Material: 'Ripstop nylon', Capacity: '25 L' }],

  ['pulse-runner', 'Pulse Runner Street Sneakers', 'Strider', 'footwear', 4499, 6999, 4.6, 1876, ['photo-1595341888016-a392ef81b7de'], ['white', 'blue'], SHOES, ['trending', 'bestseller', 'flash'], 'Responsive foam midsole and a breathable knit upper for city miles.'],
  ['court-classic', 'Court Classic Low', 'Strider', 'footwear', 3299, 4999, 4.5, 1422, ['photo-1603808033192-082d6919d3e1', 'photo-1603808033176-9d134e6f2c74'], ['white', 'tan'], SHOES, ['bestseller'], 'Retro court silhouette in soft leather with a cushioned cupsole.', { Upper: 'Leather' }],
  ['heritage-oxford', 'Heritage Leather Oxfords', 'Strider', 'footwear', 5499, 7999, 4.7, 466, ['photo-1603191659812-ee978eeeef76'], ['brown'], SHOES, ['recommended'], 'Goodyear-welted oxfords in burnished calf leather, made to be resoled.', { Upper: 'Calf leather', Sole: 'Leather with rubber heel' }],
  ['cloud-white', 'Cloud White Everyday Sneakers', 'Strider', 'footwear', 2999, 4499, 4.4, 954, ['photo-1656164753657-8ff832063a71'], ['white'], SHOES, ['new', 'trending'], 'Minimal white sneakers with memory-foam insoles that go with everything.'],
  ['midnight-trainer', 'Midnight Trainer', 'Strider', 'footwear', 3799, 5999, 4.3, 312, ['photo-1668069226492-508742b03147'], ['black'], SHOES, ['new'], 'All-black trainer with grippy outsole for gym sessions and daily wear.'],
  ['azure-knit', 'Azure Knit Slip-ons', 'Strider', 'footwear', 2499, 3999, 4.2, 207, ['photo-1678192568478-9488ee55def6'], ['blue', 'navy'], SHOES, ['flash'], 'Sock-like knit slip-ons with a featherweight sole, perfect for travel.', { Closure: 'Slip-on' }],
  ['flame-high', 'Flame High-Top', 'Strider', 'footwear', 4999, 7499, 4.6, 588, ['photo-1656944227480-98180d2a5155'], ['red', 'white'], SHOES, ['trending'], 'Statement high-tops with padded collar and contrast stitching.'],

  ['essential-white-tee', 'Essential Organic Crew Tee', 'Velora Basics', 'fashion', 799, 1299, 4.5, 3204, ['photo-1581655353564-df123a1eb820', 'photo-1521572163474-6864f9cf17ab'], ['white', 'black', 'grey'], APPAREL, ['bestseller'], 'Heavyweight 220 GSM organic cotton tee with a relaxed, structured fit.'],
  ['essential-black-tee', 'Essential Black Crew Tee', 'Velora Basics', 'fashion', 799, 1299, 4.6, 2875, ['photo-1583743814966-8936f5b7be1a', 'photo-1618354691373-d851c5c3a990'], ['black'], APPAREL, ['bestseller', 'trending'], 'The everyday black tee: pre-shrunk, colour-locked and soft from the first wear.'],
  ['moto-leather-jacket', 'Moto Leather Jacket', 'Velora Studio', 'fashion', 11999, 18999, 4.8, 642, ['photo-1551028719-00167b16eac5', 'photo-1521223890158-f9f7c3d5d504'], ['black', 'brown'], APPAREL, ['trending', 'recommended'], 'Classic biker jacket in buttery lambskin with asymmetric zip and quilted lining.', { Fabric: 'Genuine lambskin leather', Care: 'Professional leather clean' }],
  ['denim-trucker', 'Washed Denim Trucker Jacket', 'Velora Studio', 'fashion', 2999, 4599, 4.5, 811, ['photo-1611312449408-fcece27cdbb7'], ['blue'], APPAREL, ['flash'], 'Mid-wash rigid denim that softens with every wear. Chest flap pockets, metal shanks.', { Fabric: '100% Cotton denim, 13 oz' }],
  ['heritage-bomber', 'Heritage Suede Bomber', 'Velora Studio', 'fashion', 6999, 9999, 4.6, 287, ['photo-1591047139829-d91aecb6caea'], ['brown', 'olive'], APPAREL, ['new'], 'Soft suede bomber with ribbed trims and a satin lining.', { Fabric: 'Suede with satin lining' }],
  ['cloud-zip-hoodie', 'Cloud Fleece Zip Hoodie', 'Velora Basics', 'fashion', 1999, 2999, 4.4, 1543, ['photo-1624548140129-74786c5f1279'], ['blue', 'grey', 'black'], APPAREL, ['trending'], 'Brushed-back fleece hoodie with a full zip, kangaroo pockets and a soft hood.', { Fabric: '80% Cotton, 20% Polyester' }],
  ['classic-trench', 'Classic Belted Trench Coat', 'Velora Studio', 'fashion', 8999, 13999, 4.7, 398, ['photo-1601762603339-fd61e28b698a'], ['grey', 'beige'], APPAREL, ['recommended'], 'A double-breasted trench in water-repellent gabardine with a tie belt.', { Fabric: 'Cotton gabardine' }],
  ['ivory-blazer', 'Ivory Tailored Blazer', 'Velora Studio', 'fashion', 5999, 8999, 4.6, 255, ['photo-1571513722275-4b41940f54b8'], ['white', 'black'], APPAREL, ['new', 'trending'], 'Sharp single-breasted blazer with soft shoulders and a relaxed modern cut.', { Fabric: 'Viscose blend', Fit: 'Relaxed' }],
  ['linen-long-sleeve', 'Linen Blend Long Sleeve', 'Velora Basics', 'fashion', 1499, 2299, 4.3, 476, ['photo-1620799140408-edc6dcb6d633'], ['white', 'beige'], APPAREL, [], 'Breathable linen-cotton long sleeve, ideal for warm days and layering.', { Fabric: '55% Linen, 45% Cotton' }],

  ['vitamin-c-serum', 'Radiance Vitamin C Serum', 'Luma', 'beauty', 899, 1499, 4.6, 4120, ['photo-1608571423902-eed4a5ad8108', 'photo-1781344116880-029945a42b75'], ['orange'], null, ['bestseller', 'trending', 'flash'], '15% Vitamin C with ferulic acid to brighten, even tone and fight dullness.'],
  ['hydra-body-lotion', 'Hydra Silk Body Lotion', 'Luma', 'beauty', 549, 799, 4.4, 1890, ['photo-1620916566398-39f1143ab7be'], ['white'], null, ['bestseller'], 'Fast-absorbing lotion with ceramides and shea for 48-hour hydration.', { Volume: '250 ml' }],
  ['citrus-glow-duo', 'Citrus Glow Duo', 'Luma', 'beauty', 1199, 1899, 4.5, 702, ['photo-1615397349754-cfa2066a298e', 'photo-1615396899839-c99c121888b0'], ['orange'], null, ['new'], 'Cleanser and toner duo powered by sweet orange extract for a fresh, bright complexion.', { Volume: '2 x 100 ml' }],
  ['night-repair-cream', 'Night Repair Cream', 'Luma', 'beauty', 1299, 1999, 4.7, 1033, ['photo-1763503834047-ac85c4105c0b', 'photo-1585945037805-5fd82c2e60b1'], ['white'], null, ['recommended'], 'Rich overnight cream with retinal and peptides to smooth and restore.', { Volume: '50 ml' }],
  ['noir-oud-parfum', 'Noir Oud Eau de Parfum', 'Maison Velora', 'beauty', 3999, 5999, 4.8, 845, ['photo-1594035910387-fea47794261f', 'photo-1585218334450-afcf929da36e'], ['black'], null, ['trending', 'flash'], 'Smoky oud, saffron and amber. A long-lasting evening signature.', { Volume: '100 ml', 'Skin type': 'Fragrance', Longevity: '10+ hours' }],
  ['crystal-bloom-parfum', 'Crystal Bloom Eau de Parfum', 'Maison Velora', 'beauty', 3499, 4999, 4.6, 612, ['photo-1615634260167-c8cdede054de', 'photo-1458538977777-0549b2370168'], ['pink'], null, ['new'], 'Pear blossom, white musk and jasmine in a clean floral bouquet.', { Volume: '75 ml', 'Skin type': 'Fragrance', Longevity: '8 hours' }],
  ['silver-mist-cologne', 'Silver Mist Cologne', 'Maison Velora', 'beauty', 2799, 3999, 4.4, 329, ['photo-1761659760494-32b921a2449f'], ['silver'], null, ['recommended'], 'Bergamot, vetiver and sea salt. Fresh, crisp and office-ready.', { Volume: '100 ml', 'Skin type': 'Fragrance', Longevity: '6 hours' }],

  ['sculpt-vase-set', 'Sculpt Ceramic Vase Set', 'Kinfolk Home', 'home', 2499, 3999, 4.6, 421, ['photo-1572048572872-2394404cf1f3'], ['white', 'black'], null, ['trending'], 'A trio of hand-thrown ceramic vases in matte glaze for modern shelves.', { Material: 'Stoneware ceramic' }],
  ['monstera-planter', 'Monstera with Ceramic Planter', 'Kinfolk Home', 'home', 1799, 2499, 4.5, 690, ['photo-1618220179428-22790b461013'], ['white'], null, ['bestseller'], 'Easy-care Monstera deliciosa delivered in a minimalist white ceramic pot.', { Material: 'Live plant, ceramic pot', Care: 'Water weekly, indirect light' }],
  ['arc-reading-lamp', 'Arc Brass Reading Lamp', 'Kinfolk Home', 'home', 3999, 5999, 4.4, 233, ['photo-1667312939978-64cf31718a6e'], ['gold', 'black'], null, ['new'], 'Warm dimmable LED lamp with a brushed brass arm and marble base.', { Material: 'Brass, marble', Bulb: 'LED 9W, dimmable' }],
  ['oak-dining-set', 'Nordic Oak Dining Set', 'Kinfolk Home', 'home', 42999, 59999, 4.7, 118, ['photo-1616486338812-3dadae4b4ace', 'photo-1616046229478-9901c5536a45'], ['tan'], null, ['recommended'], 'Round solid-oak table with four curved chairs. Seats four comfortably.', { Material: 'Solid oak', Assembly: 'Free installation' }],
  ['haven-lounge-sofa', 'Haven 3-Seater Lounge Sofa', 'Kinfolk Home', 'home', 54999, 79999, 4.8, 97, ['photo-1618221195710-dd6b41faaea6'], ['beige', 'grey'], null, ['trending', 'flash'], 'Deep-seat sofa with feather-blend cushions and performance linen upholstery.', { Material: 'Kiln-dried wood, linen blend', Assembly: 'Free installation' }],

  ['opal-classic-black', 'Opal Classic Black Sunglasses', 'Opal Optics', 'eyewear', 2499, 3999, 4.5, 1388, ['photo-1584036553516-bf83210aa16c', 'photo-1610136649349-0f646f318053'], ['black'], null, ['bestseller', 'trending'], 'Timeless square frames with polarised lenses and spring hinges.'],
  ['opal-golden-round', 'Golden Round Sunglasses', 'Opal Optics', 'eyewear', 2999, 4499, 4.6, 702, ['photo-1511499767150-a48a237f0083'], ['gold'], null, ['flash'], 'Retro round metal frames with gradient lenses.', { Frame: 'Stainless steel' }],
  ['opal-ivory-frame', 'Ivory Frame Sunglasses', 'Opal Optics', 'eyewear', 2799, 3999, 4.3, 254, ['photo-1577803645773-f96470509666', 'photo-1508296695146-257a814070b4'], ['white'], null, ['new'], 'Bold ivory acetate frames with warm brown lenses.'],
  ['opal-sunset-tint', 'Sunset Tint Sunglasses', 'Opal Optics', 'eyewear', 3299, 4999, 4.7, 189, ['photo-1764783103855-2b747b9c8417', 'photo-1785672021160-29cccd65500d'], ['orange', 'brown'], null, ['new', 'trending'], 'Orange-tinted lenses that make every day look golden hour.'],
]

// How each product is drawn in the illustrated (offline) build: [kind, options]
const ART_KIND = {
  'aura-anc-headphones': ['headphones'], 'studio-pro-headphones': ['headphones'], 'blush-on-ear': ['headphones'], 'retro-studio-monitors': ['headphones'], 'air-lite-headphones': ['headphones'],
  'creator-essentials-kit': ['camera'], 'nova-book-14': ['laptop'],
  'heritage-chronograph': ['watch', { dial: '#f3efe6', chrono: true }], 'steel-classic': ['watch', { dial: '#ffffff', bracelet: true }], 'noir-chronograph': ['watch', { dial: '#15161c', chrono: true }],
  'gold-diver': ['watch', { metal: 'gold', dial: '#c9972f' }], 'grand-chrono': ['watch', { dial: '#1f2a44', chrono: true, bracelet: true }],
  'ruby-leather-tote': ['tote'], 'noir-quilted-bag': ['quilted'], 'grey-buckle-satchel': ['satchel'], 'cognac-sling': ['sling'], 'heritage-handbag': ['satchel'],
  'nomad-leather-backpack': ['backpack'], 'urban-commuter-backpack': ['backpack'], 'trail-25-backpack': ['backpack'],
  'pulse-runner': ['sneaker', { accent: '#2b9fd8' }], 'court-classic': ['sneaker', { accent: '#8b4a26' }], 'heritage-oxford': ['oxford'], 'cloud-white': ['sneaker', { accent: '#c5c7cf' }],
  'midnight-trainer': ['sneaker', { accent: '#f45b2a' }], 'azure-knit': ['sneaker', { accent: '#ffffff' }], 'flame-high': ['sneaker', { high: true, accent: '#15161c' }],
  'essential-white-tee': ['tee'], 'essential-black-tee': ['tee'], 'moto-leather-jacket': ['jacket', { zip: true, lapel: true }], 'denim-trucker': ['jacket', { buttons: true, pockets: true }],
  'heritage-bomber': ['jacket', { zip: true, pockets: true }], 'cloud-zip-hoodie': ['jacket', { hood: true, zip: true }], 'classic-trench': ['jacket', { long: true, lapel: true, belt: true, buttons: true }],
  'ivory-blazer': ['jacket', { lapel: true, pockets: true }], 'linen-long-sleeve': ['tee', { long: true }],
  'vitamin-c-serum': ['dropper'], 'hydra-body-lotion': ['tube'], 'citrus-glow-duo': ['duo'], 'night-repair-cream': ['jar'],
  'noir-oud-parfum': ['perfume'], 'crystal-bloom-parfum': ['perfume'], 'silver-mist-cologne': ['perfume'],
  'sculpt-vase-set': ['vases'], 'monstera-planter': ['plant'], 'arc-reading-lamp': ['lamp'], 'oak-dining-set': ['dining'], 'haven-lounge-sofa': ['sofa'],
  'opal-classic-black': ['sunglasses'], 'opal-golden-round': ['sunglasses', { round: true, tint: '#5c3d1e' }], 'opal-ivory-frame': ['sunglasses', { soft: true, tint: '#6b4a2b' }], 'opal-sunset-tint': ['sunglasses', { round: true, tint: '#d9822b' }],
}
const sc = (items, o) => sceneArt(items, o)
if (OFFLINE) {
  for (const [id, , , , , , , , images, colors] of RAW) {
    const [kind, opts = {}] = ART_KIND[id]
    images.forEach((ph, k) => { ART[ph] = productArt(kind, C[colors[k % colors.length]].hex, k, opts) })
  }
  Object.assign(ART, {
    // category tiles
    'photo-1441984904996-e0b6ba687e04': productArt('jacket', '#8b4a26', 0, { zip: true, lapel: true }),
    'photo-1519415943484-9fa1873496d4': productArt('sneaker', '#f5f5f5', 2, { accent: '#f45b2a' }),
    // hero, banners, about, auth
    'photo-1483985988355-763728e1935b': sc([['quilted', '#111111', 820, 260, 1.15], ['watch', '#8b4a26', 1080, 140, 1.2, { metal: 'gold', dial: '#f3efe6' }], ['perfume', '#d4a64a', 1260, 330, 0.95]]),
    'photo-1529139574466-a303027c1d8b': sc([['jacket', '#f5f5f5', 880, 120, 1.45, { lapel: true, pockets: true }], ['tee', '#111111', 1180, 220, 1.2], ['sunglasses', '#111111', 1000, 600, 0.7]], { bg: ['#3a1410', '#ba3216'], glow: '#ffa07a' }),
    'photo-1505740420928-5e560c06d30e@wide': sc([['headphones', '#111111', 860, 150, 1.4], ['headphones', '#c0c4cc', 1180, 260, 1.05]], { bg: ['#0b0b0f', '#24262f'], glow: '#257de0' }),
    'photo-1524592094714-0f0654e20314@wide': sc([['watch', '#8b4a26', 820, 120, 1.4, { dial: '#f3efe6', chrono: true }], ['watch', '#111111', 1160, 160, 1.25, { metal: 'gold', dial: '#15161c' }]], { w: 1600, h: 800, bg: ['#0b0b0f', '#3a3d4c'], glow: '#d4a64a' }),
    'photo-1615397349754-cfa2066a298e@wide': sc([['duo', '#d9822b', 860, 140, 1.25], ['dropper', '#d9822b', 1160, 190, 1.1], ['jar', '#ffffff', 1300, 300, 0.9]], { w: 1600, h: 800, bg: ['#792518', '#f45b2a'], glow: '#ffe5d9' }),
    'photo-1760565030243-c92ed557e8da': productArt('tote', '#a3162b', 1),
    'photo-1767968037382-8eb9c564339f': sc([['jacket', '#8b4a26', 700, 120, 1.3, { zip: true, pockets: true }], ['jacket', '#2b5ca8', 960, 120, 1.3, { buttons: true, pockets: true }], ['tee', '#f5f5f5', 1220, 160, 1.2]], { bg: ['#15161c', '#484c5e'], glow: '#d4a64a' }),
  })
  ART['photo-1441984904996-e0b6ba687e04@wide'] = sc([['tote', '#a3162b', 700, 260, 1.1], ['sneaker', '#f5f5f5', 920, 380, 1, { accent: '#f45b2a' }], ['jacket', '#111111', 1160, 120, 1.3, { zip: true, lapel: true }]], { bg: ['#15161c', '#3a3d4c'] })
}

let seed = 7
const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280)

export const PRODUCTS = RAW.map(([id, name, brand, category, price, mrp, rating, reviewCount, images, colors, sizes, tags, description, specs = {}], i) => ({
  id, name, brand, category, price, mrp, rating, reviewCount, tags,
  images: images.map((p) => img(p, 900)),
  thumbs: images.map((p) => img(p, 400)),
  colors: colors.map((c) => C[c]),
  sizes: sizes || [],
  description,
  highlights: [
    `${brand} quality, backed by our 30-day easy returns`,
    'Free delivery on orders above ₹999',
    tags.includes('bestseller') ? 'Rated a best-seller by thousands of shoppers' : 'Carefully inspected before dispatch',
    'Secure packaging, ships in 24 hours',
  ],
  specs: { Brand: brand, ...SPECS[category], ...specs },
  stock: Math.floor(rnd() * 60) + (i % 7 === 0 ? 3 : 12),
  sold: Math.floor(reviewCount * (1.6 + rnd())),
  createdAt: new Date(Date.UTC(2026, 10, 30) - i * 86400000 * (tags.includes('new') ? 0.3 : 3)).toISOString(),
}))

const REVIEWERS = ['Aarav M.', 'Priya S.', 'Rohan K.', 'Ananya R.', 'Kabir J.', 'Isha P.', 'Vikram T.', 'Meera D.', 'Arjun N.', 'Sara L.', 'Neel B.', 'Diya G.']
const REVIEW_TEXT = [
  ['Absolutely worth it', 'Quality exceeded my expectations. Packaging was premium and delivery was a day early.'],
  ['Great value', 'Looks even better in person. The finish is excellent for this price point.'],
  ['Love it!', 'Using it daily for two weeks now. Comfortable, well made and gets compliments.'],
  ['Good, minor nitpick', 'Really nice overall. Wish there were more colour options, but I would buy again.'],
  ['Premium feel', 'Feels like a luxury product. Customer support helped me with sizing quickly.'],
  ['Exactly as described', 'Photos are accurate. Fast shipping and easy return policy gives confidence.'],
]
export function reviewsFor(product) {
  const n = 4 + (product.id.length % 3)
  return Array.from({ length: n }, (_, k) => {
    const [title, body] = REVIEW_TEXT[(product.id.length + k) % REVIEW_TEXT.length]
    return {
      id: `${product.id}-r${k}`,
      name: REVIEWERS[(product.id.charCodeAt(0) + k * 5) % REVIEWERS.length],
      rating: k === 3 ? 4 : product.rating >= 4.6 ? 5 : 4 + (k % 2),
      title, body, verified: k !== 2,
      date: new Date(Date.UTC(2026, 10, 28) - k * 86400000 * 9).toISOString(),
      helpful: 40 - k * 7,
    }
  })
}

export const COUPONS = [
  { code: 'WELCOME10', type: 'percent', value: 10, minOrder: 0, maxDiscount: 1000, description: '10% off your first order', active: true },
  { code: 'FLAT500', type: 'flat', value: 500, minOrder: 2999, description: '₹500 off on orders above ₹2,999', active: true },
  { code: 'FESTIVE25', type: 'percent', value: 25, minOrder: 4999, maxDiscount: 3000, description: 'Festive Season: 25% off above ₹4,999', active: true },
  { code: 'FREESHIP', type: 'shipping', value: 0, minOrder: 0, description: 'Free shipping on any order', active: true },
]

export const TESTIMONIALS = [
  { name: 'Riya Kapoor', city: 'Mumbai', text: 'The quality and packaging feel genuinely premium. My leather tote arrived in two days and looks stunning.', rating: 5 },
  { name: 'Aditya Rao', city: 'Bengaluru', text: 'The AI shopping assistant found me the perfect headphones under my budget. Checkout took less than a minute.', rating: 5 },
  { name: 'Sneha Iyer', city: 'Chennai', text: 'Love the flash deals and the spin wheel. Saved ₹1,200 on my first order and the returns were painless.', rating: 4 },
  { name: 'Karan Mehta', city: 'Delhi', text: 'Live order tracking is spot-on. The watch is even better in person. Velora is my go-to store now.', rating: 5 },
]

export const PINCODES = { '1': 2, '2': 3, '3': 4, '4': 3, '5': 4, '6': 4, '7': 5, '8': 6 }
