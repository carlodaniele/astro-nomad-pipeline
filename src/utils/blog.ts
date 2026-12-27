export function getBlogPostSlug(id: string): string {
	return id.slice(id.lastIndexOf('/') + 1);
}

export function getBlogPostUrl(id: string): string {
	return `/blog/${getBlogPostSlug(id)}/`;
}
