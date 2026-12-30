"use client";
import { useEffect, useRef, useState } from "react";
import { PandaFace } from "./art";

/**
 * Ilova ochilishidagi belgi: 口 yozilgan katakcha chiqadi, ustidan panda mo‘ralaydi, tik chiziq tushib 中 bo‘ladi, yonida ilova nomi.
 * U sahifaning o‘zida (HTML) keladi, shuning uchun kod yuklanayotgan vaqtdayoq o‘ynaydi. Harakati: app/motion.css, jami 800 ms.
 * Iyeroglif shrift emas, chizma (app/icon.svg dagidek): shrift yuklanishini kutmaydi.
 */
export default function Splash() {
  const [step, setStep] = useState<"logo" | "open" | "done">("logo");
  const logo = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Belgi kod yuklanmasdan o‘ynay boshlaydi, shuning uchun vaqt animatsiyaning o‘zidan olinadi: tugab bo‘lgan bo‘lsa, kutilmaydi
    const open = () => setStep((s) => (s === "logo" ? "open" : s));
    Promise.resolve(logo.current?.getAnimations?.()[0]?.finished).then(open, open);
    const late = setTimeout(() => setStep("done"), 1500); // animatsiya hodisasi kelmay qolsa ham, ilova yopiq qolmasin
    return () => clearTimeout(late);
  }, []);
  if (step === "done") return null;
  return (
    <div className={`splash${step === "open" ? " open" : ""}`} aria-hidden onAnimationEnd={(e) => { if (e.animationName === "vanish") setStep("done"); }}>
      <div className="splash-logo" ref={logo}>
        <div className="splash-mark">
          <span className="splash-panda"><PandaFace size={100} /></span>
          <span className="splash-tile">
            <svg viewBox="0 0 64 64"><path d="M32 5v54M5 32h54" stroke="#dba9a8" strokeWidth="1.5" strokeDasharray="3 3" /><path d="M16 22h32v19H16z" fill="none" stroke="#b8272c" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <svg className="splash-stroke" viewBox="0 0 64 64"><path d="M32 11v43" stroke="#b8272c" strokeWidth="5.5" strokeLinecap="round" /></svg>
          </span>
        </div>
        <b><span>Soliha</span><span>Chinese</span></b>
      </div>
      <i />
    </div>
  );
}
