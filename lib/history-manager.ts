// History Manager for Canvas Editor
// Implements undo/redo functionality with full action tracking

// Simple PlasmaParams type to avoid circular import
interface PlasmaParams {
  type: string;
  palette: string[];
  speed: number;
  complexity: number;
  scale: number;
  time: number;
}

export interface HistoryState {
  elements: CanvasElement[];
  backgroundColor: string;
  canvasSize: { width: number; height: number };
  plasmaParams?: PlasmaParams;
  timestamp: number;
}

export interface HistoryAction {
  type: 'ADD' | 'DELETE' | 'UPDATE' | 'MOVE' | 'REORDER' | 'BACKGROUND' | 'SIZE' | 'MULTI';
  elementId?: string;
  previousState?: HistoryState;
  newState?: HistoryState;
  description: string;
}

export interface MultiAction {
  actions: HistoryAction[];
  description: string;
}

class HistoryManager {
  private historyStack: HistoryState[] = [];
  private redoStack: HistoryState[] = [];
  private maxHistorySize: number = 100;
  private currentState: HistoryState;
  private isProcessing: boolean = false;
  private actionBuffer: HistoryAction[] = [];
  private flushTimeout: NodeJS.Timeout | null = null;

  constructor(initialState: HistoryState) {
    this.currentState = initialState;
    this.saveState(initialState, 'Initial State');
  }

  // Get current state
  getCurrentState(): HistoryState {
    return { ...this.currentState, timestamp: Date.now() };
  }

  // Save a new state to history
  saveState(state: HistoryState, description: string = 'State Change'): void {
    if (this.isProcessing) return;

    // Don't save if state hasn't changed
    if (this.historyStack.length > 0) {
      const lastState = this.historyStack[this.historyStack.length - 1];
      if (this.statesEqual(lastState, state)) {
        return;
      }
    }

    // Add to history stack
    this.historyStack.push(JSON.parse(JSON.stringify(state)));
    this.redoStack = []; // Clear redo stack on new action

    // Limit history size
    if (this.historyStack.length > this.maxHistorySize) {
      this.historyStack.shift();
    }

    console.log(`[History] Saved state: ${description} (History size: ${this.historyStack.length})`);
  }

  // Undo last action
  undo(): HistoryState | null {
    if (this.historyStack.length <= 1) {
      console.log('[History] Cannot undo - at beginning of history');
      return null;
    }

    this.isProcessing = true;
    const previousState = this.historyStack.pop();
    if (previousState) {
      this.redoStack.push(previousState);
    }
    
    this.currentState = JSON.parse(JSON.stringify(this.historyStack[this.historyStack.length - 1]));
    this.isProcessing = false;

    console.log(`[History] Undo (History: ${this.historyStack.length}, Redo: ${this.redoStack.length})`);
    return this.currentState;
  }

  // Redo last undone action
  redo(): HistoryState | null {
    if (this.redoStack.length === 0) {
      console.log('[History] Cannot redo - at end of history');
      return null;
    }

    this.isProcessing = true;
    const nextState = this.redoStack.pop();
    if (nextState) {
      this.historyStack.push(nextState);
    }
    
    this.currentState = JSON.parse(JSON.stringify(nextState!));
    this.isProcessing = false;

    console.log(`[History] Redo (History: ${this.historyStack.length}, Redo: ${this.redoStack.length})`);
    return this.currentState;
  }

  // Check if undo is available
  canUndo(): boolean {
    return this.historyStack.length > 1;
  }

  // Check if redo is available
  canRedo(): boolean {
    return this.redoStack.length > 0;
  }

  // Get history stack size
  getHistorySize(): number {
    return this.historyStack.length;
  }

  // Get redo stack size
  getRedoSize(): number {
    return this.redoStack.length;
  }

  // Clear all history
  clear(): void {
    this.historyStack = [];
    this.redoStack = [];
    console.log('[History] History cleared');
  }

  // Start a batch of actions (for complex operations)
  startBatch(description: string = 'Batch Action'): void {
    this.actionBuffer = [];
    this.currentState = this.getCurrentState();
  }

  // Add action to current batch
  addToBatch(action: HistoryAction): void {
    this.actionBuffer.push(action);
  }

  // End batch and save single state
  endBatch(): void {
    if (this.actionBuffer.length > 0) {
      const newState = this.getCurrentState();
      this.saveState(newState, `Batch: ${this.actionBuffer.length} actions`);
      this.actionBuffer = [];
    }
  }

  // Compare two states for equality
  private statesEqual(state1: HistoryState, state2: HistoryState): boolean {
    // Compare elements
    if (state1.elements.length !== state2.elements.length) return false;
    
    for (let i = 0; i < state1.elements.length; i++) {
      const elem1 = state1.elements[i];
      const elem2 = state2.elements[i];
      
      if (elem1.id !== elem2.id) return false;
      
      // Compare relevant properties
      const keysToCompare = ['type', 'x', 'y', 'width', 'height', 'rotation', 'opacity', 'color', 'text', 'fillColor'];
      for (const key of keysToCompare) {
        if ((elem1 as any)[key] !== (elem2 as any)[key]) return false;
      }
    }

    // Compare background
    if (state1.backgroundColor !== state2.backgroundColor) return false;

    return true;
  }

  // Serialize history for localStorage
  serialize(): string {
    return JSON.stringify({
      history: this.historyStack,
      redo: this.redoStack,
      maxSize: this.maxHistorySize
    });
  }

  // Load history from serialized data
  deserialize(data: string): boolean {
    try {
      const parsed = JSON.parse(data);
      if (parsed.history && Array.isArray(parsed.history)) {
        this.historyStack = parsed.history;
        this.redoStack = parsed.redo || [];
        this.maxHistorySize = parsed.maxSize || 100;
        if (this.historyStack.length > 0) {
          this.currentState = this.historyStack[this.historyStack.length - 1];
        }
        console.log(`[History] Loaded ${this.historyStack.length} history states`);
        return true;
      }
    } catch (e) {
      console.error('[History] Failed to deserialize history:', e);
    }
    return false;
  }
}

// Canvas Element interface for history tracking
export interface CanvasElement {
  id: number;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity?: number;
  shadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  borderRadius?: number;
  locked?: boolean;
  visible?: boolean;
  filter?: string;
  text?: string;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  fontWeight?: string;
  fontStyle?: string;
  textDecoration?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  shapeType?: string;
  fillColor?: string;
  strokeColor?: string;
  strokeWidth?: number;
  src?: string;
  // Advanced properties
  layerId?: string;
  groupId?: string;
  layerOrder?: number;
  blendMode?: string;
  letterSpacing?: number;
  lineHeight?: number;
  textShadow?: {
    color: string;
    blur: number;
    offsetX: number;
    offsetY: number;
  };
  textStroke?: {
    color: string;
    width: number;
  };
  gradient?: {
    type: 'linear' | 'radial';
    colors: string[];
    angle?: number;
  };
  maskShape?: string;
  points?: { x: number; y: number }[];
  brushSettings?: {
    size: number;
    color: string;
    hardness: number;
  };
}

// Singleton instance
let historyManagerInstance: HistoryManager | null = null;

export function getHistoryManager(initialState?: HistoryState): HistoryManager {
  if (!historyManagerInstance && initialState) {
    historyManagerInstance = new HistoryManager(initialState);
  }
  return historyManagerInstance!;
}

export function resetHistoryManager(initialState: HistoryState): HistoryManager {
  historyManagerInstance = new HistoryManager(initialState);
  return historyManagerInstance;
}

export default HistoryManager;

