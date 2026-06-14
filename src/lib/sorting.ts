// Sorting algorithms instrumented to emit animation frames and op counts.
// Each returns the final sorted array plus the frames a UI can play back.

export interface SortFrame {
  array: number[];
  // indices the algorithm is comparing / has just written, for highlighting
  active: number[];
}

export interface SortResult {
  sorted: number[];
  frames: SortFrame[];
  comparisons: number;
  swaps: number;
}

class Tracker {
  comparisons = 0;
  swaps = 0;
  frames: SortFrame[] = [];
  constructor(public arr: number[]) {
    this.snapshot([]);
  }
  snapshot(active: number[]): void {
    this.frames.push({ array: [...this.arr], active });
  }
  compare(): void {
    this.comparisons++;
  }
  swap(i: number, j: number): void {
    [this.arr[i], this.arr[j]] = [this.arr[j], this.arr[i]];
    this.swaps++;
    this.snapshot([i, j]);
  }
  set(i: number, value: number): void {
    this.arr[i] = value;
    this.snapshot([i]);
  }
  result(): SortResult {
    return { sorted: [...this.arr], frames: this.frames, comparisons: this.comparisons, swaps: this.swaps };
  }
}

export function bubbleSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  const n = t.arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      t.compare();
      if (t.arr[j] > t.arr[j + 1]) t.swap(j, j + 1);
    }
  }
  return t.result();
}

export function insertionSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  for (let i = 1; i < t.arr.length; i++) {
    const value = t.arr[i];
    let j = i - 1;
    while (j >= 0) {
      t.compare();
      if (t.arr[j] <= value) break;
      t.set(j + 1, t.arr[j]);
      j--;
    }
    t.set(j + 1, value);
  }
  return t.result();
}

export function selectionSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  const n = t.arr.length;
  for (let i = 0; i < n - 1; i++) {
    let min = i;
    for (let j = i + 1; j < n; j++) {
      t.compare();
      if (t.arr[j] < t.arr[min]) min = j;
    }
    if (min !== i) t.swap(i, min);
  }
  return t.result();
}

export function quickSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    const pivot = t.arr[hi];
    let i = lo;
    for (let j = lo; j < hi; j++) {
      t.compare();
      if (t.arr[j] < pivot) {
        if (i !== j) t.swap(i, j);
        i++;
      }
    }
    if (i !== hi) t.swap(i, hi);
    sort(lo, i - 1);
    sort(i + 1, hi);
  };
  sort(0, t.arr.length - 1);
  return t.result();
}

export function mergeSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  const aux: number[] = new Array(t.arr.length);
  const merge = (lo: number, mid: number, hi: number): void => {
    for (let k = lo; k <= hi; k++) aux[k] = t.arr[k];
    let i = lo;
    let j = mid + 1;
    for (let k = lo; k <= hi; k++) {
      if (i > mid) {
        t.set(k, aux[j++]);
      } else if (j > hi) {
        t.set(k, aux[i++]);
      } else {
        t.compare();
        if (aux[i] <= aux[j]) t.set(k, aux[i++]);
        else t.set(k, aux[j++]);
      }
    }
  };
  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    const mid = (lo + hi) >> 1;
    sort(lo, mid);
    sort(mid + 1, hi);
    merge(lo, mid, hi);
  };
  sort(0, t.arr.length - 1);
  return t.result();
}

export function heapSort(input: number[]): SortResult {
  const t = new Tracker([...input]);
  const n = t.arr.length;
  const siftDown = (start: number, end: number): void => {
    let root = start;
    for (;;) {
      const child = 2 * root + 1;
      if (child > end) break;
      let swapIdx = root;
      t.compare();
      if (t.arr[swapIdx] < t.arr[child]) swapIdx = child;
      if (child + 1 <= end) {
        t.compare();
        if (t.arr[swapIdx] < t.arr[child + 1]) swapIdx = child + 1;
      }
      if (swapIdx === root) break;
      t.swap(root, swapIdx);
      root = swapIdx;
    }
  };
  for (let start = (n - 2) >> 1; start >= 0; start--) siftDown(start, n - 1);
  for (let end = n - 1; end > 0; end--) {
    t.swap(0, end);
    siftDown(0, end - 1);
  }
  return t.result();
}

export const SORTERS = {
  bubble: { label: "Bubble Sort", fn: bubbleSort, complexity: "O(n²)" },
  insertion: { label: "Insertion Sort", fn: insertionSort, complexity: "O(n²)" },
  selection: { label: "Selection Sort", fn: selectionSort, complexity: "O(n²)" },
  quick: { label: "Quicksort", fn: quickSort, complexity: "O(n log n) avg" },
  merge: { label: "Merge Sort", fn: mergeSort, complexity: "O(n log n)" },
  heap: { label: "Heap Sort", fn: heapSort, complexity: "O(n log n)" },
} as const;

export type SorterKey = keyof typeof SORTERS;
