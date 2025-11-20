import { 
  collection, 
  addDoc, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc,
  arrayUnion,
  getDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './config';

export const getAllItems = async () => {
  try {
    // Simple query without orderBy to avoid index requirement
    const querySnapshot = await getDocs(collection(db, 'items'));
    
    const items = [];
    querySnapshot.forEach((doc) => {
      items.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    // Sort in memory by createdAt
    items.sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA; // Descending order
    });
    
    return items;
  } catch (error) {
    console.error('Error getting items:', error);
    // Return empty array instead of throwing to prevent app crash
    return [];
  }
};

export const addItem = async (itemData, imageFile) => {
  try {
    let imageUrl = 'https://via.placeholder.com/400x300?text=Item+Image';

    // Convert image to Base64 if provided (works without Firebase Storage billing)
    if (imageFile) {
      // Check file size (limit to 1MB for Firestore)
      if (imageFile.size > 1024 * 1024) {
        throw new Error('Image size must be less than 1MB');
      }

      imageUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }

    // Add item to Firestore
    const docRef = await addDoc(collection(db, 'items'), {
      title: itemData.title,
      description: itemData.description,
      condition: itemData.condition,
      category: itemData.category,
      image: imageUrl,
      aiCategory: itemData.aiCategory || 'Reusable',
      aiConfidence: itemData.aiConfidence || 0,
      aiSuggestion: itemData.aiSuggestion || '',
      postedBy: itemData.postedBy,
      postedByName: itemData.postedByName,
      postedByEmail: itemData.postedByEmail,
      createdAt: serverTimestamp(),
      requests: []
    });

    // Get the created document
    const itemDoc = await getDoc(docRef);

    return {
      id: docRef.id,
      ...itemDoc.data()
    };
  } catch (error) {
    console.error('Error adding item:', error);
    throw new Error(error.message);
  }
};

export const requestItem = async (itemId, requesterData) => {
  try {
    const itemRef = doc(db, 'items', itemId);
    
    await updateDoc(itemRef, {
      requests: arrayUnion({
        requesterId: requesterData.requesterId,
        requesterName: requesterData.requesterName,
        requesterEmail: requesterData.requesterEmail,
        message: requesterData.message,
        requestedAt: new Date().toISOString()
      })
    });

    // Get updated item
    const itemDoc = await getDoc(itemRef);
    return {
      id: itemDoc.id,
      ...itemDoc.data()
    };
  } catch (error) {
    console.error('Error requesting item:', error);
    throw new Error(error.message);
  }
};

export const deleteItem = async (itemId) => {
  try {
    await deleteDoc(doc(db, 'items', itemId));
  } catch (error) {
    console.error('Error deleting item:', error);
    throw new Error(error.message);
  }
};