// Type definitions for Tailwind CSS
declare module '*.css' {
  const content: { [className: string]: string };
  export default content;
}

declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}

// Add type declarations for CSS modules
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}

// Add type declarations for CSS files
declare module '*.css' {
  const content: string;
  export default content;
}

// Add type declarations for Tailwind directives
declare module 'tailwindcss' {
  interface TailwindConfig {
    content: string[];
    theme: {
      extend: Record<string, unknown>;
    };
    plugins: unknown[];
  }

  const config: TailwindConfig;
  export = config;
}

// Add type declarations for PostCSS
declare module 'postcss' {
  interface ProcessOptions {
    from?: string;
    to?: string;
    map?: boolean | object;
  }

  interface Plugin {
    (opts?: object): Processor;
    postcss: true;
  }

  interface Processor {
    process(css: string, opts?: ProcessOptions): Promise<Result>;
    use(plugin: Plugin): Processor;
  }

  interface Result {
    css: string;
    map: unknown;
    messages: unknown[];
    processor: Processor;
    opts: ProcessOptions;
    root: unknown;
  }
}
