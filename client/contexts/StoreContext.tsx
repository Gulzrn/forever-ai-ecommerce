import type { CartItem, Order, Product, User } from '@/constants/types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import * as api from '@/services/api';

const STORAGE_KEYS = {
  cart:     '@ecommerce_cart',
  wishlist: '@ecommerce_wishlist',
  user:     '@ecommerce_user',
  token:    'ecommerce_auth_token',
};

type ShippingAddress = {
  street:  string;
  city:    string;
  state:   string;
  zipCode: string;
  country: string;
};

type StoreContextType = {
  cartItems:          CartItem[];
  wishlist:           Product[];
  user:               User | null;
  orders:             Order[];
  loading:            boolean;
  addToCart:          (product: Product, size: string, quantity?: number) => void;
  removeFromCart:     (productId: string, size: string) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart:          () => void;
  toggleWishlist:     (product: Product) => void;
  isInWishlist:       (productId: string) => boolean;
  signIn:             (email: string, password: string) => Promise<User>;
  signUp:             (firstName: string, lastName: string, email: string, password: string) => Promise<User>;
  signOut:            () => void;
  completeCheckout:   (shippingAddress: ShippingAddress, paymentMethod: string) => Promise<Order>;
  getOrderById:       (id: string) => Order | undefined;
  refreshOrders:      () => Promise<void>;
};

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist]   = useState<Product[]>([]);
  const [user, setUser]           = useState<User | null>(null);
  const [orders, setOrders]       = useState<Order[]>([]);
  const [loading, setLoading]     = useState(true);

  useEffect(() => {
    async function loadState() {
      try {
        const cartJson     = await AsyncStorage.getItem(STORAGE_KEYS.cart);
        const wishlistJson = await AsyncStorage.getItem(STORAGE_KEYS.wishlist);
        const userJson     = await AsyncStorage.getItem(STORAGE_KEYS.user);
        const token        = await AsyncStorage.getItem(STORAGE_KEYS.token);

        if (cartJson)     setCartItems(JSON.parse(cartJson));
        if (wishlistJson) setWishlist(JSON.parse(wishlistJson));

        if (userJson && token) {
          setUser(JSON.parse(userJson));
          try {
            const realOrders = await api.getMyOrders();
            setOrders(realOrders);
          } catch (_) {}
        }
      } catch (error) {
        console.error('Failed to load state:', error);
      } finally {
        setLoading(false);
      }
    }
    loadState();
  }, []);

  useEffect(() => {
    if (!loading)
      AsyncStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
  }, [cartItems, loading]);

  useEffect(() => {
    if (!loading)
      AsyncStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist, loading]);

  useEffect(() => {
    if (loading) return;
    if (user) {
      AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      AsyncStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [user, loading]);

  const addToCart = (product: Product, size: string, quantity = 1) => {
    const normalizedSize = size || product.sizes?.[0] || 'One Size';
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.product._id === product._id && item.size === normalizedSize
      );
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: next[existingIndex].quantity + quantity,
        };
        return next;
      }
      return [...prev, { product, size: normalizedSize, quantity }];
    });
  };

  const removeFromCart = (productId: string, size: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.product._id !== productId || item.size !== size)
    );
  };

  const updateCartQuantity = (productId: string, size: string, quantity: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.product._id !== productId || item.size !== size) return item;
          return { ...item, quantity: Math.max(1, quantity) };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const clearCart = () => setCartItems([]);

  const toggleWishlist = (product: Product) => {
    setWishlist((prev) => {
      if (prev.some((item) => item._id === product._id))
        return prev.filter((item) => item._id !== product._id);
      return [...prev, product];
    });
  };

  const isInWishlist = (productId: string) =>
    wishlist.some((item) => item._id === productId);

  const signIn = async (email: string, password: string): Promise<User> => {
    const result = await api.login(email, password);
    const loggedInUser: User = {
      _id:       result.user.id,
      id:        result.user.id,
      email:     result.user.email,
      name:      result.user.name,
      firstName: result.user.name.split(' ')[0],
      lastName:  result.user.name.split(' ')[1] || '',
      phone:     result.user.phone || '',
      createdAt: result.user.created_at,
    } as any;
    setUser(loggedInUser);
    try {
      const realOrders = await api.getMyOrders();
      setOrders(realOrders);
    } catch (_) {}
    return loggedInUser;
  };

  const signUp = async (
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Promise<User> => {
    const result = await api.register({
      name: `${firstName} ${lastName}`,
      email,
      password,
    });
    const newUser: User = {
      _id:       result.user.id,
      id:        result.user.id,
      email:     result.user.email,
      name:      result.user.name,
      firstName,
      lastName,
      phone:     '',
      createdAt: result.user.created_at,
    } as any;
    setUser(newUser);
    return newUser;
  };

  const signOut = async () => {
    await api.clearToken();
    setUser(null);
    setCartItems([]);
    setWishlist([]);
    setOrders([]);
  };

  const refreshOrders = async () => {
    try {
      const realOrders = await api.getMyOrders();
      setOrders(realOrders);
    } catch (error) {
      console.error('Failed to refresh orders:', error);
    }
  };

  const completeCheckout = async (
    shippingAddress: ShippingAddress,
    paymentMethod: string
  ): Promise<Order> => {
    const items = cartItems.map((item) => ({
      product_id: item.product._id,
      quantity:   item.quantity,
    }));

    const result = await api.placeOrder({
      items,
      payment_method: paymentMethod || 'credit_card',
      installments:   1,
    });

    const order: Order = {
      _id:           result.id,
      orderNumber:   `ORD-${result.id.substring(0, 8).toUpperCase()}`,
      user:          user!,
      items:         cartItems.map((item) => ({
        product:  item.product,
        name:     item.product.name,
        quantity: item.quantity,
        price:    item.product.price,
        size:     item.size,
      })),
      shippingAddress,
      paymentMethod,
      paymentStatus: 'paid',
      orderStatus:   'placed',
      subtotal:      result.total_amount,
      shippingCost:  0,
      tax:           0,
      totalAmount:   result.total_amount,
      createdAt:     result.created_at,
    } as any;

    setOrders((prev) => [order, ...prev]);
    clearCart();
    return order;
  };

  const getOrderById = (id: string) =>
    orders.find((order) => order._id === id);

  return (
    <StoreContext.Provider
      value={{
        cartItems,
        wishlist,
        user,
        orders,
        loading,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        signIn,
        signUp,
        signOut,
        completeCheckout,
        getOrderById,
        refreshOrders,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}