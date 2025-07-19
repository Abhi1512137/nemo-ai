// Robust error handling for medical-grade reliability

export interface ErrorContext {
  timestamp: Date;
  userAgent: string;
  errorType: 'processing' | 'validation' | 'network' | 'file' | 'analysis';
  severity: 'low' | 'medium' | 'high' | 'critical';
  recoverable: boolean;
  metadata?: Record<string, any>;
}

export interface ErrorRecoveryAction {
  actionType: 'retry' | 'fallback' | 'skip' | 'abort';
  description: string;
  automatic: boolean;
  maxAttempts?: number;
}

export class MedicalErrorHandler {
  private static errorLog: Array<{ error: Error; context: ErrorContext }> = [];
  private static retryAttempts = new Map<string, number>();

  static handleError(
    error: Error, 
    context: Partial<ErrorContext> = {}
  ): { recovery: ErrorRecoveryAction; shouldContinue: boolean } {
    const fullContext: ErrorContext = {
      timestamp: new Date(),
      userAgent: navigator.userAgent,
      errorType: 'processing',
      severity: 'medium',
      recoverable: true,
      ...context
    };

    // Log error for analysis
    this.errorLog.push({ error, context: fullContext });
    console.error('Medical system error:', { error, context: fullContext });

    // Determine recovery strategy based on error type and severity
    const recovery = this.determineRecoveryAction(error, fullContext);
    const shouldContinue = this.shouldContinueProcessing(fullContext, recovery);

    // Handle automatic recovery if applicable
    if (recovery.automatic && shouldContinue) {
      this.executeAutomaticRecovery(error, fullContext, recovery);
    }

    return { recovery, shouldContinue };
  }

  private static determineRecoveryAction(error: Error, context: ErrorContext): ErrorRecoveryAction {
    const errorMessage = error.message.toLowerCase();
    const errorKey = `${context.errorType}_${error.name}`;
    const currentAttempts = this.retryAttempts.get(errorKey) || 0;

    // File processing errors
    if (context.errorType === 'file') {
      if (errorMessage.includes('corrupt') || errorMessage.includes('invalid format')) {
        return {
          actionType: 'skip',
          description: 'File appears corrupted or invalid - suggest user provides alternative file',
          automatic: false
        };
      }
      if (errorMessage.includes('size') || errorMessage.includes('memory')) {
        return {
          actionType: 'fallback',
          description: 'File too large - attempting compression or alternative processing',
          automatic: true,
          maxAttempts: 2
        };
      }
    }

    // Network/loading errors
    if (context.errorType === 'network' || errorMessage.includes('fetch') || errorMessage.includes('network')) {
      if (currentAttempts < 3) {
        return {
          actionType: 'retry',
          description: `Network issue detected - attempting retry ${currentAttempts + 1}/3`,
          automatic: true,
          maxAttempts: 3
        };
      }
      return {
        actionType: 'fallback',
        description: 'Network issues persist - switching to offline processing mode',
        automatic: true
      };
    }

    // Analysis processing errors
    if (context.errorType === 'analysis') {
      if (errorMessage.includes('memory') || errorMessage.includes('webgpu')) {
        return {
          actionType: 'fallback',
          description: 'GPU processing failed - falling back to CPU processing',
          automatic: true
        };
      }
      if (currentAttempts < 2) {
        return {
          actionType: 'retry',
          description: 'Analysis engine error - attempting recovery',
          automatic: true,
          maxAttempts: 2
        };
      }
    }

    // Validation errors
    if (context.errorType === 'validation') {
      return {
        actionType: 'skip',
        description: 'Validation failed - user intervention required',
        automatic: false
      };
    }

    // Critical errors
    if (context.severity === 'critical') {
      return {
        actionType: 'abort',
        description: 'Critical system error - analysis cannot continue safely',
        automatic: false
      };
    }

    // Default retry for recoverable errors
    if (context.recoverable && currentAttempts < 2) {
      return {
        actionType: 'retry',
        description: 'Attempting automatic recovery',
        automatic: true,
        maxAttempts: 2
      };
    }

    return {
      actionType: 'abort',
      description: 'Error recovery options exhausted',
      automatic: false
    };
  }

  private static shouldContinueProcessing(context: ErrorContext, recovery: ErrorRecoveryAction): boolean {
    // Never continue with critical errors
    if (context.severity === 'critical') return false;
    
    // Don't continue if abort is recommended
    if (recovery.actionType === 'abort') return false;
    
    // Check retry limits
    const errorKey = `${context.errorType}_${recovery.actionType}`;
    const attempts = this.retryAttempts.get(errorKey) || 0;
    
    if (recovery.maxAttempts && attempts >= recovery.maxAttempts) {
      return false;
    }

    return true;
  }

  private static async executeAutomaticRecovery(
    error: Error, 
    context: ErrorContext, 
    recovery: ErrorRecoveryAction
  ): Promise<void> {
    const errorKey = `${context.errorType}_${recovery.actionType}`;
    const currentAttempts = this.retryAttempts.get(errorKey) || 0;
    this.retryAttempts.set(errorKey, currentAttempts + 1);

    switch (recovery.actionType) {
      case 'retry':
        // Add exponential backoff for retries
        const delay = Math.min(1000 * Math.pow(2, currentAttempts), 5000);
        await new Promise(resolve => setTimeout(resolve, delay));
        break;
        
      case 'fallback':
        // Clear any cached resources that might be causing issues
        if ('caches' in window) {
          try {
            const cacheNames = await caches.keys();
            await Promise.all(cacheNames.map(name => caches.delete(name)));
          } catch (e) {
            console.warn('Cache cleanup failed:', e);
          }
        }
        break;
    }
  }

  static clearRetryHistory(): void {
    this.retryAttempts.clear();
  }

  static getErrorReport(): { 
    totalErrors: number; 
    errorsByType: Record<string, number>; 
    criticalErrors: number;
    recentErrors: Array<{ error: Error; context: ErrorContext }>;
  } {
    const errorsByType: Record<string, number> = {};
    let criticalErrors = 0;

    this.errorLog.forEach(({ context }) => {
      errorsByType[context.errorType] = (errorsByType[context.errorType] || 0) + 1;
      if (context.severity === 'critical') criticalErrors++;
    });

    // Get recent errors (last 10)
    const recentErrors = this.errorLog.slice(-10);

    return {
      totalErrors: this.errorLog.length,
      errorsByType,
      criticalErrors,
      recentErrors
    };
  }

  static createErrorBoundary<T>(
    operation: () => Promise<T>,
    context: Partial<ErrorContext> = {}
  ): Promise<T | null> {
    return operation().catch(error => {
      const { recovery, shouldContinue } = this.handleError(error, context);
      
      if (!shouldContinue) {
        throw new Error(`Operation failed: ${error.message}. Recovery: ${recovery.description}`);
      }
      
      return null; // Return null for failed operations that can continue
    });
  }
}