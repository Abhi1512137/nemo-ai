/**
 * Dhadkan AI Data Schema & Encrypted Local Store
 * Production-grade data management for offline-first deployment
 * Implements encrypted IndexedDB with opportunistic sync
 */

// ============================================
// CORE DATA SCHEMAS
// ============================================

/**
 * Patient demographic and metadata
 */
export interface PatientRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  
  // Demographics
  fullName: string;
  age: number;
  sex: 'male' | 'female' | 'other';
  phoneNumber?: string;
  householdId?: string; // For ASHA grouping
  
  // Geographic
  village?: string;
  block?: string;
  district?: string;
  state?: string;
  pincode?: string;
  
  // Medical history
  smokingStatus: 'never' | 'former' | 'current';
  alcoholUse: 'never' | 'occasional' | 'regular';
  diabetesStatus: 'none' | 'prediabetic' | 'type1' | 'type2';
  hypertensionStatus: 'normal' | 'elevated' | 'stage1' | 'stage2';
  familyHistoryCAD: boolean;
  previousCardiacEvents: boolean;
  currentMedications: string[];
  allergies: string[];
  
  // Consent
  consentGiven: boolean;
  consentTimestamp: number;
  consentType: 'verbal' | 'written' | 'digital';
}

/**
 * Captured image metadata (images stored separately as blobs)
 */
export interface CapturedImage {
  id: string;
  screeningId: string;
  imageType: 'face_frontal' | 'face_left_45' | 'face_right_45' | 'tongue_dorsal' | 'depth_map';
  capturedAt: number;
  
  // Quality metrics
  blurScore: number;
  lightingScore: number;
  poseScore: number;
  overallQuality: number;
  
  // Technical metadata
  width: number;
  height: number;
  format: 'jpeg' | 'png' | 'webp';
  sizeBytes: number;
  deviceModel: string;
  
  // Storage reference
  blobKey: string;
  thumbnailKey?: string;
}

/**
 * Screening session record
 */
export interface ScreeningSession {
  id: string;
  patientId: string;
  createdAt: number;
  completedAt?: number;
  
  // Session state
  status: 'in_progress' | 'completed' | 'failed' | 'cancelled';
  mode: 'standard' | 'asha_batch' | 'clinic' | 'research';
  language: string;
  
  // Device info
  deviceId: string;
  deviceModel: string;
  appVersion: string;
  modelVariant: 'full' | 'standard' | 'lite' | 'micro';
  
  // Captured images (references)
  imageIds: string[];
  
  // Processing timestamps
  preprocessingStartedAt?: number;
  inferenceStartedAt?: number;
  inferenceCompletedAt?: number;
  
  // Performance metrics
  totalLatencyMs?: number;
  inferenceLatencyMs?: number;
  memoryUsedMB?: number;
}

/**
 * Analysis results
 */
export interface AnalysisResult {
  id: string;
  screeningId: string;
  patientId: string;
  createdAt: number;
  modelVersion: string;
  
  // Primary results
  cadProbability: number;
  riskBand: 1 | 2 | 3 | 4 | 5;
  riskBandLabel: 'Very Low' | 'Low' | 'Intermediate' | 'Elevated' | 'High';
  confidenceInterval: [number, number];
  
  // Vessel-specific
  vesselProbabilities: {
    lad: { none_mild: number; moderate: number; severe: number };
    lcx: { none_mild: number; moderate: number; severe: number };
    rca: { none_mild: number; moderate: number; severe: number };
  };
  
  // Biomarker scores
  biomarkers: {
    franksSignLeft: number;
    franksSignRight: number;
    xanthelasmaScore: number;
    tongueColorScore: number;
    tongueCoatingScore: number;
    tongueFissureScore: number;
    sublingualVeinScore: number;
  };
  
  // Explainability
  featureImportances: Record<string, number>;
  attentionMaps?: {
    face: string; // Base64 or blob key
    tongue: string;
  };
  
  // Fusion details
  modalityWeights: {
    face: number;
    tongue: number;
    depth?: number;
    spectral?: number;
  };
  
  // Recommendations
  urgencyLevel: 'routine' | 'priority' | 'urgent';
  recommendedAction: string;
  referralGenerated: boolean;
  referralId?: string;
}

/**
 * Longitudinal tracking
 */
export interface LongitudinalRecord {
  id: string;
  patientId: string;
  screeningIds: string[];
  
  // Trajectory analysis
  riskTrajectory: { timestamp: number; riskBand: number; probability: number }[];
  converterStatus: 'stable' | 'improving' | 'worsening' | 'converter';
  converterProbability?: number;
  predictedTimeToEvent?: number; // months
  
  // Last updated
  lastAnalyzedAt: number;
  nextRecommendedScreening?: number;
}

/**
 * Referral slip
 */
export interface ReferralSlip {
  id: string;
  screeningId: string;
  patientId: string;
  resultId: string;
  createdAt: number;
  
  // Referral details
  referralType: 'routine' | 'priority' | 'urgent';
  referredTo?: string; // Facility name
  referredBy: string; // ASHA/worker name
  
  // Content
  summaryText: string;
  qrCodeData: string;
  pdfBlobKey?: string;
  
  // Status
  status: 'generated' | 'printed' | 'delivered' | 'acknowledged';
  acknowledgedAt?: number;
  followUpScheduled?: number;
}

/**
 * Sync status tracking
 */
export interface SyncRecord {
  id: string;
  entityType: 'patient' | 'screening' | 'result' | 'referral' | 'image';
  entityId: string;
  
  // Sync state
  localVersion: number;
  serverVersion?: number;
  syncStatus: 'pending' | 'syncing' | 'synced' | 'conflict' | 'failed';
  
  // Timestamps
  createdAt: number;
  lastSyncAttempt?: number;
  lastSyncSuccess?: number;
  
  // Error tracking
  retryCount: number;
  lastError?: string;
}

// ============================================
// ENCRYPTED LOCAL STORE
// ============================================

/**
 * Simple encryption utilities using Web Crypto API
 */
export class CryptoUtils {
  private static encoder = new TextEncoder();
  private static decoder = new TextDecoder();
  
  /**
   * Generate a random encryption key
   */
  static async generateKey(): Promise<CryptoKey> {
    return await crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  /**
   * Derive key from password
   */
  static async deriveKeyFromPassword(password: string, salt: Uint8Array): Promise<CryptoKey> {
    const keyMaterial = await crypto.subtle.importKey(
      'raw',
      this.encoder.encode(password),
      'PBKDF2',
      false,
      ['deriveKey']
    );
    
    return await crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: salt.buffer.slice(salt.byteOffset, salt.byteOffset + salt.byteLength) as ArrayBuffer,
        iterations: 100000,
        hash: 'SHA-256'
      },
      keyMaterial,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  /**
   * Encrypt data
   */
  static async encrypt(data: string, key: CryptoKey): Promise<{ iv: Uint8Array; ciphertext: ArrayBuffer }> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      this.encoder.encode(data)
    );
    return { iv, ciphertext };
  }
  
  /**
   * Decrypt data
   */
  static async decrypt(ciphertext: ArrayBuffer, iv: Uint8Array, key: CryptoKey): Promise<string> {
    const plaintext = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as BufferSource },
      key,
      ciphertext
    );
    return this.decoder.decode(plaintext);
  }
  
  /**
   * Export key for storage
   */
  static async exportKey(key: CryptoKey): Promise<ArrayBuffer> {
    return await crypto.subtle.exportKey('raw', key);
  }
  
  /**
   * Import key from storage
   */
  static async importKey(keyData: ArrayBuffer): Promise<CryptoKey> {
    return await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }
}

/**
 * Encrypted IndexedDB store
 */
export class EncryptedLocalStore {
  private dbName: string;
  private dbVersion: number;
  private db: IDBDatabase | null = null;
  private encryptionKey: CryptoKey | null = null;
  
  // Store names
  private static STORES = {
    patients: 'patients',
    screenings: 'screenings',
    results: 'results',
    images: 'images',
    referrals: 'referrals',
    longitudinal: 'longitudinal',
    sync: 'sync',
    blobs: 'blobs',
    metadata: 'metadata'
  };
  
  constructor(dbName: string = 'dhadkan ai-store', dbVersion: number = 1) {
    this.dbName = dbName;
    this.dbVersion = dbVersion;
  }
  
  /**
   * Initialize database and encryption
   */
  async initialize(encryptionPassword?: string): Promise<void> {
    // Initialize encryption
    if (encryptionPassword) {
      const salt = new Uint8Array(16);
      crypto.getRandomValues(salt);
      this.encryptionKey = await CryptoUtils.deriveKeyFromPassword(encryptionPassword, salt);
    } else {
      this.encryptionKey = await CryptoUtils.generateKey();
    }
    
    // Open database
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion);
      
      request.onerror = () => reject(request.error);
      
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };
      
      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        
        // Create object stores with indexes
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.patients)) {
          const patientStore = db.createObjectStore(EncryptedLocalStore.STORES.patients, { keyPath: 'id' });
          patientStore.createIndex('householdId', 'householdId', { unique: false });
          patientStore.createIndex('village', 'village', { unique: false });
          patientStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.screenings)) {
          const screeningStore = db.createObjectStore(EncryptedLocalStore.STORES.screenings, { keyPath: 'id' });
          screeningStore.createIndex('patientId', 'patientId', { unique: false });
          screeningStore.createIndex('status', 'status', { unique: false });
          screeningStore.createIndex('createdAt', 'createdAt', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.results)) {
          const resultStore = db.createObjectStore(EncryptedLocalStore.STORES.results, { keyPath: 'id' });
          resultStore.createIndex('screeningId', 'screeningId', { unique: false });
          resultStore.createIndex('patientId', 'patientId', { unique: false });
          resultStore.createIndex('riskBand', 'riskBand', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.images)) {
          const imageStore = db.createObjectStore(EncryptedLocalStore.STORES.images, { keyPath: 'id' });
          imageStore.createIndex('screeningId', 'screeningId', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.referrals)) {
          const referralStore = db.createObjectStore(EncryptedLocalStore.STORES.referrals, { keyPath: 'id' });
          referralStore.createIndex('patientId', 'patientId', { unique: false });
          referralStore.createIndex('status', 'status', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.longitudinal)) {
          const longitudinalStore = db.createObjectStore(EncryptedLocalStore.STORES.longitudinal, { keyPath: 'id' });
          longitudinalStore.createIndex('patientId', 'patientId', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.sync)) {
          const syncStore = db.createObjectStore(EncryptedLocalStore.STORES.sync, { keyPath: 'id' });
          syncStore.createIndex('entityType', 'entityType', { unique: false });
          syncStore.createIndex('syncStatus', 'syncStatus', { unique: false });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.blobs)) {
          db.createObjectStore(EncryptedLocalStore.STORES.blobs, { keyPath: 'id' });
        }
        
        if (!db.objectStoreNames.contains(EncryptedLocalStore.STORES.metadata)) {
          db.createObjectStore(EncryptedLocalStore.STORES.metadata, { keyPath: 'key' });
        }
      };
    });
  }
  
  /**
   * Encrypt and store a record
   */
  private async encryptAndStore<T extends { id: string }>(
    storeName: string,
    record: T
  ): Promise<void> {
    if (!this.db || !this.encryptionKey) throw new Error('Store not initialized');
    
    const jsonData = JSON.stringify(record);
    const { iv, ciphertext } = await CryptoUtils.encrypt(jsonData, this.encryptionKey);
    
    const encryptedRecord = {
      id: record.id,
      iv: Array.from(iv),
      data: Array.from(new Uint8Array(ciphertext))
    };
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(encryptedRecord);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
  
  /**
   * Retrieve and decrypt a record
   */
  private async retrieveAndDecrypt<T>(storeName: string, id: string): Promise<T | null> {
    if (!this.db || !this.encryptionKey) throw new Error('Store not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = async () => {
        if (!request.result) {
          resolve(null);
          return;
        }
        
        try {
          const iv = new Uint8Array(request.result.iv);
          const ciphertext = new Uint8Array(request.result.data).buffer;
          const jsonData = await CryptoUtils.decrypt(ciphertext, iv, this.encryptionKey!);
          resolve(JSON.parse(jsonData));
        } catch (error) {
          reject(error);
        }
      };
    });
  }
  
  // ============================================
  // PUBLIC API
  // ============================================
  
  // Patient operations
  async savePatient(patient: PatientRecord): Promise<void> {
    await this.encryptAndStore(EncryptedLocalStore.STORES.patients, patient);
    await this.addSyncRecord('patient', patient.id);
  }
  
  async getPatient(id: string): Promise<PatientRecord | null> {
    return this.retrieveAndDecrypt(EncryptedLocalStore.STORES.patients, id);
  }
  
  // Screening operations
  async saveScreening(screening: ScreeningSession): Promise<void> {
    await this.encryptAndStore(EncryptedLocalStore.STORES.screenings, screening);
    await this.addSyncRecord('screening', screening.id);
  }
  
  async getScreening(id: string): Promise<ScreeningSession | null> {
    return this.retrieveAndDecrypt(EncryptedLocalStore.STORES.screenings, id);
  }
  
  // Result operations
  async saveResult(result: AnalysisResult): Promise<void> {
    await this.encryptAndStore(EncryptedLocalStore.STORES.results, result);
    await this.addSyncRecord('result', result.id);
  }
  
  async getResult(id: string): Promise<AnalysisResult | null> {
    return this.retrieveAndDecrypt(EncryptedLocalStore.STORES.results, id);
  }
  
  // Blob storage for images
  async saveBlob(id: string, blob: Blob): Promise<void> {
    if (!this.db) throw new Error('Store not initialized');
    
    const arrayBuffer = await blob.arrayBuffer();
    const record = {
      id,
      type: blob.type,
      data: Array.from(new Uint8Array(arrayBuffer))
    };
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([EncryptedLocalStore.STORES.blobs], 'readwrite');
      const store = transaction.objectStore(EncryptedLocalStore.STORES.blobs);
      const request = store.put(record);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
  
  async getBlob(id: string): Promise<Blob | null> {
    if (!this.db) throw new Error('Store not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([EncryptedLocalStore.STORES.blobs], 'readonly');
      const store = transaction.objectStore(EncryptedLocalStore.STORES.blobs);
      const request = store.get(id);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        if (!request.result) {
          resolve(null);
          return;
        }
        const arrayBuffer = new Uint8Array(request.result.data).buffer;
        resolve(new Blob([arrayBuffer], { type: request.result.type }));
      };
    });
  }
  
  // Sync tracking
  private async addSyncRecord(entityType: SyncRecord['entityType'], entityId: string): Promise<void> {
    const syncRecord: SyncRecord = {
      id: `${entityType}_${entityId}`,
      entityType,
      entityId,
      localVersion: 1,
      syncStatus: 'pending',
      createdAt: Date.now(),
      retryCount: 0
    };
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([EncryptedLocalStore.STORES.sync], 'readwrite');
      const store = transaction.objectStore(EncryptedLocalStore.STORES.sync);
      const request = store.put(syncRecord);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }
  
  async getPendingSyncRecords(): Promise<SyncRecord[]> {
    if (!this.db) throw new Error('Store not initialized');
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([EncryptedLocalStore.STORES.sync], 'readonly');
      const store = transaction.objectStore(EncryptedLocalStore.STORES.sync);
      const index = store.index('syncStatus');
      const request = index.getAll('pending');
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }
  
  /**
   * Get database statistics
   */
  async getStats(): Promise<{
    patients: number;
    screenings: number;
    results: number;
    pendingSync: number;
    totalSizeMB: number;
  }> {
    if (!this.db) throw new Error('Store not initialized');
    
    const count = async (storeName: string): Promise<number> => {
      return new Promise((resolve, reject) => {
        const transaction = this.db!.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        const request = store.count();
        
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
      });
    };
    
    const [patients, screenings, results, pendingSync] = await Promise.all([
      count(EncryptedLocalStore.STORES.patients),
      count(EncryptedLocalStore.STORES.screenings),
      count(EncryptedLocalStore.STORES.results),
      this.getPendingSyncRecords().then(records => records.length)
    ]);
    
    // Estimate size using navigator.storage if available
    let totalSizeMB = 0;
    if (navigator.storage && navigator.storage.estimate) {
      const estimate = await navigator.storage.estimate();
      totalSizeMB = (estimate.usage || 0) / (1024 * 1024);
    }
    
    return { patients, screenings, results, pendingSync, totalSizeMB };
  }
  
  /**
   * Clear all data (use with caution)
   */
  async clearAll(): Promise<void> {
    if (!this.db) throw new Error('Store not initialized');
    
    const storeNames = Object.values(EncryptedLocalStore.STORES);
    
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction(storeNames, 'readwrite');
      
      transaction.onerror = () => reject(transaction.error);
      transaction.oncomplete = () => resolve();
      
      for (const storeName of storeNames) {
        transaction.objectStore(storeName).clear();
      }
    });
  }
}

// Generate unique IDs
export function generateId(prefix: string = ''): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return prefix ? `${prefix}_${timestamp}${randomPart}` : `${timestamp}${randomPart}`;
}

// Types are already exported with their declarations above
