export interface Prioritized {
	priority: number;
}

type heap_item<T> = {
	item: T;
	priority: number;
};

export class PriorityQueue<T> {
	private heap: heap_item<T>[] = [];

	size(): number {
		return this.heap.size();
	}

	isEmpty(): boolean {
		return this.heap.size() === 0;
	}

	peek(): T | undefined {
		return this.heap[0].item;
	}

	push(item: T, priority: number): void {
		this.heap.push({ item: item, priority: priority });
		this.bubbleUp(this.heap.size() - 1);
	}

	pop(): T | undefined {
		if (this.heap.size() === 0) return undefined;
		if (this.heap.size() === 1) return this.heap.pop()?.item;

		const top = this.heap[0];
		this.heap[0] = this.heap.pop()!;
		this.bubbleDown(0);
		return top.item;
	}

	private bubbleUp(index: number): void {
		while (index > 0) {
			const parent = math.floor((index - 1) / 2);

			if (this.heap[index].priority <= this.heap[parent].priority) {
				break;
			}

			this.swap(index, parent);
			index = parent;
		}
	}

	private bubbleDown(index: number): void {
		const length = this.heap.size();

		while (true) {
			const left = index * 2 + 1;
			const right = index * 2 + 2;
			let largest = index;

			if (left < length && this.heap[left].priority > this.heap[largest].priority) {
				largest = left;
			}

			if (right < length && this.heap[right].priority > this.heap[largest].priority) {
				largest = right;
			}

			if (largest === index) break;

			this.swap(index, largest);
			index = largest;
		}
	}

	private swap(i: number, j: number): void {
		[this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
	}
}
