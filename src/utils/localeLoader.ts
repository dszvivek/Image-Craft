import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import metadataEn from '../routes/metadata.json';

export type SupportedLocale = 'en' | 'es' | 'pt' | 'hi' | 'fr' | 'de';

export interface RouteMetaEntry {
  title: string;
  description: string;
  howTo?: Array<{ name: string; text: string }>;
  features?: string[];
  schema?: Record<string, any>;
}

const localeCache: Partial<Record<SupportedLocale, Record<string, RouteMetaEntry>>> = {
  en: metadataEn as Record<string, RouteMetaEntry>,
};

export function parseRouteLocale(pathname: string): { locale: SupportedLocale; cleanPath: string; lookupKey: string } {
  let cleanPath = pathname;
  if (cleanPath.endsWith('/')) cleanPath = cleanPath.slice(0, -1);
  if (cleanPath.startsWith('/')) cleanPath = cleanPath.slice(1);
  const parts = cleanPath.split('/');
  const first = parts[0] as SupportedLocale;
  const isLocalized = ['es', 'pt', 'hi', 'fr', 'de'].includes(first);
  const locale: SupportedLocale = isLocalized ? first : 'en';
  const lookupKey = isLocalized ? (parts.slice(1).join('/') || '') : cleanPath;
  return { locale, cleanPath, lookupKey };
}

export async function loadLocaleMetadata(locale: SupportedLocale): Promise<Record<string, RouteMetaEntry>> {
  if (localeCache[locale]) {
    return localeCache[locale]!;
  }
  let mod: { default: Record<string, RouteMetaEntry> };
  switch (locale) {
    case 'es':
      mod = await import('../locales/es.json');
      break;
    case 'pt':
      mod = await import('../locales/pt.json');
      break;
    case 'hi':
      mod = await import('../locales/hi.json');
      break;
    case 'fr':
      mod = await import('../locales/fr.json');
      break;
    case 'de':
      mod = await import('../locales/de.json');
      break;
    default:
      return localeCache.en!;
  }
  localeCache[locale] = mod.default;
  return mod.default;
}

export function getCachedLocaleMetadata(locale: SupportedLocale): Record<string, RouteMetaEntry> | null {
  return localeCache[locale] || null;
}

export function useLocalizedRouteMeta() {
  const location = useLocation();
  const { locale, cleanPath, lookupKey } = parseRouteLocale(location.pathname);
  const [dict, setDict] = useState<Record<string, RouteMetaEntry> | null>(() => getCachedLocaleMetadata(locale));

  useEffect(() => {
    let active = true;
    const cached = getCachedLocaleMetadata(locale);
    if (cached) {
      setDict(cached);
      return;
    }
    loadLocaleMetadata(locale).then((loaded) => {
      if (active) setDict(loaded);
    });
    return () => {
      active = false;
    };
  }, [locale]);

  const meta = dict?.[lookupKey] || (locale === 'en' ? (metadataEn as Record<string, RouteMetaEntry>)[cleanPath] : undefined);
  return { locale, cleanPath, lookupKey, meta, isLoaded: dict !== null };
}

export const GUIDE_UI_COPY: Record<
  SupportedLocale,
  {
    badge: string;
    howToTitlePrefix: string;
    instructionsHeading: string;
    featuresHeading: string;
    faqHeading: string;
    privacyPill: string;
    dropCta: string;
    dropRelease: string;
    dropHint: string;
    localRamTag: string;
  }
> = {
  en: {
    badge: 'User Guide & FAQs',
    howToTitlePrefix: 'How to Use',
    instructionsHeading: 'Quick Instructions',
    featuresHeading: 'Core Features & Advantages',
    faqHeading: 'Frequently Asked Questions',
    privacyPill: '100% On-Device & Free',
    dropCta: 'Select Local File',
    dropRelease: 'Release to open in studio',
    dropHint: 'Drag & drop files here, paste (Ctrl+V), or click to browse',
    localRamTag: '100% In-RAM Local',
  },
  es: {
    badge: 'Guía de Uso y Preguntas Frecuentes',
    howToTitlePrefix: 'Cómo Usar',
    instructionsHeading: 'Instrucciones Paso a Paso',
    featuresHeading: 'Características Principales y Seguridad',
    faqHeading: 'Preguntas Frecuentes',
    privacyPill: '100% Local y Gratis',
    dropCta: 'Seleccionar Archivo Local',
    dropRelease: 'Suelta el archivo aquí',
    dropHint: 'Arrastra tus archivos aquí, pega (Ctrl+V) o haz clic para explorar',
    localRamTag: '100% Local sin Subidas',
  },
  pt: {
    badge: 'Guia do Usuário e Perguntas Frequentes',
    howToTitlePrefix: 'Como Usar',
    instructionsHeading: 'Instruções Passo a Passo',
    featuresHeading: 'Recursos Principais e Segurança',
    faqHeading: 'Perguntas Frequentes',
    privacyPill: '100% Local e Gratuito',
    dropCta: 'Selecionar Arquivo Local',
    dropRelease: 'Solte o arquivo aqui',
    dropHint: 'Arraste arquivos aqui, cole (Ctrl+V) ou clique para selecionar',
    localRamTag: '100% Local sem Uploads',
  },
  hi: {
    badge: 'आसान गाइड और सवाल-जवाब',
    howToTitlePrefix: 'कैसे इस्तेमाल करें:',
    instructionsHeading: 'स्टेप-बाय-स्टेप गाइड',
    featuresHeading: 'प्रमुख विशेषताएं और सुरक्षा',
    faqHeading: 'अक्सर पूछे जाने वाले सवाल (FAQ)',
    privacyPill: '100% सुरक्षित व फ्री',
    dropCta: 'फाइल चुनें (Select File)',
    dropRelease: 'खोलने के लिए यहाँ छोड़ें',
    dropHint: 'फाइल यहाँ ड्रॉप करें, पेस्ट (Ctrl+V) करें या क्लिक करके चुनें',
    localRamTag: '100% लोकल • ज़ीरो अपलोड',
  },
  fr: {
    badge: 'Guide d’Utilisation & FAQ',
    howToTitlePrefix: 'Comment Utiliser',
    instructionsHeading: 'Mode d’Emploi Étape par Étape',
    featuresHeading: 'Fonctionnalités Clés et Confidentialité',
    faqHeading: 'Foire Aux Questions',
    privacyPill: '100% Local et Gratuit',
    dropCta: 'Choisir un Fichier Local',
    dropRelease: 'Relâchez pour ouvrir',
    dropHint: 'Glissez-déposez vos fichiers ici, collez (Ctrl+V) ou cliquez pour parcourir',
    localRamTag: '100% Local • Zéro Upload',
  },
  de: {
    badge: 'Anleitung & Häufige Fragen',
    howToTitlePrefix: 'So Funktioniert',
    instructionsHeading: 'Schritt-für-Schritt-Anleitung',
    featuresHeading: 'Wichtige Funktionen & Datenschutz',
    faqHeading: 'Häufig Gestellte Fragen',
    privacyPill: '100% Lokal & Kostenlos',
    dropCta: 'Lokale Datei Auswählen',
    dropRelease: 'Zum Öffnen loslassen',
    dropHint: 'Dateien hierher ziehen, einfügen (Strg+V) oder zum Auswählen klicken',
    localRamTag: '100% Lokal • Kein Upload',
  },
};

export function getLocalizedToolFaqs(locale: SupportedLocale, toolName: string): Array<{ q: string; a: string }> {
  switch (locale) {
    case 'es':
      return [
        {
          q: `¿${toolName} es 100% gratis y seguro?`,
          a: `Sí, ${toolName} en ImagePlumber es completamente gratuito sin suscripciones, marcas de agua ni límites de uso. Tus archivos nunca salen de tu dispositivo.`,
        },
        {
          q: '¿Mis archivos o fotos se suben a la nube?',
          a: 'No. Todo el procesamiento se realiza 100% de forma local en tu navegador web utilizando WebAssembly y JavaScript. Ningún dato se transfiere ni se almacena en servidores.',
        },
        {
          q: '¿Funciona en dispositivos móviles y sin conexión?',
          a: 'Sí. Una vez cargada la página en tu navegador, funciona en teléfonos, tabletas y ordenadores directamente en la memoria local.',
        },
      ];
    case 'pt':
      return [
        {
          q: `O ${toolName} é 100% gratuito e seguro?`,
          a: `Sim, o ${toolName} no ImagePlumber é totalmente gratuito, sem assinaturas, sem marcas d'água e sem limites de arquivos. Seus dados permanecem privados.`,
        },
        {
          q: 'Meus arquivos são enviados para algum servidor externo?',
          a: 'Não. Todas as conversões e processamentos ocorrem diretamente na memória do seu navegador através de WebAssembly. Zero arquivos enviados à nuvem.',
        },
        {
          q: 'Posso utilizar esta ferramenta no celular?',
          a: 'Sim! O ImagePlumber é totalmente compatível com navegadores em smartphones (Android, iOS), tablets e computadores.',
        },
      ];
    case 'hi':
      return [
        {
          q: `क्या ${toolName} पूरी तरह फ्री और सुरक्षित है?`,
          a: `हाँ, ImagePlumber पर ${toolName} 100% मुफ्त है। बिना किसी सब्सक्रिप्शन, वॉटरमार्क या रजिस्ट्रेशन के आप इसे जितनी बार चाहें इस्तेमाल कर सकते हैं।`,
        },
        {
          q: 'क्या मेरी फोटो या डॉक्यूमेंट्स सर्वर पर अपलोड होते हैं?',
          a: 'बिल्कुल नहीं। सभी कार्य सीधे आपके वेब ब्राउज़र में WebAssembly और लोकल डिवाइस मेमोरी में होते हैं। आपका डेटा कभी भी सर्वर पर नहीं भेजा जाता।',
        },
        {
          q: 'क्या यह मोबाइल और कंप्यूटर दोनों पर काम करता है?',
          a: 'हाँ, यह टूल स्मार्टफोन (Android, iPhone), टैबलेट और लैपटॉप/PC के सभी मॉडर्न ब्राउज़रों पर पूरी स्पीड से चलता है।',
        },
      ];
    case 'fr':
      return [
        {
          q: `L'outil ${toolName} est-il totalement gratuit ?`,
          a: `Oui, ${toolName} sur ImagePlumber est 100% gratuit, sans abonnement, sans filigrane et sans limite de fichiers. Vos documents restent entièrement privés.`,
        },
        {
          q: 'Mes photos ou documents sont-ils téléversés sur un serveur ?',
          a: 'Non. Tous les calculs s’exécutent localement dans le bac à sable de votre navigateur grâce à WebAssembly. Aucun fichier n’est transféré ni stocké sur le cloud.',
        },
        {
          q: 'Cette application fonctionne-t-elle sur mobile et tablette ?',
          a: 'Oui, ImagePlumber est optimisé pour les smartphones (iOS, Android), les tablettes et les ordinateurs de bureau.',
        },
      ];
    case 'de':
      return [
        {
          q: `Ist ${toolName} wirklich kostenlos und sicher?`,
          a: `Ja, ${toolName} auf ImagePlumber ist zu 100% kostenlos ohne Abonnements, ohne Wasserzeichen und ohne Registrierung. Ihre Privatsphäre bleibt geschützt.`,
        },
        {
          q: 'Werden meine Bilder oder Dokumente auf Server hochgeladen?',
          a: 'Nein. Alle Vorgänge laufen vollständig lokal im Arbeitsspeicher Ihres Browsers mittels WebAssembly und Canvas ab. Keine Cloud-Übertragung.',
        },
        {
          q: 'Funktioniert das Tool auch auf Smartphones?',
          a: 'Ja, ImagePlumber ist für Mobiltelefone (iOS, Android), Tablets sowie Desktop-Computer gleichermaßen optimiert.',
        },
      ];
    default:
      return [];
  }
}
