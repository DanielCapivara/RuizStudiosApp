// src/services/AuthService.js
import { auth } from '../firebaseConfig'; // Seu arquivo de config (com firebase.initializeApp)

export const signInWithEmailAndPassword = async (email, password) => {
  try {
    const userCredential = await auth.signInWithEmailAndPassword(email, password);
    const user = userCredential.user;
    console.log('Usuário logado:', user.email);
    return { success: true, user };
  } catch (error) {
    console.error('Erro no login:', error.message);
    return { success: false, error: error.message };
  }
};

export const signUpWithEmailAndPassword = async (email, password, displayName) => {
  try {
    const userCredential = await auth.createUserWithEmailAndPassword(email, password);
    const user = userCredential.user;
    
    // Define o NOME do usuário no Firebase (displayName)
    await user.updateProfile({ displayName });
    
    console.log('Usuário cadastrado:', user.email, 'Nome:', user.displayName);
    return { success: true, user };
  } catch (error) {
    console.error('Erro no cadastro:', error.message);
    return { success: false, error: error.message };
  }
};

export const getCurrentUserName = () => {
  const user = auth.currentUser;
  if (user) {
    return user.displayName || 'Usuário sem nome'; // Fallback se não tiver nome
  }
  return null;
};

export const signOut = async () => {
  try {
    await auth.signOut();
    console.log('Logout realizado');
    return { success: true };
  } catch (error) {
    console.error('Erro no logout:', error.message);
    return { success: false, error: error.message };
  }
};

// Listener para mudanças de estado (útil para navegação)
export const onAuthStateChanged = (callback) => {
  return auth.onAuthStateChanged(callback);
};