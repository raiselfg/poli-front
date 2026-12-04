import { ChevronDown } from 'lucide-react';
import { heading, wrap } from '../landing-styles';
import { faqItems } from './faq-items';

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={`${wrap} py-section scroll-mt-6`}
    >
      <h2 id="faq-title" className={`${heading} mb-6 max-w-3xl sm:mb-9`}>
        Частые вопросы
      </h2>
      <div className="space-y-3">
        {faqItems.map(({ question, answer }) => (
          <details
            key={question}
            className="group rounded-panel border-line bg-surface border"
          >
            <summary className="text-ink flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-base leading-snug font-bold sm:px-6 sm:py-5 sm:text-lg [&::-webkit-details-marker]:hidden">
              <span>{question}</span>
              <ChevronDown
                size={20}
                aria-hidden="true"
                className="text-accent-ink shrink-0 group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-300"
              />
            </summary>
            <p className="text-ink-muted border-line border-t px-5 py-4 text-sm leading-relaxed sm:px-6 sm:py-5 sm:text-base">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
