import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";

import { Icon } from "@/components/ui/icon";
import { B2bRequestForm } from "@/features/business/components/b2b-request-form";
import {
  type PartnerPortalLinks,
  partnerPortalLinks,
} from "@/features/business/partner-portal";
import { getCustomerAccount } from "@/features/customer-account/queries";
import { openGraph } from "@/lib/metadata";
import { site } from "@/lib/site";

import styles from "./business.module.css";
import { PageTransition } from "@/components/layout/page-transition";

export const metadata: Metadata = {
  title: "Для бізнесу (B2B)",
  description:
    "Оптові ціни Curly Joy для зоомагазинів, грумерів, ветклінік і розплідників. Залиште запит, щоб обговорити умови співпраці.",
  alternates: { canonical: "/business" },
  openGraph: openGraph({
    title: "Для бізнесу (B2B)",
    description:
      "Оптові ціни Curly Joy для зоомагазинів, грумерів, ветклінік і розплідників. Залиште запит, щоб обговорити умови співпраці.",
    url: "/business",
  }),
};

// The partner cabinet is hosted by the shop's CRM (Obriym): orders from the
// price list, documents, balance and repeat orders for an approved company.
// These are its plain links; the page upgrades them to the shop's own entrance
// (`?from=…`) once the CRM has answered — see `partner-portal.ts`.
const PLAIN_PORTAL_LINKS = partnerPortalLinks(
  process.env.PARTNER_PORTAL_URL,
  null,
);

const BENEFITS = [
  {
    icon: "bag",
    title: "Оптові ціни",
    text: "Окремий прайс для партнерів і знижки від обсягу.",
  },
  {
    icon: "user",
    title: "Кабінет партнера",
    text: "Замовлення з прайсу, рахунки, накладні й баланс в одному місці.",
  },
  {
    icon: "check",
    title: "Повторні замовлення",
    text: "Попереднє замовлення повторюється в один клік за актуальними цінами.",
  },
  {
    icon: "truck",
    title: "Доставка вашим клієнтам",
    text: "Можемо відправити замовлення напряму вашому покупцю.",
  },
] as const;

const STEPS = [
  {
    title: "Заявка",
    text: "Заповніть коротку форму нижче: хто ви і що вас цікавить.",
  },
  {
    title: "Умови",
    text: "Менеджер зв’яжеться з вами, узгодить ціни й формат співпраці.",
  },
  {
    title: "Доступ",
    text: "Після договору ви отримаєте на email код до кабінету партнера.",
  },
  {
    title: "Замовлення",
    text: "Замовляйте з прайсу в кабінеті — документи й баланс там само.",
  },
] as const;

/**
 * The same door from the buyer account: somebody who already buys here asks
 * for wholesale access there — with no second sign-in — and watches the answer
 * in the same place. Shown only while the CRM offers that section; without it
 * the page is exactly what it was.
 */
async function AccountBusinessPanel() {
  const { businessUrl } = await getCustomerAccount();
  if (!businessUrl) return null;
  return (
    <section aria-labelledby="b2b-account" className={styles.panel}>
      <h2 id="b2b-account" className={styles.panelTitle}>
        Уже купуєте в нас?
      </h2>
      <p className={styles.muted}>
        Подайте заявку з особистого кабінету: там видно, на якому вона етапі, а
        після схвалення звідти ж відкривається кабінет партнера.
      </p>
      <a className={styles.link} href={businessUrl}>
        Відкрити «Для бізнесу» в кабінеті
      </a>
    </section>
  );
}

function PartnerPanel({ links }: { links: PartnerPortalLinks }) {
  return (
    <section aria-labelledby="b2b-partners" className={styles.panel}>
      <h2 id="b2b-partners" className={styles.panelTitle}>
        Вже партнер?
      </h2>
      <p className={styles.muted}>
        Вхід до кабінету партнера — за кодом, який приходить на email, вказаний
        у договорі.
      </p>
      <a className={styles.link} href={links.signIn}>
        Увійти до кабінету партнера
      </a>
      <p className={styles.muted}>
        Отримали від нас код підключення?{" "}
        <a className={styles.link} href={links.join}>
          Ввести код
        </a>
      </p>
    </section>
  );
}

/** The same panel, opening the cabinet's sign-in under this shop's name. */
async function ShopPartnerPanel() {
  const { url } = await getCustomerAccount();
  return (
    <PartnerPanel
      links={partnerPortalLinks(process.env.PARTNER_PORTAL_URL, url)}
    />
  );
}

export default function Page() {
  return (
    <PageTransition>
      <div className={styles.page}>
        <header className={styles.hero}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>Для бізнесу (B2B)</p>
            <h1>Співпраця з Curly Joy</h1>
            <p>
              Для зоомагазинів, грумінг-салонів, ветклінік, розплідників та
              інтернет-магазинів. Залиште запит, і ми зв’яжемося з вами, щоб
              обговорити умови співпраці.
            </p>
            <a className={styles.heroButton} href="#b2b-request">
              Залишити заявку <Icon name="arrow" />
            </a>
          </div>
          <div className={styles.heroImage}>
            <Image
              src="/images/home/hero.webp"
              alt="Кучеряві пуделі разом у м’якій лежанці"
              fill
              sizes="(max-width: 900px) 100vw, 560px"
            />
          </div>
        </header>

        <section className={styles.section} aria-labelledby="b2b-benefits">
          <h2 id="b2b-benefits" className={styles.sectionTitle}>
            Що отримують партнери
          </h2>
          <ul className={styles.benefits}>
            {BENEFITS.map((benefit) => (
              <li key={benefit.title}>
                <span className={styles.benefitIcon} aria-hidden="true">
                  <Icon name={benefit.icon} />
                </span>
                <strong>{benefit.title}</strong>
                <span>{benefit.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section} aria-labelledby="b2b-steps">
          <h2 id="b2b-steps" className={styles.sectionTitle}>
            Як це працює
          </h2>
          <ol className={styles.steps}>
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {index + 1}
                </span>
                <strong>{step.title}</strong>
                <span>{step.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className={styles.layout}>
          <section className={styles.panel} aria-labelledby="b2b-request">
            <h2 id="b2b-request" className={styles.panelTitle}>
              Запит на оптовий доступ
            </h2>
            <B2bRequestForm />
          </section>

          <div className={styles.aside}>
            <Suspense fallback={null}>
              <AccountBusinessPanel />
            </Suspense>
            <Suspense fallback={<PartnerPanel links={PLAIN_PORTAL_LINKS} />}>
              <ShopPartnerPanel />
            </Suspense>

            <address className={styles.contacts}>
              <span>Питання щодо співпраці:</span>
              <a href={site.phoneHref}>{site.phone}</a>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </address>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
