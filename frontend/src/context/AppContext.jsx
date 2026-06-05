import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [chats, setChats] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial data
  const fetchAllData = async (selectedUserId = null) => {
    try {
      setLoading(true);
      // Fetch users
      const usersRes = await fetch('/api/users');
      const usersData = await usersRes.json();
      setUsers(usersData);

      // Determine current user (default to Anshika Pandey)
      const targetUserId = selectedUserId || currentUser?.id || "user_anshika";
      const activeUser = usersData.find(u => u.id === targetUserId) || usersData[0];
      setCurrentUser(activeUser);

      // Fetch items
      const itemsRes = await fetch('/api/items');
      const itemsData = await itemsRes.json();
      setItems(itemsData);

      // Fetch transactions
      const txsRes = await fetch('/api/transactions');
      const txsData = await txsRes.json();
      setTransactions(txsData);

      // Fetch disputes
      const dispRes = await fetch('/api/disputes');
      const dispData = await dispRes.json();
      setDisputes(dispData);

      // Fetch chats
      const chatsRes = await fetch(`/api/chats?userId=${targetUserId}`);
      const chatsData = await chatsRes.json();
      setChats(chatsData);

      // Fetch notifications
      const notifRes = await fetch(`/api/notifications?userId=${targetUserId}`);
      const notifData = await notifRes.json();
      setNotifications(notifData);
    } catch (err) {
      console.error("Error loading app data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Switch demo user
  const switchUser = async (userId) => {
    await fetchAllData(userId);
  };

  // List Item
  const listNewItem = async (itemData) => {
    try {
      const res = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...itemData, ownerId: currentUser.id })
      });
      if (res.ok) {
        await fetchAllData();
        return { success: true };
      }
      const data = await res.json();
      return { success: false, error: data.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Submit Verification
  const submitVerification = async (type, data = {}) => {
    try {
      const res = await fetch(`/api/users/${currentUser.id}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, data })
      });
      if (res.ok) {
        const updatedUser = await res.json();
        setCurrentUser(updatedUser);
        // Refresh users list and notifications
        await fetchAllData(updatedUser.id);
        return { success: true };
      }
    } catch (err) {
      console.error("Verification submit error:", err);
    }
    return { success: false };
  };

  // Borrow Item / Start Transaction
  const borrowItem = async (itemId, days, preReport, signatureUrl) => {
    try {
      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemId,
          borrowerId: currentUser.id,
          days,
          preReport,
          signatureUrl
        })
      });
      if (res.ok) {
        await fetchAllData();
        return { success: true };
      }
      const data = await res.json();
      return { success: false, error: data.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Return Item / Run Post-Check
  const returnItem = async (txId, postReport) => {
    try {
      const res = await fetch(`/api/transactions/${txId}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postReport })
      });
      if (res.ok) {
        await fetchAllData();
        return { success: true };
      }
      const data = await res.json();
      return { success: false, error: data.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Resolve Dispute
  const resolveDispute = async (disputeId, refundToBorrower, payoutToLender, reason) => {
    try {
      const res = await fetch(`/api/disputes/${disputeId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refundAmountToBorrower: refundToBorrower,
          payoutAmountToLender: payoutToLender,
          resolutionReason: reason
        })
      });
      if (res.ok) {
        await fetchAllData();
        return { success: true };
      }
      const data = await res.json();
      return { success: false, error: data.error };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Send Chat Message
  const sendMessage = async (chatId, text) => {
    try {
      const res = await fetch(`/api/chats/${chatId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          text
        })
      });
      if (res.ok) {
        // Optimistic update or pull chats
        const chatRes = await fetch(`/api/chats?userId=${currentUser.id}`);
        const chatData = await chatRes.json();
        setChats(chatData);
        return { success: true };
      }
    } catch (err) {
      console.error("Send message error:", err);
    }
    return { success: false };
  };

  // Mark Notifications Read
  const markNotificationsRead = async () => {
    try {
      await fetch(`/api/notifications/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      // Update local state
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error("Mark notifications read error:", err);
    }
  };

  // Helper: check if currentUser is lender or borrower of a transaction
  const getTransactionRole = (tx) => {
    if (tx.lenderId === currentUser?.id) return 'lender';
    if (tx.borrowerId === currentUser?.id) return 'borrower';
    return null;
  };

  return (
    <AppContext.Provider value={{
      currentUser,
      users,
      items,
      transactions,
      disputes,
      chats,
      notifications,
      loading,
      switchUser,
      listNewItem,
      submitVerification,
      borrowItem,
      returnItem,
      resolveDispute,
      sendMessage,
      markNotificationsRead,
      getTransactionRole,
      refreshData: fetchAllData
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
