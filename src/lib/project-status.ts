export const PROJECT_STATUSES = ["production", "demo", "open-source", "private"] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  production: "En producción",
  demo: "Demo",
  "open-source": "Código abierto",
  private: "Privado",
};
