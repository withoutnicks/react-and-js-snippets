import preact from '@astrojs/preact';
import { defineConfig } from 'astro/config';

export default defineConfig({
	site: 'https://withoutnicks.github.io/react-and-js-snippets/',
	integrations: [preact()],
});
