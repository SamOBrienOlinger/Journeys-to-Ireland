import type { ReactNode } from "react";
import { ui, type Language } from "./i18n";

const enlargeQr: Record<Language, string> = {
  en: "Enlarge QR code",
  ga: "Méadaigh an cód QR",
  ar: "تكبير رمز الاستجابة السريعة",
  zh: "放大二维码",
  fr: "Agrandir le code QR",
  pt: "Ampliar o código QR",
  es: "Ampliar el código QR",
  nl: "QR-code vergroten",
  fa: "بزرگ‌نمایی کد QR",
  xh: "Yandisa ikhowudi ye-QR",
  ln: "Kómisá kode QR monene",
  yo: "Mú kóòdù QR tóbi sí i",
  sw: "Kuza msimbo wa QR",
  tr: "QR kodunu büyüt",
  ps: "د QR کوډ لوی کړئ",
};

type FooterCreditsProps = {
  language: Language;
  rootPrefix: string;
  children: ReactNode;
};

export function FooterCredits({ language, rootPrefix, children }: FooterCreditsProps) {
  const qr = rootPrefix + "images/journeys-to-ireland-qr.svg";
  const label = ui[language].siteName + " – " + enlargeQr[language];
  return (
    <div className="footer-credits">
      <div>
        <p>{children}</p>
        <p className="site-footer-copyright">{ui[language].copyright}</p>
      </div>
      <a className="footer-qr" href={qr} target="_blank" rel="noopener noreferrer" title={label}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Serve the same crisp SVG on the static site and in the enlarged view. */}
        <img src={qr} width={82} height={82} alt={label} />
      </a>
    </div>
  );
}
