import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type SnippetFocus = 'ts' | 'react' | 'global';

export type SnippetItem = {
	action: string;
	description: string;
	focus: SnippetFocus;
	id: string;
	prefix: string;
	prefixes: string[];
	result: string;
};

type RawSnippet = {
	body: string[];
	description: string;
	prefix: string | string[];
};

type SourceConfig = {
	file: string;
	focus: SnippetFocus;
};

const SNIPPET_SOURCES: SourceConfig[] = [
	{ file: 'global.code-snippets', focus: 'global' },
	{ file: 'react.code-snippets', focus: 'react' },
	{ file: 'ts.code-snippets', focus: 'ts' },
];

function parseSnippetFile(file: string) {
	const sourcePath = join(process.cwd(), '..', 'vscode', file);
	const raw = readFileSync(sourcePath, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
	return JSON.parse(raw) as Record<string, RawSnippet>;
}

function normalizePlaceholders(value: string) {
	return value
		.replace(/\$\{\d+:([^}]+)\}/g, '$1')
		.replace(/\$\{\d+\}/g, '')
		.replace(/\$0/g, '')
		.replace(/\t/g, '  ');
}

function buildResult(body: string[]) {
	const normalized = body.map((line) => normalizePlaceholders(line).replace(/\s+$/g, ''));
	const compact = normalized.join('\n').trim();

	return compact || '...';
}

function buildSnippetItems() {
	const items = new Map<string, SnippetItem>();

	for (const { file, focus } of SNIPPET_SOURCES) {
		const snippets = parseSnippetFile(file);

		for (const [action, snippet] of Object.entries(snippets)) {
			const prefixes = Array.isArray(snippet.prefix) ? snippet.prefix : [snippet.prefix];
			const key = `${focus}:${prefixes[0]}`;

			// The same prefix can exist twice with different scopes (JSX and TSX).
			// Keep the last one: React previews are highlighted as TSX.
			items.set(key, {
				action,
				description: snippet.description,
				focus,
				id: `${focus}-${prefixes[0]}`,
				prefix: prefixes[0],
				prefixes,
				result: buildResult(snippet.body),
			} satisfies SnippetItem);
		}
	}

	return [...items.values()];
}

export const snippetItems = buildSnippetItems();
