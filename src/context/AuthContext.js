import React, { createContext, useState, useContext, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebase/config';
import { signupUser, loginUser, logoutUser } from '../firebase/authService';
import { getAllItems, addItem as addItemToFirebase, requestItem as requestItemFirebase, deleteItem as deleteItemFirebase } from '../firebase/itemService';
import { categorizeItem } from '../utils/aiCategorizer';

export const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen to auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser({
          uid: firebaseUser.uid,
          name: firebaseUser.displayName,
          email: firebaseUser.email
        });
      } else {
        setUser(null);
      }
      setLoading(false);
      
      // Load items after auth state is determined
      loadItems();
    });

    return () => unsubscribe();
  }, []);

  const loadItems = async () => {
    try {
      const fetchedItems = await getAllItems();
      setItems(fetchedItems);
    } catch (error) {
      console.error('Error loading items:', error);
      setItems([]); // Set empty array on error
    }
  };

  const signup = async (name, email, password, phone, address) => {
    try {
      const userData = await signupUser(email, password, name, phone, address);
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const login = async (email, password) => {
    try {
      const userData = await loginUser(email, password);
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await logoutUser();
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const addItem = async (itemData, imageFile) => {
    try {
      // AI categorization - pass name/title, description, and condition
      const aiResult = categorizeItem(
        itemData.title || itemData.name || '', 
        itemData.description || '', 
        itemData.condition || 'good'
      );
      
      const newItem = await addItemToFirebase(
        {
          ...itemData,
          aiCategory: aiResult.category,
          aiConfidence: aiResult.confidence,
          aiSuggestion: aiResult.suggestion,
          postedBy: user.uid,
          postedByName: user.name,
          postedByEmail: user.email
        },
        imageFile
      );

      setItems([newItem, ...items]);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const requestItem = async (itemId, message) => {
    try {
      const updatedItem = await requestItemFirebase(itemId, {
        requesterId: user.uid,
        requesterName: user.name,
        requesterEmail: user.email,
        message
      });

      setItems(items.map(item => item.id === itemId ? updatedItem : item));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteItem = async (itemId) => {
    try {
      await deleteItemFirebase(itemId);
      setItems(items.filter(item => item.id !== itemId));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      items, 
      loading,
      signup, 
      login, 
      logout, 
      addItem, 
      requestItem, 
      deleteItem,
      loadItems
    }}>
      {children}
    </AuthContext.Provider>
  );
};