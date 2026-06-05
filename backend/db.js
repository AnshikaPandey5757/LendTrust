import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Vercel serverless has a read-only filesystem; use /tmp for writes
const DB_FILE = process.env.VERCEL
  ? '/tmp/db.json'
  : path.join(__dirname, 'db.json');


const INITIAL_USERS = [
  {
    id: "user_anshika",
    name: "Anshika Pandey",
    email: "anshika@cuchd.in",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Anshika",
    trustScore: 95,
    points: 350,
    role: "user",
    location: "Chandigarh University Staff Quarters, Campus",
    coordinates: { lat: 19.1350, lng: 72.9150 },
    verification: {
      phone: { verified: true, date: "2026-05-15" },
      email: { verified: true, date: "2026-05-15" },
      govId: { verified: true, type: "Aadhaar Card", date: "2026-05-16" },
      selfie: { verified: true, date: "2026-05-16" },
      college: { verified: true, collegeName: "Chandigarh University", rollNo: "22B1234", date: "2026-05-17" }
    },
    verificationHistory: [
      { action: "Phone OTP Completed", points: 10, date: "2026-05-15" },
      { action: "Email Verified", points: 5, date: "2026-05-15" },
      { action: "Aadhaar Gov ID Approved", points: 30, date: "2026-05-16" },
      { action: "Webcam Selfie Matching Completed", points: 20, date: "2026-05-16" },
      { action: "Chandigarh University Roll verification", points: 30, date: "2026-05-17" }
    ]
  },
  {
    id: "user_karan",
    name: "Karan Malhotra",
    email: "karan.malhotra@cuchd.in",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Karan",
    trustScore: 88,
    points: 120,
    role: "user",
    location: "Chandigarh University Hostel Block C, Powai",
    coordinates: { lat: 19.1315, lng: 72.9125 },
    verification: {
      phone: { verified: true, date: "2026-05-10" },
      email: { verified: true, date: "2026-05-10" },
      govId: { verified: true, type: "Driver's License", date: "2026-05-12" },
      selfie: { verified: false, date: null },
      college: { verified: true, collegeName: "Chandigarh University", rollNo: "21B3045", date: "2026-05-11" }
    },
    verificationHistory: [
      { action: "Phone OTP Completed", points: 10, date: "2026-05-10" },
      { action: "Email Verified", points: 5, date: "2026-05-10" },
      { action: "Driver's License Approved", points: 30, date: "2026-05-12" },
      { action: "Chandigarh University Roll verification", points: 30, date: "2026-05-11" }
    ]
  },
  {
    id: "user_rohan",
    name: "Rohan Sharma",
    email: "rohan.sharma@gmail.com",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rohan",
    trustScore: 76,
    points: 40,
    role: "user",
    location: "Hiranandani Gardens, Powai",
    coordinates: { lat: 19.1190, lng: 72.9080 },
    verification: {
      phone: { verified: true, date: "2026-05-20" },
      email: { verified: true, date: "2026-05-20" },
      govId: { verified: false, type: null, date: null },
      selfie: { verified: false, date: null },
      college: { verified: false, collegeName: null, rollNo: null, date: null }
    },
    verificationHistory: [
      { action: "Phone OTP Completed", points: 10, date: "2026-05-20" },
      { action: "Email Verified", points: 5, date: "2026-05-20" }
    ]
  }
];

const INITIAL_ITEMS = [
  {
    id: "item_camera",
    title: "Sony Alpha A7 III Mirrorless Camera",
    description: "Sony Alpha A7 III mirrorless full-frame camera in pristine condition. Includes FE 28-70mm kit lens, high-speed 64GB SD card, 2 batteries, charger, and a secure camera bag. Outstanding low-light performance and autofocus.",
    category: "Electronics",
    ownerId: "user_karan",
    ownerName: "Karan Malhotra",
    ownerTrust: 88,
    rentalFee: 25,
    deposit: 150,
    replacementValue: 1200,
    radius: 3,
    availability: "Available",
    location: "Chandigarh University Hostel Block C, Powai",
    coordinates: { lat: 19.1315, lng: 72.9125 },
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80",
    tags: ["camera", "dslr", "lens", "photography"],
    conditionReport: {
      overallScore: 9,
      defects: [
        { type: "scratch", location: "bottom tripod mount plate", severity: "low", description: "Minor scuffs near the screw thread from quick-release plates." }
      ],
      serialNumber: "SONY-A73-9843105",
      createdAt: "2026-05-25"
    }
  },
  {
    id: "item_projector",
    title: "Epson Home Cinema 1080p Projector",
    description: "Ultra-bright 3000 lumens Full HD projector. Perfect for backyard movie nights, presentations, or gaming on a huge scale. Built-in speakers. Comes with power cable, HDMI cord, and remote controller.",
    category: "Electronics",
    ownerId: "user_karan",
    ownerName: "Karan Malhotra",
    ownerTrust: 88,
    rentalFee: 18,
    deposit: 100,
    replacementValue: 600,
    radius: 5,
    availability: "Available",
    location: "Chandigarh University Hostel Block C, Powai",
    coordinates: { lat: 19.1315, lng: 72.9125 },
    image: "https://images.unsplash.com/photo-1535016120720-40c646be5580?auto=format&fit=crop&w=800&q=80",
    tags: ["projector", "cinema", "movie", "gaming"],
    conditionReport: {
      overallScore: 8,
      defects: [
        { type: "scratch", location: "top plastic casing", severity: "medium", description: "Thin 2-inch hairline scratch on upper shell, strictly cosmetic." }
      ],
      serialNumber: "EPSON-HC-302914",
      createdAt: "2026-05-26"
    }
  },
  {
    id: "item_vr",
    title: "Oculus Quest 2 VR Headset (128GB)",
    description: "All-in-one VR headset. Comes with left and right Touch controllers, glasses spacer, charging cable, and carrying case. Pre-loaded with Beat Saber, Superhot, and VR chat. Hand-tracking fully operational.",
    category: "Electronics",
    ownerId: "user_rohan",
    ownerName: "Rohan Sharma",
    ownerTrust: 76,
    rentalFee: 20,
    deposit: 120,
    replacementValue: 350,
    radius: 4,
    availability: "Available",
    location: "Hiranandani Gardens, Powai",
    coordinates: { lat: 19.1190, lng: 72.9080 },
    image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?auto=format&fit=crop&w=800&q=80",
    tags: ["vr", "gaming", "oculus", "headset"],
    conditionReport: {
      overallScore: 9,
      defects: [
        { type: "dent", location: "left controller ring", severity: "low", description: "Tiny scuff mark from touching a wall." }
      ],
      serialNumber: "OCULUS-Q2-881204",
      createdAt: "2026-05-28"
    }
  },
  {
    id: "item_tent",
    title: "Decathlon 3-Person Camping Tent",
    description: "Quechua 3-Person Fresh & Black waterproof camping tent. Extremely quick setup (dome structure). Blocks 99% of sunlight for comfortable daytime sleep. Includes ground pegs, guy lines, and carrying pouch.",
    category: "Household",
    ownerId: "user_karan",
    ownerName: "Karan Malhotra",
    ownerTrust: 88,
    rentalFee: 8,
    deposit: 40,
    replacementValue: 120,
    radius: 10,
    availability: "Available",
    location: "Chandigarh University Hostel Block C, Powai",
    coordinates: { lat: 19.1315, lng: 72.9125 },
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
    tags: ["camping", "tent", "trekking", "outdoor"],
    conditionReport: {
      overallScore: 8,
      defects: [
        { type: "scratch", location: "carrying bag zipper", severity: "low", description: "Zipper paint slightly worn. Smooth operation." }
      ],
      serialNumber: "DEC-Q3-74829",
      createdAt: "2026-05-24"
    }
  },
  {
    id: "item_keyboard",
    title: "Keychron K2 Mechanical Keyboard",
    description: "Keychron K2 wireless hot-swappable mechanical keyboard. 84-key layout with Gateron G Pro Brown switches. Dual mode (Bluetooth / Wired), RGB backlighting, beautiful gray keycap set. Compatible with macOS and Windows.",
    category: "Electronics",
    ownerId: "user_rohan",
    ownerName: "Rohan Sharma",
    ownerTrust: 76,
    rentalFee: 6,
    deposit: 30,
    replacementValue: 90,
    radius: 2,
    availability: "Available",
    location: "Hiranandani Gardens, Powai",
    coordinates: { lat: 19.1190, lng: 72.9080 },
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80",
    tags: ["keyboard", "keychron", "mechanical", "coding"],
    conditionReport: {
      overallScore: 10,
      defects: [],
      serialNumber: "KEYCH-K2-384910",
      createdAt: "2026-05-29"
    }
  },
  {
    id: "item_polisher",
    title: "Dual Action Orbital Car Polisher",
    description: "Professional car buffer & polisher. Dual-action random orbital motion prevents swirl marks. Variable speed controller (2000-6400 OPM). Perfect for waxing, compounding, and detailing. Comes with 3 wool and foam polishing pads.",
    category: "Household",
    ownerId: "user_anshika",
    ownerName: "Anshika Pandey",
    ownerTrust: 95,
    rentalFee: 12,
    deposit: 50,
    replacementValue: 150,
    radius: 3,
    availability: "Available",
    location: "Chandigarh University Staff Quarters, Campus",
    coordinates: { lat: 19.1350, lng: 72.9150 },
    image: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=800&q=80",
    tags: ["tools", "polisher", "car-care", "diy"],
    conditionReport: {
      overallScore: 9,
      defects: [
        { type: "scratch", location: "side handle rubber grip", severity: "low", description: "Light rubbing on rubber sleeve." }
      ],
      serialNumber: "DEWALT-DA-88401",
      createdAt: "2026-05-20"
    }
  }
];

const INITIAL_TRANSACTIONS = [
  {
    id: "tx_sample_1",
    itemId: "item_keyboard",
    itemTitle: "Keychron K2 Mechanical Keyboard",
    lenderId: "user_rohan",
    lenderName: "Rohan Sharma",
    borrowerId: "user_anshika",
    borrowerName: "Anshika Pandey",
    rentalFee: 6,
    deposit: 30,
    days: 3,
    totalPrice: 48, // (6 * 3) + 30
    status: "Completed",
    rentalStartDate: "2026-05-21",
    rentalEndDate: "2026-05-24",
    escrowStatus: "Refunded",
    lendingAgreementHash: "0x8fa40de3c1d48c8bcf840da2718cfb18029d5b",
    signatureUrl: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iNTYiPjx0ZXh0IHg9IjEwIiB5PSIzMCIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM2MzY2ZjEiPkFuc2hpa2EgUDwvdGV4dD48L3N2Zz4=",
    preReport: {
      overallScore: 10,
      defects: [],
      image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
    },
    postReport: {
      overallScore: 10,
      defects: [],
      image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?auto=format&fit=crop&w=800&q=80"
    },
    disputed: false
  }
];

const INITIAL_CHATS = [
  {
    id: "chat_anshika_karan",
    parties: ["user_anshika", "user_karan"],
    messages: [
      { senderId: "user_karan", text: "Hi Anshika, are you still interested in renting the Sony DSLR camera this weekend?", timestamp: "2026-06-03T18:30:00Z" },
      { senderId: "user_anshika", text: "Yes! I need it for a project shoot at the campus lake on Friday. Is the battery fully charged?", timestamp: "2026-06-03T18:32:00Z" },
      { senderId: "user_karan", text: "Absolutely, I have two batteries and both will be 100% charged. We can meet up near the Hostel Block C gate for exchange.", timestamp: "2026-06-03T18:35:00Z" }
    ]
  }
];

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif_1",
    userId: "user_anshika",
    title: "Verification Complete!",
    description: "Your College Verification (Chandigarh University) has been approved. +30 Trust Points added. Trust score raised to 95.",
    type: "success",
    read: false,
    timestamp: "2026-05-17T10:00:00Z"
  },
  {
    id: "notif_2",
    userId: "user_anshika",
    title: "Rental Completed Successfully",
    description: "Keychron K2 Keyboard returned. Escrow released. Your security deposit of $30 has been fully refunded.",
    type: "info",
    read: true,
    timestamp: "2026-05-24T17:15:00Z"
  }
];

const INITIAL_DISPUTES = [];

// Helper to write to JSON db
const saveDb = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error writing to DB file:", err);
  }
};

// Initialize database file
const initDb = () => {
  if (!fs.existsSync(DB_FILE)) {
    const dbData = {
      users: INITIAL_USERS,
      items: INITIAL_ITEMS,
      transactions: INITIAL_TRANSACTIONS,
      chats: INITIAL_CHATS,
      notifications: INITIAL_NOTIFICATIONS,
      disputes: INITIAL_DISPUTES
    };
    saveDb(dbData);
    console.log("Database file created and seeded successfully.");
  }
};

initDb();

const getDb = () => {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading DB file, returning empty state:", err);
    return {
      users: [],
      items: [],
      transactions: [],
      chats: [],
      notifications: [],
      disputes: []
    };
  }
};

export const db = {
  // Users
  getUsers: () => getDb().users,
  getUserById: (id) => getDb().users.find(u => u.id === id),
  updateUser: (id, updates) => {
    const state = getDb();
    const idx = state.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      state.users[idx] = { ...state.users[idx], ...updates };
      saveDb(state);
      return state.users[idx];
    }
    return null;
  },

  // Items
  getItems: () => getDb().items,
  getItemById: (id) => getDb().items.find(i => i.id === id),
  addItem: (item) => {
    const state = getDb();
    state.items.push(item);
    saveDb(state);
    return item;
  },
  updateItem: (id, updates) => {
    const state = getDb();
    const idx = state.items.findIndex(i => i.id === id);
    if (idx !== -1) {
      state.items[idx] = { ...state.items[idx], ...updates };
      saveDb(state);
      return state.items[idx];
    }
    return null;
  },

  // Transactions
  getTransactions: () => getDb().transactions,
  getTransactionById: (id) => getDb().transactions.find(t => t.id === id),
  addTransaction: (transaction) => {
    const state = getDb();
    state.transactions.push(transaction);
    saveDb(state);
    return transaction;
  },
  updateTransaction: (id, updates) => {
    const state = getDb();
    const idx = state.transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      state.transactions[idx] = { ...state.transactions[idx], ...updates };
      saveDb(state);
      return state.transactions[idx];
    }
    return null;
  },

  // Chats
  getChats: () => getDb().chats,
  getChatsForUser: (userId) => {
    return getDb().chats.filter(c => c.parties.includes(userId));
  },
  addChatMessage: (chatId, message) => {
    const state = getDb();
    const idx = state.chats.findIndex(c => c.id === chatId);
    if (idx !== -1) {
      state.chats[idx].messages.push(message);
      saveDb(state);
      return state.chats[idx];
    } else {
      // Create new chat room if matches pattern
      const parts = chatId.replace('chat_', '').split('_');
      const newChat = {
        id: chatId,
        parties: parts,
        messages: [message]
      };
      state.chats.push(newChat);
      saveDb(state);
      return newChat;
    }
  },

  // Notifications
  getNotifications: (userId) => {
    return getDb().notifications.filter(n => n.userId === userId);
  },
  addNotification: (notification) => {
    const state = getDb();
    state.notifications.push(notification);
    saveDb(state);
    return notification;
  },
  markNotificationsAsRead: (userId) => {
    const state = getDb();
    state.notifications.forEach(n => {
      if (n.userId === userId) n.read = true;
    });
    saveDb(state);
  },

  // Disputes
  getDisputes: () => getDb().disputes,
  getDisputeById: (id) => getDb().disputes.find(d => d.id === id),
  addDispute: (dispute) => {
    const state = getDb();
    state.disputes.push(dispute);
    saveDb(state);
    return dispute;
  },
  updateDispute: (id, updates) => {
    const state = getDb();
    const idx = state.disputes.findIndex(d => d.id === id);
    if (idx !== -1) {
      state.disputes[idx] = { ...state.disputes[idx], ...updates };
      saveDb(state);
      return state.disputes[idx];
    }
    return null;
  }
};
