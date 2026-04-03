export const clerkAppearance = {
  variables: {
    colorPrimary: "#16a34a",
    colorBackground: "#ffffff",
    colorText: "#0f2a22",
    colorInputBackground: "rgba(255,255,255,0.72)",
    colorInputText: "#0f2a22",
    borderRadius: "1rem",
  },
  elements: {
    rootBox: "w-full",
    cardBox: "w-full shadow-none",
    card: "w-full border-0 bg-transparent p-0 shadow-none",
    headerTitle:
      "font-[var(--font-heading)] text-3xl font-semibold tracking-tight text-foreground",
    headerSubtitle: "text-muted-foreground",
    socialButtonsBlockButton:
      "h-11 rounded-2xl border border-white/10 bg-background/70 text-foreground shadow-none transition hover:bg-secondary",
    socialButtonsBlockButtonText: "font-medium text-foreground",
    dividerLine: "bg-border",
    dividerText: "text-muted-foreground",
    formFieldLabel: "text-sm font-medium text-foreground",
    formFieldInput:
      "h-11 rounded-2xl border border-input bg-background/70 text-foreground shadow-none focus:ring-2 focus:ring-ring",
    formButtonPrimary:
      "h-11 rounded-2xl bg-primary text-primary-foreground shadow-glow hover:bg-primary/90",
    footerActionText: "text-muted-foreground",
    footerActionLink: "font-medium text-primary hover:text-primary/80",
    formResendCodeLink: "text-primary hover:text-primary/80",
    identityPreviewText: "text-foreground",
    identityPreviewEditButton: "text-primary hover:text-primary/80",
    alertText: "text-sm",
  },
};
