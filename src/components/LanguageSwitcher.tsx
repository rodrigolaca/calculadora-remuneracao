import { useTranslation } from 'react-i18next';

export default function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLng = i18n.language === 'pt-BR' ? 'en-US' : 'pt-BR';
    i18n.changeLanguage(newLng);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="btn-secondary"
    >
      {i18n.language === 'pt-BR' ? '🇺🇸 EN' : '🇧🇷 PT'}
    </button>
  );
}
