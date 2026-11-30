import { I18nProvider, useI18n } from "@/i18n";
import { LandingPage } from "@/pages/LandingPage";
import { LegalPage } from "@/pages/LegalPage";

function AppContent() {
  const { page } = useI18n();
  if (page === "home") {
    return <LandingPage />;
  }
  return <LegalPage kind={page} />;
}

export function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
