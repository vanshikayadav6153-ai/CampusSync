// Swiggy CampusSync — Detailed Campus, Food & MCP Prototype Datasets

window.CAMPUS_DATA = {
  campuses: [
    {
      id: "iit-nit",
      name: "NIT Trichy / IIT Walled Campus (Hostel BH-3)",
      shortName: "NIT / IIT Hostel BH-3",
      gateRule: "External bikes stop at Main Gate Buffer; 1.4 km walk to hostels",
      runnerMode: "Peer Wing-Runner Relay (Inside Hostel Corridors)"
    },
    {
      id: "mega-private",
      name: "VIT Vellore / Manipal Mega Hostel Town",
      shortName: "VIT / Manipal Hostels",
      gateRule: "9:30 PM hostel block curfew; 22,000+ dense student residents",
      runnerMode: "Wing Runners + Gate Passive QR Thermal Pods"
    },
    {
      id: "urban-du",
      name: "DU North Campus / Urban College Cluster",
      shortName: "DU North Campus Quad",
      gateRule: "50-min lecture breaks; zero delivery parking inside college gates",
      runnerMode: "1:15 PM Quad-Gate Pickup (Zero Runner Fee)"
    }
  ],

  categories: [
    { id: "all", label: "All Mess Top-Ups" },
    { id: "protein", label: "High Protein (16g+)" },
    { id: "veg", label: "Pure Veg Picks" },
    { id: "instamart", label: "Instamart 10-Min" },
    { id: "midnight", label: "Midnight Study Fuel" }
  ],

  messMenus: [
    {
      id: "tue-low-protein",
      dayLabel: "Tuesday Lunch: Aloo Gobhi & Dal (Low Protein)",
      rawItems: "3 Tawa Roti, Steamed Rice, Aloo Gobhi, Yellow Dal (Watery), Onion Salad",
      proteinGrams: 11,
      targetProtein: 35,
      tasteScore: "4.1 / 10",
      gapStatus: "gap",
      gapMessage: "Protein Deficit (-24g vs 35g target). Don't skip your prepaid mess—add a ₹69–₹89 high-protein top-up to the 9:15 PM Wave!",
      recommendedIds: ["egg-bhurji", "paneer-bowl", "curd-cup"]
    },
    {
      id: "thu-bland",
      dayLabel: "Thu Dinner: Kadhi Chawal + Boiled Soya",
      rawItems: "Kadhi Pakora, Plain Rice, Boiled Soya Sabzi, 2 Roti",
      proteinGrams: 16,
      targetProtein: 30,
      tasteScore: "3.8 / 10",
      gapStatus: "gap",
      gapMessage: "High Mess-Skip Probability (Thursday). Surface ₹89–₹99 grilled tikka/paneer upgrades + chilled cold coffee.",
      recommendedIds: ["chicken-tikka-half", "paneer-bowl", "cold-coffee"]
    },
    {
      id: "sun-feast",
      dayLabel: "Sunday Special: Paneer & Curd",
      rawItems: "Paneer Butter Masala, Jeera Rice, Butter Naan, Dal Makhani, Gulab Jamun",
      proteinGrams: 27,
      targetProtein: 30,
      tasteScore: "8.7 / 10",
      gapStatus: "ok",
      gapMessage: "Balanced Mess Night (27g protein)! Save money—skip restaurant food and grab only ₹35–₹55 Instamart night-study essentials.",
      recommendedIds: ["cold-coffee", "protein-bar"]
    }
  ],

  waves: [
    { id: "w1", time: "1:15 PM", title: "Lecture-Break Wave", cutoff: "Closes in 18m", joined: 18, capacity: 25, dropZone: "Academic Quad Gate" },
    { id: "w2", time: "5:30 PM", title: "Post-Gym & Chai Wave", cutoff: "Opens at 4:15 PM", joined: 14, capacity: 22, dropZone: "Sports Complex Gate" },
    { id: "w3", time: "9:15 PM", title: "Mess-Gap Top-Up Wave", cutoff: "Closes in 24m", joined: 19, capacity: 24, dropZone: "Hostel BH-3 Lobby (Wing Runner)" },
    { id: "w4", time: "11:45 PM", title: "Midnight Study Sprint", cutoff: "Opens at 10:30 PM", joined: 23, capacity: 28, dropZone: "All Hostel Wing Lobbies" }
  ],

  coupons: [
    { code: "CampusPass", desc: "Flat ₹15 off for students", amount: 15, pct: 0, max: 15 },
    { code: "CAMPUSSYNC", desc: "15% off up to ₹20 on pooled Wave orders", pct: 0.15, max: 20 },
    { code: "MESSUP20", desc: "Flat ₹18 off on Food + Instamart combo", pct: 0.18, max: 18 },
    { code: "PROTEIN15", desc: "12% off High-Protein top-ups", pct: 0.12, max: 15 }
  ],

  skus: [
    {
      id: "egg-bhurji",
      name: "Boiled Eggs (4 pc)",
      vendor: "Campus Roll House • Food MCP",
      domain: "food",
      isVeg: false,
      dietLabel: "Egg",
      rating: "4.7",
      reviews: "1.4k",
      price: 49,
      mrp: 69,
      protein: "24g Protein",
      kcal: "340 kcal",
      prep: "12 min",
      image: "assets/egg-bhurji.jpg",
      categories: ["all", "protein", "midnight"],
      tag: "Mess-Twin Bestseller"
    },
    {
      id: "paneer-bowl",
      name: "Paneer Tikka Wrap",
      vendor: "Protein Shack • Food MCP",
      domain: "food",
      isVeg: true,
      dietLabel: "Veg",
      rating: "4.8",
      reviews: "980",
      price: 89,
      mrp: 149,
      protein: "22g Protein",
      kcal: "390 kcal",
      prep: "14 min",
      image: "assets/paneer-bowl.jpg",
      categories: ["all", "protein", "veg"],
      tag: "High-Protein Veg"
    },
    {
      id: "chicken-tikka-half",
      name: "Smoky Tandoori Chicken Tikka Box",
      vendor: "Kebab Junction • Food MCP",
      domain: "food",
      isVeg: false,
      dietLabel: "Non-Veg",
      rating: "4.6",
      reviews: "2.1k",
      price: 95,
      mrp: 165,
      protein: "24g Protein",
      kcal: "310 kcal",
      prep: "15 min",
      image: "assets/chicken-tikka.jpg",
      categories: ["all", "protein", "midnight"],
      tag: "Sub-₹99 Top Pick"
    },
    {
      id: "curd-cup",
      name: "Amul Protein Lassi",
      vendor: "Swiggy Instamart • /im MCP",
      domain: "im",
      isVeg: true,
      dietLabel: "Veg",
      rating: "4.9",
      reviews: "3.2k",
      price: 35,
      mrp: 45,
      protein: "8g Protein",
      kcal: "110 kcal",
      prep: "Wave Attached",
      image: "assets/instamart-coffee.jpg",
      categories: ["all", "veg", "instamart"],
      tag: "Instamart Mess Add-On"
    },
    {
      id: "cold-coffee",
      name: "Iced Cold Coffee + Choco Protein Bar",
      vendor: "Swiggy Instamart • /im MCP",
      domain: "im",
      isVeg: true,
      dietLabel: "Veg",
      rating: "4.8",
      reviews: "1.9k",
      price: 55,
      mrp: 80,
      protein: "120mg Caffeine",
      kcal: "190 kcal",
      prep: "Wave Attached",
      image: "assets/instamart-coffee.jpg",
      categories: ["all", "veg", "instamart", "midnight"],
      tag: "Midnight Exam Fuel"
    },
    {
      id: "protein-bar",
      name: "Roasted Chana Pack",
      vendor: "Swiggy Instamart • /im MCP",
      domain: "im",
      isVeg: true,
      dietLabel: "Veg",
      rating: "4.7",
      reviews: "840",
      price: 45,
      mrp: 60,
      protein: "10g Protein",
      kcal: "220 kcal",
      prep: "Wave Attached",
      image: "assets/instamart-coffee.jpg",
      categories: ["all", "veg", "protein", "instamart", "midnight"],
      tag: "Hostel Desk Pack"
    }
  ],

  wingRunnerOrders: [
    { code: "#WV-901", student: "Aarav S. (BH-3, R-214)", items: "Boiled Eggs + Greek Curd", otp: "4821", delivered: false },
    { code: "#WV-902", student: "Priya M. (BH-3, R-309)", items: "Paneer Tikka Wrap", otp: "7319", delivered: false },
    { code: "#WV-903", student: "Rohan K. (BH-3, R-118)", items: "Tandoori Tikka + Cold Coffee", otp: "5504", delivered: false },
    { code: "#WV-904", student: "Sneha V. (BH-3, R-402)", items: "Double Egg Bhurji + Protein Bar", otp: "9142", delivered: false }
  ],

  clubScenarios: [
    {
      id: "farewell",
      label: "Coding Club Farewell: 15 students <₹350/head",
      prompt: "Book Dineout table for 15 coding club students tonight at 8 PM near campus, strictly under ₹350/head + comedy show option",
      image: "assets/dineout-feast.jpg",
      mcpFlow: [
        { server: "https://mcp.swiggy.com/dineout", tool: "search_dineout_venues", payload: "{ guests: 15, max_budget_per_head: 350, time: '20:00', radius_km: 4 }" },
        { server: "https://mcp.swiggy.com/dineout", tool: "reserve_table_slot", payload: "{ venue: 'The Campus Bistro', party_size: 15, offer: 'Student 25% Flat Off' }" },
        { server: "https://mcp.swiggy.com/scenes", tool: "search_events", payload: "{ category: 'Comedy', date: 'tonight', group_bundle: true }" },
        { server: "https://mcp.swiggy.com/food", tool: "search_menu", payload: "{ query: 'student farewell starter wave', guests: 15 }" },
        { server: "https://mcp.swiggy.com/im", tool: "search_products", payload: "{ query: 'group beverages and essentials', qty: 15 }" }
      ],
      venueName: "The Campus Bistro • Dineout Verified",
      venueSub: "3.1 km from Main Gate • ★ 4.6 (2.4k ratings) • Instant Student Group Seating",
      slots: ["7:30 PM", "8:00 PM", "8:30 PM"],
      dealText: "Confirmed 15-seat table • Fixed ₹320/head Combo (Wood-Fired Pizza + Paneer Wraps + Peri-Peri Fries + Mocktails) • Saved ₹1,350.",
      scenesAddon: "Swiggy Scenes Bundle: 'Hostel Stand-Up Night' @ 10:00 PM (₹149/ticket group pass)",
      totalBill: 4800,
      perHead: 320,
      headcount: 15,
      gstNo: "29AABCS1429B1ZS",
      sponsorText: "Zero convenience fee • Pre-ordered starter wave lands on table at 8:02 PM"
    },
    {
      id: "hackathon",
      label: "2 AM Hackathon 60-Meal Drop",
      prompt: "Order 60 boxed Paneer & Chicken Roll combos at 2 AM for Annual Tech Fest Hackathon with college GST invoice and sponsor discount",
      image: "assets/chicken-tikka.jpg",
      mcpFlow: [
        { server: "https://mcp.swiggy.com/food", tool: "search_menu", payload: "{ query: 'Bulk Roll Combo', qty: 60, delivery_window: '02:00 AM Wave' }" },
        { server: "https://mcp.swiggy.com/im", tool: "search_products", payload: "{ query: 'Cold Coffee 60 pack', sponsor_promo: 'BRAND_WAVE_30' }" },
        { server: "https://mcp.swiggy.com/food", tool: "place_food_order", payload: "{ gst_billing: true, treasury_entity: 'TechSoc Student Council' }" }
      ],
      venueName: "Wave Kitchen Hub + Instamart Bulk Dispatch",
      venueSub: "2 Dedicated Wave Riders • 2:00 AM Lecture Hall Drop • Brand Sponsor Co-Funded",
      slots: ["1:30 AM", "2:00 AM", "2:30 AM"],
      dealText: "60 Hot Protein Combos + 60 Chilled Cold Coffees delivered directly to Hackathon Main Atrium.",
      scenesAddon: "FMCG Brand Sponsor Subsidy: -₹30/box co-funded by Beverage Partner (Saved ₹1,800 instantly!)",
      totalBill: 7500,
      perHead: 125,
      headcount: 60,
      gstNo: "29AABCS1429B1ZS (College Treasury GST Ready)",
      sponsorText: "Tax Invoice #INV-FEST-2026-884 auto-emailed for instant Student Council reimbursement"
    },
    {
      id: "postexam",
      label: "Post-Exam Squad Night (8 Friends • Dineout + Scenes)",
      prompt: "Find a chill rooftop cafe for 8 hostel friends after Friday exam under ₹280/head plus live indie gig tickets",
      image: "assets/dineout-feast.jpg",
      mcpFlow: [
        { server: "https://mcp.swiggy.com/dineout", tool: "search_dineout_venues", payload: "{ guests: 8, ambiance: 'Rooftop', max_per_head: 280 }" },
        { server: "https://mcp.swiggy.com/scenes", tool: "book_event_tickets", payload: "{ event: 'Campus Indie Acoustic Night', qty: 8 }" }
      ],
      venueName: "Terrace Brew & Bites • Dineout + Scenes",
      venueSub: "2.4 km from Gate 2 • ★ 4.5 • 30% Swiggy Student DineCash Eligible",
      slots: ["6:45 PM", "7:30 PM", "8:15 PM"],
      dealText: "8-seat Rooftop Table + Sharing Pizza & Fries Platter @ ₹260/head + Indie Gig entry pass.",
      scenesAddon: "Swiggy Scenes Pass: Front-row student zone unlocked for 'Campus Indie Acoustic Night'",
      totalBill: 2080,
      perHead: 260,
      headcount: 8,
      gstNo: "Personal UPI Auto-Split",
      sponsorText: "Instant 8-way Swiggy UPI Split link generated — zero awkward reminders"
    }
  ]
};
