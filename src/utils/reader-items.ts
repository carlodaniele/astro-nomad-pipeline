export type ReaderAnchor = {
	sectionId: string;
	sectionTitle: string;
	quote?: string;
	prefix?: string;
	suffix?: string;
};

type ReaderItemBase = {
	id: string;
	pagePath: string;
	pageTitle: string;
	anchor: ReaderAnchor;
	createdAt: string;
};

export type BookmarkItem = ReaderItemBase & {
	kind: 'bookmark';
};

export type AnnotationItem = ReaderItemBase & {
	kind: 'annotation';
	note: string;
};

export type ReaderItem = BookmarkItem | AnnotationItem;

const STORAGE_KEY = 'astro-nomad.reader-items.v1';

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function isReaderAnchor(value: unknown): value is ReaderAnchor {
	return (
		isRecord(value) &&
		typeof value.sectionId === 'string' &&
		typeof value.sectionTitle === 'string' &&
		(value.quote === undefined || typeof value.quote === 'string') &&
		(value.prefix === undefined || typeof value.prefix === 'string') &&
		(value.suffix === undefined || typeof value.suffix === 'string')
	);
}

function isReaderItem(value: unknown): value is ReaderItem {
	if (
		!isRecord(value) ||
		typeof value.id !== 'string' ||
		typeof value.pagePath !== 'string' ||
		typeof value.pageTitle !== 'string' ||
		typeof value.createdAt !== 'string' ||
		!isReaderAnchor(value.anchor)
	) {
		return false;
	}

	return (
		value.kind === 'bookmark' ||
		(value.kind === 'annotation' && typeof value.note === 'string')
	);
}

export function getReaderItems(): ReaderItem[] {
	const storedItems = localStorage.getItem(STORAGE_KEY);
	if (storedItems === null) {
		return [];
	}

	const parsedItems: unknown = JSON.parse(storedItems);
	if (!Array.isArray(parsedItems) || !parsedItems.every(isReaderItem)) {
		throw new Error('I dati salvati per la lettura non hanno un formato valido.');
	}

	return parsedItems;
}

export function saveBookmark(
	input: Omit<BookmarkItem, 'id' | 'kind' | 'createdAt'>,
): ReaderItem[] {
	const items = getReaderItems();
	const existingBookmark = items.find(
		(item) =>
			item.kind === 'bookmark' &&
			item.pagePath === input.pagePath &&
			item.anchor.sectionId === input.anchor.sectionId,
	);
	const bookmark: BookmarkItem = {
		...input,
		id: existingBookmark?.id ?? globalThis.crypto.randomUUID(),
		kind: 'bookmark',
		createdAt: existingBookmark?.createdAt ?? new Date().toISOString(),
	};
	const nextItems = existingBookmark
		? items.map((item) => (item.id === existingBookmark.id ? bookmark : item))
		: [...items, bookmark];

	localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
	return nextItems;
}

export function removeReaderItem(id: string): ReaderItem[] {
	const items = getReaderItems();
	const nextItems = items.filter((item) => item.id !== id);

	if (nextItems.length !== items.length) {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(nextItems));
	}

	return nextItems;
}
