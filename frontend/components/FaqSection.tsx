"use client";

import { useState } from "react";

const faqItems = [
  {
    question:
      "How is Houseziffy the best platform for selling or purchasing my property?",
    answer:
      "Here, your property undergoes expert evaluation and document verification. Rather than a restricted environment, you get access to an expanded market with a wide range of options, ensuring transparency between the seller and the buyer.",
  },
  {
    question: "How much will I have to pay for brokerage services?",
    answer: "Our service is brokerage-free and hassle-free.",
  },
  {
    question: "What is the procedure for evaluating a property?",
    answer:
      "The value of any property depends on many factors, such as its location, floor, orientation, and much more. That is why we first visit the property, and its value is determined based on that.",
  },
  {
    question: "Why is it necessary to renovate the property?",
    answer:
      "Since our properties are for resale, we make them look eye-catching and appealing so that they attract as many buyers as possible, helping us secure a good deal in a short amount of time.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-[900px]">
        <div className="mb-8 text-center sm:mb-10">
          <h2 className="text-2xl font-semibold tracking-tight text-[#172c42] sm:text-3xl">
            Frequently Asked Questions
          </h2>
          <div
            aria-hidden="true"
            className="mx-auto mt-3 h-1 w-12 rounded-full bg-[#d6a85f]"
          />
          <p className="mt-4 text-sm leading-6 text-gray-600 sm:text-base">
            Find clear answers to common questions about buying and selling with
            Houseziffy.
          </p>
        </div>

        <div className="space-y-3">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            const questionId = `faq-question-${index}`;
            const answerId = `faq-answer-${index}`;

            return (
              <article
                key={item.question}
                className="overflow-hidden rounded-xl border border-[#e7e5e4] bg-white shadow-sm"
              >
                <h3>
                  <button
                    id={questionId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={answerId}
                    onClick={() =>
                      setOpenIndex((current) =>
                        current === index ? null : index
                      )
                    }
                    className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left text-sm font-semibold text-[#172c42] transition hover:text-[#9b6b2e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#d6a85f] sm:px-6 sm:py-6 sm:text-base"
                  >
                    <span>{item.question}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      className={`h-5 w-5 shrink-0 text-[#9b6b2e] transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className={`grid transition-[grid-template-rows] duration-300 ease-in-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="min-h-0 overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-7 text-gray-600 sm:px-6 sm:pb-6 sm:text-base">
                      {item.answer}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
