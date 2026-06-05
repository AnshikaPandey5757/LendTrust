import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db } from './db.js';
import { analyzeItemCondition, recommendPricing, arbitrateDispute } from './gemini.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // Allow image uploads in JSON

// Helper to recalculate trust score
function recalculateTrustScore(user) {
  let score = 50; // Base score

  if (user.verification.phone.verified) score += 10;
  if (user.verification.email.verified) score += 5;
  if (user.verification.govId.verified) score += 20;
  if (user.verification.selfie.verified) score += 10;
  if (user.verification.college.verified) score += 15;

  // Plus dynamic actions (e.g. successful rentals, reviews)
  // Let's check completed transactions vs disputes
  const allTxs = db.getTransactions();
  const userCompletedTxs = allTxs.filter(t => 
    (t.borrowerId === user.id || t.lenderId === user.id) && 
    t.status === "Completed"
  );
  score += Math.min(20, userCompletedTxs.length * 5); // up to +20 points

  const userDisputes = db.getDisputes().filter(d => 
    (d.borrowerId === user.id || d.lenderId === user.id) && 
    d.status === "Unresolved"
  );
  score -= userDisputes.length * 15; // penalty for unresolved disputes

  // Bound between 10 and 100
  return Math.max(10, Math.min(100, score));
}

// Global logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- USERS ---
app.get('/api/users', (req, res) => {
  res.json(db.getUsers());
});

app.get('/api/users/:id', (req, res) => {
  const user = db.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

// Submit identity verification details (OTP, GovID, Selfie, College ID)
app.post('/api/users/:id/verify', (req, res) => {
  const user = db.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: "User not found" });

  const { type, data } = req.body;
  const updates = { ...user.verification };
  const history = [...(user.verificationHistory || [])];
  let pointsAdded = 0;
  let actionText = "";

  const nowString = new Date().toISOString().split('T')[0];

  if (type === 'phone') {
    updates.phone = { verified: true, date: nowString };
    pointsAdded = 10;
    actionText = "Phone OTP Completed";
  } else if (type === 'email') {
    updates.email = { verified: true, date: nowString };
    pointsAdded = 5;
    actionText = "Email Verified";
  } else if (type === 'govId') {
    updates.govId = { verified: true, type: data.govIdType || "Aadhaar Card", date: nowString };
    pointsAdded = 30;
    actionText = `${updates.govId.type} Verified`;
  } else if (type === 'selfie') {
    updates.selfie = { verified: true, date: nowString };
    pointsAdded = 20;
    actionText = "Webcam Selfie Matching Completed";
  } else if (type === 'college') {
    updates.college = { verified: true, collegeName: data.collegeName, rollNo: data.rollNo, date: nowString };
    pointsAdded = 30;
    actionText = `${data.collegeName} Verification Approved`;
  } else {
    return res.status(400).json({ error: "Invalid verification type" });
  }

  // Prevent duplicate history entries for same action type
  const alreadyVerified = user.verificationHistory.some(h => h.action.includes(actionText.split(' ')[0]));
  if (!alreadyVerified) {
    history.push({
      action: actionText,
      points: pointsAdded,
      date: nowString
    });
    user.points = (user.points || 0) + pointsAdded;
  }

  user.verification = updates;
  user.verificationHistory = history;
  user.trustScore = recalculateTrustScore(user);

  db.updateUser(user.id, user);

  // Send system notification
  db.addNotification({
    id: "notif_" + Date.now(),
    userId: user.id,
    title: "Verification Updated",
    description: `Successfully completed: ${actionText}. Your Trust Score is now ${user.trustScore}/100.`,
    type: "success",
    read: false,
    timestamp: new Date().toISOString()
  });

  res.json(user);
});

// --- ITEMS ---
app.get('/api/items', (req, res) => {
  let items = db.getItems();
  const { category, search, ownerId } = req.query;

  if (category && category !== 'All') {
    items = items.filter(i => i.category.toLowerCase() === category.toLowerCase());
  }
  if (ownerId) {
    items = items.filter(i => i.ownerId === ownerId);
  }
  if (search) {
    const q = search.toLowerCase();
    items = items.filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.description.toLowerCase().includes(q) ||
      i.tags.some(t => t.toLowerCase().includes(q))
    );
  }

  res.json(items);
});

app.get('/api/items/:id', (req, res) => {
  const item = db.getItemById(req.params.id);
  if (!item) return res.status(404).json({ error: "Item not found" });
  res.json(item);
});

app.post('/api/items', (req, res) => {
  const { title, description, category, ownerId, rentalFee, deposit, replacementValue, radius, location, image, tags } = req.body;
  const owner = db.getUserById(ownerId);
  
  if (!owner) return res.status(400).json({ error: "Owner user not found" });

  const newItem = {
    id: "item_" + Date.now(),
    title,
    description,
    category,
    ownerId,
    ownerName: owner.name,
    ownerTrust: owner.trustScore,
    rentalFee: Number(rentalFee),
    deposit: Number(deposit),
    replacementValue: Number(replacementValue || deposit * 5),
    radius: Number(radius || 3),
    availability: "Available",
    location: location || owner.location || "Powai, Mumbai",
    coordinates: owner.coordinates || { lat: 19.13, lng: 72.91 },
    image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
    tags: tags || [],
    conditionReport: {
      overallScore: 10,
      defects: [],
      serialNumber: "SN-" + Math.floor(100000 + Math.random() * 900000),
      createdAt: new Date().toISOString().split('T')[0]
    }
  };

  db.addItem(newItem);
  
  // Award reward points for listing item
  owner.points = (owner.points || 0) + 15;
  owner.verificationHistory.push({
    action: `Listed "${title}" for lending`,
    points: 15,
    date: new Date().toISOString().split('T')[0]
  });
  db.updateUser(owner.id, owner);

  res.status(201).json(newItem);
});

// AI Pricing Advisor Endpoint
app.post('/api/items/suggest-price', async (req, res) => {
  const { title, description, category } = req.body;
  if (!title || !category) {
    return res.status(400).json({ error: "title and category are required" });
  }
  try {
    const advice = await recommendPricing(title, description || "", category);
    res.json(advice);
  } catch (err) {
    res.status(500).json({ error: "Pricing suggestion failed: " + err.message });
  }
});

// --- AI CONDITION SCANNER ---
app.post('/api/verify-condition', async (req, res) => {
  const { itemName, stage, imageBase64, simulateDamage } = req.body;
  if (!itemName || !stage) {
    return res.status(400).json({ error: "itemName and stage are required" });
  }

  try {
    const report = await analyzeItemCondition(itemName, stage, imageBase64, simulateDamage);
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: "AI Scan failed: " + err.message });
  }
});

// --- TRANSACTIONS ---
app.get('/api/transactions', (req, res) => {
  res.json(db.getTransactions());
});

app.post('/api/transactions', (req, res) => {
  const { itemId, borrowerId, days, preReport, signatureUrl } = req.body;
  
  const item = db.getItemById(itemId);
  if (!item) return res.status(404).json({ error: "Item not found" });
  if (item.availability !== "Available") return res.status(400).json({ error: "Item is already rented" });

  const borrower = db.getUserById(borrowerId);
  if (!borrower) return res.status(404).json({ error: "Borrower not found" });

  const lender = db.getUserById(item.ownerId);

  const rentalFeeTotal = item.rentalFee * days;
  const deposit = item.deposit;
  const totalPrice = rentalFeeTotal + deposit;

  const now = new Date();
  const end = new Date();
  end.setDate(now.getDate() + Number(days));

  const newTx = {
    id: "tx_" + Date.now(),
    itemId: item.id,
    itemTitle: item.title,
    lenderId: item.ownerId,
    lenderName: item.ownerName,
    borrowerId: borrower.id,
    borrowerName: borrower.name,
    rentalFee: item.rentalFee,
    deposit: item.deposit,
    days: Number(days),
    totalPrice: totalPrice,
    status: "Active", // Instantly active for demo flow
    rentalStartDate: now.toISOString().split('T')[0],
    rentalEndDate: end.toISOString().split('T')[0],
    escrowStatus: "Held",
    lendingAgreementHash: "0x" + Math.random().toString(16).substring(2, 10) + Math.random().toString(16).substring(2, 10),
    signatureUrl: signatureUrl || "",
    preReport: preReport || item.conditionReport,
    postReport: null,
    disputed: false
  };

  // Mark item unavailable
  db.updateItem(item.id, { availability: "Rented" });
  db.addTransaction(newTx);

  // Send notification to lender
  db.addNotification({
    id: "notif_" + Date.now() + "_lender",
    userId: item.ownerId,
    title: "Item Borrowed!",
    description: `${borrower.name} has signed the agreement and locked $${deposit} deposit in Escrow for your "${item.title}".`,
    type: "info",
    read: false,
    timestamp: new Date().toISOString()
  });

  // Send notification to borrower
  db.addNotification({
    id: "notif_" + Date.now() + "_borrower",
    userId: borrower.id,
    title: "Escrow Locked",
    description: `Rent payment processed. $${deposit} deposit held securely in Escrow for "${item.title}".`,
    type: "success",
    read: false,
    timestamp: new Date().toISOString()
  });

  res.status(201).json(newTx);
});

// Complete Rental (Return Item & Run Post-Check)
app.post('/api/transactions/:id/return', (req, res) => {
  const tx = db.getTransactionById(req.params.id);
  if (!tx) return res.status(404).json({ error: "Transaction not found" });

  const { postReport } = req.body;
  if (!postReport) return res.status(400).json({ error: "postReport is required" });

  tx.postReport = postReport;

  // Check if there is new damage (score drop or flagged defects)
  const isDamaged = postReport.overallScore < (tx.preReport.overallScore - 1) || 
                    (postReport.defects && postReport.defects.length > (tx.preReport.defects || []).length);

  if (isDamaged) {
    // Flag transaction for dispute
    tx.status = "Disputed";
    tx.disputed = true;
    tx.escrowStatus = "Disputed";
    db.updateTransaction(tx.id, tx);

    // Create a new Dispute record
    const disputeId = "dispute_" + Date.now();
    const newDispute = {
      id: disputeId,
      transactionId: tx.id,
      itemId: tx.itemId,
      itemTitle: tx.itemTitle,
      lenderId: tx.lenderId,
      lenderName: tx.lenderName,
      borrowerId: tx.borrowerId,
      borrowerName: tx.borrowerName,
      deposit: tx.deposit,
      preReport: tx.preReport,
      postReport: postReport,
      status: "Unresolved",
      claimedDamageCost: Math.floor(tx.deposit * 0.6), // Suggest 60% deduction by default
      description: `AI Condition Check flagged post-rental damage. Pre Score: ${tx.preReport.overallScore}/10. Post Score: ${postReport.overallScore}/10. Detected: ${postReport.defects.map(d => d.description).join(', ')}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    db.addDispute(newDispute);

    // Notifications
    db.addNotification({
      id: "notif_" + Date.now() + "_disp_lender",
      userId: tx.lenderId,
      title: "Dispute Opened: Item Damaged",
      description: `AI scanner flagged damage on "${tx.itemTitle}". Escrow deposit held. Review in Dispute Center.`,
      type: "danger",
      read: false,
      timestamp: new Date().toISOString()
    });

    db.addNotification({
      id: "notif_" + Date.now() + "_disp_borrower",
      userId: tx.borrowerId,
      title: "Deposit Held: Damage Detected",
      description: `AI scanner flagged a return discrepancy on "${tx.itemTitle}". Deposit locked pending dispute review.`,
      type: "danger",
      read: false,
      timestamp: new Date().toISOString()
    });

    // Update user trust score immediately (penalizes active dispute)
    const borrower = db.getUserById(tx.borrowerId);
    borrower.trustScore = recalculateTrustScore(borrower);
    db.updateUser(borrower.id, borrower);

    res.json({ status: "Disputed", transaction: tx, dispute: newDispute });
  } else {
    // Normal return - release money
    tx.status = "Completed";
    tx.escrowStatus = "Refunded";
    db.updateTransaction(tx.id, tx);

    // Free the item
    db.updateItem(tx.itemId, { availability: "Available" });

    // Reward points for borrower for returning clean & on time
    const borrower = db.getUserById(tx.borrowerId);
    borrower.points = (borrower.points || 0) + 20;
    borrower.verificationHistory.push({
      action: `Returned "${tx.itemTitle}" in perfect condition`,
      points: 20,
      date: new Date().toISOString().split('T')[0]
    });
    borrower.trustScore = recalculateTrustScore(borrower);
    db.updateUser(borrower.id, borrower);

    // Reward points for lender
    const lender = db.getUserById(tx.lenderId);
    lender.points = (lender.points || 0) + 10;
    lender.verificationHistory.push({
      action: `Lent "${tx.itemTitle}" successfully`,
      points: 10,
      date: new Date().toISOString().split('T')[0]
    });
    lender.trustScore = recalculateTrustScore(lender);
    db.updateUser(lender.id, lender);

    db.addNotification({
      id: "notif_" + Date.now() + "_ret_lender",
      userId: tx.lenderId,
      title: "Rental Completed",
      description: `"${tx.itemTitle}" has been returned in excellent condition. Fee payout transferred to your account.`,
      type: "success",
      read: false,
      timestamp: new Date().toISOString()
    });

    db.addNotification({
      id: "notif_" + Date.now() + "_ret_borrower",
      userId: tx.borrowerId,
      title: "Deposit Refunded",
      description: `Thank you for taking care of the item! Your security deposit of $${tx.deposit} is fully refunded.`,
      type: "success",
      read: false,
      timestamp: new Date().toISOString()
    });

    res.json({ status: "Completed", transaction: tx });
  }
});

// --- DISPUTES ---
app.get('/api/disputes', (req, res) => {
  res.json(db.getDisputes());
});

app.post('/api/disputes/:id/resolve', (req, res) => {
  const dispute = db.getDisputeById(req.params.id);
  if (!dispute) return res.status(404).json({ error: "Dispute not found" });

  const { refundAmountToBorrower, payoutAmountToLender, resolutionReason } = req.body;
  
  dispute.status = "Resolved";
  dispute.resolution = {
    refundAmountToBorrower: Number(refundAmountToBorrower),
    payoutAmountToLender: Number(payoutAmountToLender),
    reason: resolutionReason || "Mutual agreement or moderator verdict",
    resolvedAt: new Date().toISOString().split('T')[0]
  };
  db.updateDispute(dispute.id, dispute);

  // Update original transaction
  const tx = db.getTransactionById(dispute.transactionId);
  if (tx) {
    tx.status = "Completed";
    tx.escrowStatus = refundAmountToBorrower > 0 ? "Partially Refunded" : "Deducted";
    db.updateTransaction(tx.id, tx);

    // Free the item
    db.updateItem(tx.itemId, { availability: "Available" });

    // Recalculate users trust scores (removes unresolved dispute penalty)
    const borrower = db.getUserById(tx.borrowerId);
    borrower.trustScore = recalculateTrustScore(borrower);
    db.updateUser(borrower.id, borrower);

    const lender = db.getUserById(tx.lenderId);
    lender.trustScore = recalculateTrustScore(lender);
    db.updateUser(lender.id, lender);

    // Notifications
    db.addNotification({
      id: "notif_" + Date.now() + "_dispres_lender",
      userId: tx.lenderId,
      title: "Dispute Resolved",
      description: `Dispute on "${tx.itemTitle}" resolved. Payout: $${payoutAmountToLender}. Reason: ${resolutionReason}`,
      type: "info",
      read: false,
      timestamp: new Date().toISOString()
    });

    db.addNotification({
      id: "notif_" + Date.now() + "_dispres_borrower",
      userId: tx.borrowerId,
      title: "Dispute Resolved",
      description: `Dispute on "${tx.itemTitle}" resolved. Refund: $${refundAmountToBorrower}. Reason: ${resolutionReason}`,
      type: "info",
      read: false,
      timestamp: new Date().toISOString()
    });
  }

  res.json(dispute);
});

// AI Dispute Arbitrator Endpoint
app.post('/api/disputes/:id/arbitrate', async (req, res) => {
  const dispute = db.getDisputeById(req.params.id);
  if (!dispute) return res.status(404).json({ error: "Dispute not found" });

  try {
    const verdict = await arbitrateDispute(dispute.preReport, dispute.postReport, dispute.deposit);
    res.json(verdict);
  } catch (err) {
    res.status(500).json({ error: "Dispute arbitration failed: " + err.message });
  }
});

// --- CHATS ---
app.get('/api/chats', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId query parameter is required" });
  res.json(db.getChatsForUser(userId));
});

app.post('/api/chats/:chatId/messages', (req, res) => {
  const { senderId, text } = req.body;
  if (!senderId || !text) return res.status(400).json({ error: "senderId and text are required" });

  const message = {
    senderId,
    text,
    timestamp: new Date().toISOString()
  };

  const updatedChat = db.addChatMessage(req.params.chatId, message);
  res.status(201).json(updatedChat);
});

// --- NOTIFICATIONS ---
app.get('/api/notifications', (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: "userId query parameter is required" });
  res.json(db.getNotifications(userId));
});

app.post('/api/notifications/read', (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  db.markNotificationsAsRead(userId);
  res.json({ success: true });
});

// Only start HTTP server when running locally (not on Vercel serverless)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Preloaded SQLite-like JSON DB active.`);
  });
}

export default app;
