# React Native Integration Guide

This guide explains how to integrate the anomaly detection system with your React Native e-commerce app.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Configuration](#configuration)
3. [Event Tracking](#event-tracking)
4. [Session Management](#session-management)
5. [Offline Handling](#offline-handling)
6. [API Reference](#api-reference)

---

## Prerequisites

- React Native project with Expo or CLI
- `@react-native-async-storage/async-storage` installed
- Network request library (fetch or axios)

Install dependencies:
```bash
npm install @react-native-async-storage/async-storage axios
```

---

## Configuration

### 1. Configure API Base URL

Create a configuration file for your API endpoints:

```typescript
// filepath: client/services/anomalyApi.ts
import axios from 'axios';

// Use your deployed API URL or local development URL
const API_BASE_URL = 'http://localhost:8000'; // Change for production

export const anomalyApi = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});
```

### 2. Environment Variables

Add to your `.env` file:
```
ANOMALY_API_URL=https://your-api.onrender.com
```

---

## Event Tracking

### Basic Event Tracking

Track user events throughout the app:

```typescript
// filepath: client/services/eventTracker.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { anomalyApi } from './anomalyApi';

const SESSION_ID_KEY = '@anomaly_session_id';

// Event types supported by the anomaly detector
export type EventType = 
  | 'page_view'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout'
  | 'purchase'
  | 'sign_in'
  | 'sign_up'
  | 'search'
  | 'click'
  | 'scroll'
  | 'hover';

export interface TrackingEvent {
  type: EventType;
  timestamp?: string;
  metadata?: Record<string, any>;
}

class EventTracker {
  private sessionId: string | null = null;
  private userId: string | null = null;
  private eventBuffer: TrackingEvent[] = [];
  private flushInterval: NodeJS.Timeout | null = null;

  async initialize() {
    // Get or create session ID
    this.sessionId = await AsyncStorage.getItem(SESSION_ID_KEY);
    if (!this.sessionId) {
      this.sessionId = this.generateSessionId();
      await AsyncStorage.setItem(SESSION_ID_KEY, this.sessionId);
    }

    // Start periodic flush
    this.startPeriodicFlush();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  setUserId(userId: string) {
    this.userId = userId;
  }

  clearUserId() {
    this.userId = null;
  }

  async track(event: TrackingEvent) {
    // Add timestamp if not provided
    if (!event.timestamp) {
      event.timestamp = new Date().toISOString();
    }

    // Add to buffer
    this.eventBuffer.push(event);

    // Flush immediately for critical events
    if (['purchase', 'checkout'].includes(event.type)) {
      await this.flush();
    }
  }

  private async flush() {
    if (this.eventBuffer.length === 0 || !this.sessionId) {
      return;
    }

    const eventsToSend = [...this.eventBuffer];
    this.eventBuffer = [];

    try {
      const response = await anomalyApi.post('/track', {
        session_id: this.sessionId,
        user_id: this.userId,
        events: eventsToSend,
      });

      // Check if anomaly detected
      if (response.data.is_anomaly) {
        console.warn('Anomaly detected!', {
          score: response.data.anomaly_score,
          probability: response.data.purchase_probability,
        });
        // Optionally: Show alert to user or log for analytics
      }

      return response.data;
    } catch (error) {
      // Re-add events to buffer on failure
      this.eventBuffer = [...eventsToSend, ...this.eventBuffer];
      console.error('Failed to track events:', error);
      throw error;
    }
  }

  private startPeriodicFlush() {
    // Flush every 30 seconds
    this.flushInterval = setInterval(() => {
      this.flush();
    }, 30000);
  }

  async cleanup() {
    if (this.flushInterval) {
      clearInterval(this.flushInterval);
    }
    // Final flush
    await this.flush();
  }
}

export const eventTracker = new EventTracker();
```

---

## Usage Examples

### 1. Tracking Page Views

```typescript
// filepath: client/app/product/[id].tsx
import { useEffect } from 'react';
import { eventTracker } from '../services/eventTracker';

export default function ProductDetail({ productId }: { productId: string }) {
  useEffect(() => {
    eventTracker.track({
      type: 'page_view',
      metadata: { productId },
    });
  }, [productId]);

  // ... rest of component
}
```

### 2. Tracking Add to Cart

```typescript
// filepath: client/components/ProductCard.tsx
import { eventTracker } from '../services/eventTracker';

function AddToCartButton({ productId, price }: { productId: string; price: number }) {
  const handleAddToCart = async () => {
    try {
      await eventTracker.track({
        type: 'add_to_cart',
        metadata: { productId, price },
      });
      
      // Your existing cart logic
      addToCart(productId);
    } catch (error) {
      console.error('Failed to track add to cart:', error);
    }
  };

  return (
    <Button onPress={handleAddToCart}>
      Add to Cart
    </Button>
  );
}
```

### 3. Tracking Checkout

```typescript
// filepath: client/app/checkout.tsx
import { eventTracker } from '../services/eventTracker';

export default function CheckoutScreen() {
  const handleCheckout = async () => {
    // Track checkout start
    await eventTracker.track({
      type: 'checkout',
      metadata: { 
        cartTotal: cart.total,
        itemCount: cart.items.length,
      },
    });

    // Your existing checkout logic
    // ...
    
    // Track successful purchase
    await eventTracker.track({
      type: 'purchase',
      metadata: {
        orderId: order.id,
        amount: order.total,
      },
    });
  };
}
```

### 4. Tracking Search

```typescript
// filepath: client/app/(tabs)/index.tsx
import { eventTracker } from '../services/eventTracker';

function SearchBar() {
  const handleSearch = (query: string) => {
    eventTracker.track({
      type: 'search',
      metadata: { query, resultsCount },
    });
  };
}
```

---

## Session Management

### Initialize on App Start

```typescript
// filepath: client/app/_layout.tsx
import { useEffect } from 'react';
import { eventTracker } from '../services/eventTracker';

export default function RootLayout() {
  useEffect(() => {
    // Initialize event tracker
    eventTracker.initialize();

    // Cleanup on unmount
    return () => {
      eventTracker.cleanup();
    };
  }, []);

  // ... rest of layout
}
```

### Track Auth State

```typescript
// filepath: client/app/sign-in.tsx
import { eventTracker } from '../services/eventTracker';

async function handleSignIn(credentials: Credentials) {
  const user = await signIn(credentials);
  
  // Associate session with user
  eventTracker.setUserId(user.id);
  
  eventTracker.track({
    type: 'sign_in',
    metadata: { userId: user.id },
  });
}

async function handleSignOut() {
  await signOut();
  
  eventTracker.track({
    type: 'sign_out',
  });
  
  eventTracker.clearUserId();
}
```

---

## Offline Handling

The event tracker automatically buffers events and retries on failure. For enhanced offline support:

```typescript
// filepath: client/services/offlineQueue.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_QUEUE_KEY = '@anomaly_offline_queue';

export class OfflineQueue {
  async add(events: any[]) {
    const existing = await this.get();
    const updated = [...existing, ...events];
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  }

  async get(): Promise<any[]> {
    const data = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  }

  async clear() {
    await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
  }

  async flush(apiCall: (events: any[]) => Promise<any>) {
    const events = await this.get();
    if (events.length === 0) return;

    try {
      await apiCall(events);
      await this.clear();
    } catch (error) {
      console.error('Failed to flush offline queue:', error);
    }
  }
}

export const offlineQueue = new OfflineQueue();
```

### Network Status Listener

```typescript
import NetInfo from '@react-native-community/netinfo';

useEffect(() => {
  const unsubscribe = NetInfo.addEventListener(async (state) => {
    if (state.isConnected) {
      // Flush offline queue when back online
      await offlineQueue.flush((events) => 
        anomalyApi.post('/track/batch', { events })
      );
    }
  });

  return () => unsubscribe();
}, []);
```

---

## API Reference

### POST /track

Track user events and get anomaly detection results.

**Request:**
```json
{
  "session_id": "session_1234567890_abc123",
  "user_id": "user_123",
  "events": [
    {
      "type": "page_view",
      "timestamp": "2024-01-15T10:30:00Z",
      "metadata": { "productId": "prod_456" }
    },
    {
      "type": "add_to_cart",
      "metadata": { "productId": "prod_456", "price": 29.99 }
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "session_id": "session_1234567890_abc123",
  "is_anomaly": false,
  "anomaly_score": 0.23,
  "purchase_probability": 0.85,
  "message": "Event tracked successfully"
}
```

### GET /anomalies

Get recent anomalies (admin only).

**Query Parameters:**
- `limit`: Max results (default: 50)
- `unresolved_only`: Filter unresolved
- `severity`: Filter by severity

### GET /health

Health check endpoint.

---

## Best Practices

1. **Initialize Early**: Initialize the event tracker in your app's root layout
2. **Track Critical Events**: Always track purchase and checkout events
3. **Handle Offline**: Use the offline queue for unreliable connections
4. **Set User ID**: Associate sessions with users when they sign in
5. **Don't Over-Track**: Focus on meaningful events that indicate fraud
6. **Monitor Performance**: Track API latency and failure rates

---

## Troubleshooting

### Events Not Being Sent
- Check network connectivity
- Verify API URL is correct
- Check console for error messages

### High Anomaly Scores
- Review event patterns in admin dashboard
- Check for bot-like behavior
- Verify legitimate users aren't flagged

### Session ID Issues
- Clear AsyncStorage and restart
- Ensure session ID is persisted correctly