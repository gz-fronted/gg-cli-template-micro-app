import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import packageJson from '../package.json' with { type: 'json' };

function sha256(content: string | Uint8Array): string {
  return createHash('sha256').update(content).digest('hex');
}

export function appVersionReporting(): Plugin {
  const { name } = packageJson;
  let config: ResolvedConfig;
  return {
    name: 'app-version-reporting',
    apply: 'build',
    enforce: 'post',
    configResolved(resolved) {
      config = resolved;
    },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const html = bundle['index.html'];
        if (
          html?.type !== 'asset' ||
          typeof html.source !== 'string' ||
          !html.source.includes('<head>')
        ) {
          this.error('Version reporting requires an HTML entry with a head element');
        }

        // Public files are copied by Vite outside the output bundle.
        const hashes = new Map<string, string>();
        if (config.publicDir && config.build.copyPublicDir && existsSync(config.publicDir)) {
          const walk = async (relative: string): Promise<void> => {
            const folder = path.join(config.publicDir, relative);
            for (const item of await readdir(folder, { withFileTypes: true })) {
              const file = path.posix.join(relative, item.name);
              if (item.isDirectory()) await walk(file);
              else hashes.set(file, sha256(await readFile(path.join(config.publicDir, file))));
            }
          };
          await walk('');
        }
        for (const file of Object.values(bundle)) {
          hashes.set(file.fileName, sha256(file.type === 'chunk' ? file.code : file.source));
        }
        const files = [...hashes.keys()]
          .filter(
            (file) => file !== 'version.json' && file !== 'stats.html' && !file.endsWith('.map'),
          )
          .sort();
        const buildId = sha256(JSON.stringify(files.map((file) => [file, hashes.get(file)])));
        const version = JSON.stringify({ name, buildId, buildTime: new Date().toISOString() });
        // Garfish gives all scripts of this mount the same instance-local exports object.
        const script = `if (typeof __GARFISH_EXPORTS__ === "object" && __GARFISH_EXPORTS__) __GARFISH_EXPORTS__.appBuildVersion = ${version};\n`;
        const filename = `assets/version-${sha256(script).slice(0, 16)}.js`;
        this.emitFile({ type: 'asset', fileName: filename, source: script });
        this.emitFile({ type: 'asset', fileName: 'version.json', source: version + '\n' });
        html.source = html.source.replace(
          '<head>',
          `<head>\n    <script src="${config.base}${filename}"></script>`,
        );
      },
    },
  };
}
