/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional POST endpoint for the contact form (Formspree, Basin, serverless function…). */
  readonly VITE_CONTACT_ENDPOINT?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
